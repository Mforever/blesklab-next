import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  recordArticleFinish,
  recordArticleView,
  recordArticleVote,
} from '@/lib/content/article-stats';
import { maybeSendMonthlyReport } from '@/lib/content/article-report';
import { getArticleBySlug } from '@/lib/content/repository';
import { slugSchema } from '@/lib/content/schemas';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const trackSchema = z
  .object({
    slug: slugSchema,
    event: z.enum(['view', 'finish', 'vote']),
    visitorId: z.string().trim().min(8).max(128),
    vote: z.enum(['up', 'down']).optional(),
  })
  .refine((value) => value.event !== 'vote' || value.vote === 'up' || value.vote === 'down', {
    message: 'Не указан вариант оценки',
    path: ['vote'],
  });

const noStore = { 'Cache-Control': 'no-store' };

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`article-track:${ip}`, 90, 10 * 60 * 1000);
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSec);

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Некорректный JSON' }, { status: 400, headers: noStore });
  }

  const parsed = trackSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: parsed.error.issues[0]?.message || 'Некорректные данные' },
      { status: 400, headers: noStore }
    );
  }

  const { slug, event, visitorId, vote } = parsed.data;

  // Считаем статистику только по опубликованным статьям.
  const article = getArticleBySlug(slug);
  if (!article) {
    return NextResponse.json({ success: false, error: 'Статья не найдена' }, { status: 404, headers: noStore });
  }

  if (event === 'vote') {
    const voteLimit = checkRateLimit(`article-vote:${ip}`, 20, 10 * 60 * 1000);
    if (!voteLimit.allowed) return rateLimitResponse(voteLimit.retryAfterSec);
  }

  try {
    if (event === 'view') {
      recordArticleView(slug);
    } else if (event === 'finish') {
      recordArticleFinish(slug);
    } else if (event === 'vote' && vote) {
      recordArticleVote(slug, visitorId, vote);
    }
  } catch (error) {
    console.error('[article-stats] Ошибка записи статистики:', error);
    return NextResponse.json(
      { success: false, error: 'Не удалось сохранить статистику' },
      { status: 500, headers: noStore }
    );
  }

  // Раз в месяц (при первом подходящем запросе) отправляем отчёт в MAX, не блокируя ответ.
  void maybeSendMonthlyReport();

  return NextResponse.json({ success: true }, { headers: noStore });
}
