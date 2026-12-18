import { NextResponse } from 'next/server';
import { sendMaxMessage, uploadMaxImage, type MaxMessageAttachment } from '@/lib/max';
import { getSiteSettings } from '@/lib/content/repository';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rate-limit';
import { formatZodError, normalizePhoneForDisplay, orderSchema, type OrderInput } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_ORDER_PHOTOS = 4;
const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
const ALLOWED_PHOTO_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

interface OrderPhotoSummary {
  attached: number;
  failed: number;
}

// Словарь названий зон строится из единого источника данных (site.json),
// чтобы не дублировать названия и всегда быть синхронизированным с калькулятором PPF.
function getZoneLabels(): Record<string, string> {
  try {
    const site = getSiteSettings();
    return Object.fromEntries(site.prices.ppf.zones.map((zone) => [zone.id, zone.name]));
  } catch {
    return {};
  }
}

function zoneLabel(key: string, labels: Record<string, string>): string {
  return labels[key] || key;
}

function zonesToLabels(raw: string | string[] | undefined, labels: Record<string, string>): string {
  if (!raw) return '';
  const keys = Array.isArray(raw) ? raw : raw.split(',');
  return keys
    .map((key) => key.trim())
    .filter(Boolean)
    .map((key) => zoneLabel(key, labels))
    .join(', ');
}

export function formatOrderMessage(
  body: Omit<OrderInput, 'consent'> & { consent?: boolean },
  photos?: OrderPhotoSummary
): string {
  const zones = zonesToLabels(body.selectedZones, getZoneLabels());
  const lines: string[] = [];
  lines.push('Новая заявка с сайта!');
  lines.push('');
  lines.push('Имя: ' + body.name);
  lines.push('Телефон: ' + normalizePhoneForDisplay(body.phone));
  if (body.car) lines.push('Автомобиль: ' + body.car);
  if (body.service) lines.push('Услуга: ' + body.service);
  if (body.packageName) lines.push('Пакет: ' + body.packageName);
  if (body.source) lines.push('Источник: ' + body.source);
  if (zones) lines.push('Зоны: ' + zones);
  if (typeof body.totalPrice === 'number' && body.totalPrice > 0) {
    lines.push('Сумма: ' + body.totalPrice.toLocaleString('ru-RU') + ' руб');
  }
  if (body.ceramicClass || body.ceramicType) {
    const parts = [body.ceramicClass, body.ceramicType].filter(Boolean).join(' / ');
    lines.push('Керамика: ' + parts + (body.ceramicPrice ? ` (${body.ceramicPrice.toLocaleString('ru-RU')} руб)` : ''));
  }
  if (body.bonus) lines.push('Бонус: ' + body.bonus);
  if (body.promotion) lines.push('Акция: ' + body.promotion);
  if (body.promoCode) lines.push('Промокод: ' + body.promoCode);
  if (body.message) lines.push('Комментарий: ' + body.message);
  if (photos?.attached) lines.push(`Фото: ${photos.attached} шт. во вложении`);
  if (photos?.failed) {
    lines.push(`Фото: ${photos.failed} шт. не удалось прикрепить — попросите клиента прислать в Telegram`);
  }
  if (body.consent) lines.push('Согласие на обработку ПД: получено');
  lines.push('');
  lines.push('Дата: ' + new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Omsk' }));
  return lines.join('\n');
}

function photoExtension(contentType: string): string {
  if (contentType === 'image/png') return 'png';
  if (contentType === 'image/webp') return 'webp';
  return 'jpg';
}

async function parseOrderRequest(
  request: Request
): Promise<{ payload: unknown; photos: File[] } | { error: string; status: number }> {
  const contentType = request.headers.get('content-type')?.toLowerCase() || '';

  if (contentType.includes('multipart/form-data')) {
    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return { error: 'Некорректная форма заявки', status: 400 };
    }

    const rawPayload = formData.get('payload');
    if (typeof rawPayload !== 'string') {
      return { error: 'Не переданы данные заявки', status: 400 };
    }

    let payload: unknown;
    try {
      payload = JSON.parse(rawPayload);
    } catch {
      return { error: 'Invalid JSON', status: 400 };
    }

    const photos = formData
      .getAll('photos')
      .filter((entry): entry is File => typeof entry !== 'string');

    if (photos.length > MAX_ORDER_PHOTOS) {
      return { error: `Можно прикрепить не более ${MAX_ORDER_PHOTOS} фото`, status: 400 };
    }

    for (const photo of photos) {
      if (!ALLOWED_PHOTO_TYPES.has(photo.type.toLowerCase())) {
        return { error: 'Можно прикрепить только JPG, PNG или WebP', status: 400 };
      }
      if (photo.size > MAX_PHOTO_BYTES) {
        return { error: 'Фото слишком большое (максимум 8 МБ)', status: 400 };
      }
    }

    return { payload, photos };
  }

  try {
    return { payload: await request.json(), photos: [] };
  } catch {
    return { error: 'Invalid JSON', status: 400 };
  }
}

async function uploadOrderPhotos(photos: File[], token: string): Promise<string[]> {
  if (photos.length === 0) return [];

  const results = await Promise.all(
    photos.map(async (photo, index) => {
      try {
        const contentType = photo.type.toLowerCase();
        const buffer = Buffer.from(await photo.arrayBuffer());
        return await uploadMaxImage(
          {
            buffer,
            filename: `photo-${index + 1}.${photoExtension(contentType)}`,
            contentType: contentType === 'image/jpg' ? 'image/jpeg' : contentType,
          },
          token
        );
      } catch (error) {
        console.error('[order] Ошибка подготовки фото к отправке:', error);
        return null;
      }
    })
  );

  return results.filter((value): value is string => Boolean(value));
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`order:${ip}`, 5, 10 * 60 * 1000);
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSec);

  const parsedRequest = await parseOrderRequest(request);
  if ('error' in parsedRequest) {
    return NextResponse.json({ success: false, error: parsedRequest.error }, { status: parsedRequest.status });
  }

  const parsed = orderSchema.safeParse(parsedRequest.payload);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  const body = parsed.data;

  // Honeypot: бот заполнил скрытое поле — отвечаем успехом, но ничего не отправляем
  if (body.honeypot && body.honeypot.trim().length > 0) {
    return NextResponse.json({ success: true });
  }

  const token = process.env.MAX_BOT_TOKEN || '';
  const chatId = process.env.MAX_CHAT_ID || '';

  if (!token || !chatId) {
    console.error('[order] MAX не настроен');
    return NextResponse.json({ success: false, error: 'MAX not configured' }, { status: 500 });
  }

  const photoFiles = parsedRequest.photos;
  let uploadedTokens: string[] = [];
  if (photoFiles.length > 0) {
    uploadedTokens = await uploadOrderPhotos(photoFiles, token);
    if (uploadedTokens.length < photoFiles.length) {
      console.error(
        `[order] Не удалось загрузить фото в MAX: ${photoFiles.length - uploadedTokens.length} из ${photoFiles.length}`
      );
    }
  }

  const attachments: MaxMessageAttachment[] = uploadedTokens.map((attachmentToken) => ({
    type: 'image',
    payload: { token: attachmentToken },
  }));

  const failedCount = photoFiles.length - attachments.length;
  const photoSummary: OrderPhotoSummary | undefined =
    photoFiles.length > 0 ? { attached: attachments.length, failed: failedCount } : undefined;

  const message = formatOrderMessage(body, photoSummary);
  let result = attachments.length > 0
    ? await sendMaxMessage(message, chatId, token, { attachments })
    : await sendMaxMessage(message, chatId, token);

  // Если MAX не принял сообщение с вложениями, заявка всё равно должна дойти текстом.
  if (!result && attachments.length > 0) {
    console.error('[order] Сообщение с фото не отправлено, пробуем отправить текст без вложений');
    const fallbackMessage = formatOrderMessage(body, { attached: 0, failed: photoFiles.length });
    result = await sendMaxMessage(fallbackMessage, chatId, token);
  }

  if (!result) {
    return NextResponse.json({ success: false, error: 'MAX API error' }, { status: 502 });
  }

  return NextResponse.json({ success: true });
}
