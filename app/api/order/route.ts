import { NextResponse } from 'next/server';
import { sendMaxMessage } from '@/lib/max';
import zonesData from '@/data/ppf-zones.json';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface OrderPayload {
  name?: string;
  phone?: string;
  car?: string;
  service?: string;
  message?: string;
  source?: string;
  selectedZones?: string | string[];
  totalPrice?: number;
}

// Словарь названий зон строится из единого источника данных (data/ppf-zones.json),
// чтобы не дублировать названия и всегда быть синхронизированным с калькулятором PPF.
const ZONE_LABELS: Record<string, string> = Object.fromEntries(
  zonesData.map((zone) => [zone.id, zone.name])
);

function zoneLabel(key: string): string {
  return ZONE_LABELS[key] || key;
}

// Приводит выбранные зоны (строка "a, b" или массив ["a", "b"]) к массиву читаемых названий,
// отбрасывая пустые элементы.
function zonesToLabels(raw: string | string[] | undefined): string {
  if (!raw) return '';
  const keys = Array.isArray(raw) ? raw : raw.split(',');
  return keys
    .map((key) => key.trim())
    .filter(Boolean)
    .map(zoneLabel)
    .join(', ');
}

function formatOrderMessage(body: OrderPayload): string {
  const zones = zonesToLabels(body.selectedZones);
  const lines: string[] = [];
  lines.push('*Новая заявка с сайта!*');
  lines.push('');
  lines.push('Имя: ' + (body.name || 'не указано'));
  lines.push('Телефон: ' + (body.phone || 'не указан'));
  if (body.car) lines.push('Автомобиль: ' + body.car);
  if (body.service) lines.push('Услуга: ' + body.service);
  if (body.source) lines.push('Источник: ' + body.source);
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