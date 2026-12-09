import { NextResponse } from 'next/server';
import { sendMaxMessage } from '@/lib/max';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface OrderPayload {
  name?: string;
  phone?: string;
  car?: string;
  service?: string;
  message?: string;
  selectedZones?: string | string[];
  totalPrice?: number;
}

function formatOrderMessage(body: OrderPayload): string {
  const zones = Array.isArray(body.selectedZones) ? body.selectedZones.join(', ') : body.selectedZones;
  const lines: string[] = [];
  lines.push('*Новая заявка с сайта!*');
  lines.push('');
  lines.push('Имя: ' + (body.name || 'не указано'));
  lines.push('Телефон: ' + (body.phone || 'не указан'));
  if (body.car) lines.push('Автомобиль: ' + body.car);
  if (body.service) lines.push('Услуга: ' + body.service);
  if (zones && zones.trim()) lines.push('Зоны: ' + zones.trim());
  if (typeof body.totalPrice === 'number' && body.totalPrice > 0) lines.push('Сумма: ' + body.totalPrice.toLocaleString('ru-RU') + ' руб');
  if (body.message) lines.push('Комментарий: ' + body.message);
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

  let body: OrderPayload;
  try {
    body = (await request.json()) as OrderPayload;
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON' }, { status: 400 });
  }

  if (!body.name || !body.phone) {
    return NextResponse.json({ success: false, error: 'name и phone обязательны' }, { status: 400 });
  }

  const result = await sendMaxMessage(formatOrderMessage(body), chatId, token);

  if (!result) {
    return NextResponse.json({ success: false, error: 'MAX API error' }, { status: 502 });
  }

  return NextResponse.json({ success: true });
}