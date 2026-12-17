import { NextResponse } from 'next/server';
import { sendMaxMessage } from '@/lib/max';
import { getSiteSettings } from '@/lib/content/repository';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rate-limit';
import { formatZodError, normalizePhoneForDisplay, orderSchema, type OrderInput } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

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

export function formatOrderMessage(body: OrderInput): string {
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
  lines.push('');
  lines.push('Дата: ' + new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Omsk' }));
  return lines.join('\n');
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`order:${ip}`, 5, 10 * 60 * 1000);
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSec);

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = orderSchema.safeParse(json);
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

  const result = await sendMaxMessage(formatOrderMessage(body), chatId, token, { format: 'text' });

  if (!result) {
    return NextResponse.json({ success: false, error: 'MAX API error' }, { status: 502 });
  }

  return NextResponse.json({ success: true });
}
