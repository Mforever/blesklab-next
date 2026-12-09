import { NextResponse } from 'next/server';
import { sendMaxMessage } from '@/lib/max';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface ReviewPayload {
  name?: string;
  carModel?: string;
  service?: string;
  rating?: number;
  text?: string;
}

function formatReviewMessage(body: ReviewPayload): string {
  const rating = Math.min(5, Math.max(1, Math.round(body.rating ?? 5)));
  const stars = '*****'.substring(0, rating) + '-----'.substring(0, 5 - rating);
  const lines: string[] = [];
  lines.push('*Новый отзыв на модерацию*');
  lines.push('');
  lines.push('Имя: ' + (body.name || 'не указано'));
  lines.push('Автомобиль: ' + (body.carModel || 'не указана'));
  lines.push('Услуга: ' + (body.service || 'не указана'));
  lines.push('Оценка: ' + stars + ' (' + rating + '/5)');
  lines.push('');
  lines.push('Текст:');
  lines.push(body.text || '');
  lines.push('');
  lines.push('Дата: ' + new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Omsk' }));
  return lines.join('\n');
}

export async function POST(request: Request) {
  const token = process.env.MAX_BOT_TOKEN || '';
  const chatId = process.env.MAX_CHAT_ID || '';

  if (!token || !chatId) {
    return NextResponse.json({ success: false, error: 'MAX not configured' }, { status: 500 });
  }

  let body: ReviewPayload;
  try {
    body = (await request.json()) as ReviewPayload;
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON' }, { status: 400 });
  }

  if (!body.name || !body.text) {
    return NextResponse.json({ success: false, error: 'name и text обязательны' }, { status: 400 });
  }

  const result = await sendMaxMessage(formatReviewMessage(body), chatId, token);

  if (!result) {
    return NextResponse.json({ success: false, error: 'MAX API error' }, { status: 502 });
  }

  return NextResponse.json({ success: true });
}