import { NextResponse } from 'next/server';
import { sendMaxMessage } from '@/lib/max';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rate-limit';
import { createPendingReview } from '@/lib/content/repository';
import { formatZodError, reviewSchema, type ReviewInput } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export function formatReviewMessage(body: ReviewInput, reviewId?: string): string {
  const rating = body.rating;
  const lines: string[] = [];
  lines.push('Новый отзыв на модерацию');
  lines.push('');
  lines.push('Имя: ' + body.name);
  lines.push('Автомобиль: ' + (body.carModel || 'не указана'));
  lines.push('Услуга: ' + (body.service || 'не указана'));
  lines.push('Оценка: ' + rating + '/5');
  lines.push('');
  lines.push('Текст:');
  lines.push(body.text);
  lines.push('');
  if (reviewId) {
    lines.push('ID отзыва: ' + reviewId);
    lines.push('Модерация: /admin/reviews');
    lines.push('');
  }
  lines.push('Дата: ' + new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Omsk' }));
  return lines.join('\n');
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`review:${ip}`, 3, 10 * 60 * 1000);
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSec);

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = reviewSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  const body = parsed.data;

  if (body.honeypot && body.honeypot.trim().length > 0) {
    return NextResponse.json({ success: true });
  }

  // Сохраняем отзыв в контент со статусом pending — он появится на сайте после модерации.
  let reviewId: string | undefined;
  try {
    const record = await createPendingReview({
      name: body.name,
      carModel: body.carModel,
      service: body.service,
      rating: body.rating,
      text: body.text,
    });
    reviewId = record.id;
  } catch (error) {
    console.error('[review] Не удалось сохранить отзыв:', error);
    return NextResponse.json(
      { success: false, error: 'Не удалось сохранить отзыв. Попробуйте позже.' },
      { status: 500 }
    );
  }

  const token = process.env.MAX_BOT_TOKEN || '';
  const chatId = process.env.MAX_CHAT_ID || '';

  if (token && chatId) {
    const result = await sendMaxMessage(formatReviewMessage(body, reviewId), chatId, token, { format: 'text' });
    if (!result) {
      console.error('[review] Не удалось отправить уведомление в MAX');
    }
  } else {
    console.error('[review] MAX не настроен — уведомление не отправлено');
  }

  return NextResponse.json({ success: true, id: reviewId });
}
