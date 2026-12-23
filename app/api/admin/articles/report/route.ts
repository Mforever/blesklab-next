import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminSession } from '@/lib/admin/auth';
import { sendArticleAnalyticsReport } from '@/lib/content/article-report';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const reportSchema = z.object({
  kind: z.enum(['last30', 'month']).default('last30'),
  force: z.boolean().optional().default(false),
});

export async function POST(request: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ success: false, error: 'Требуется авторизация' }, { status: 401 });
  }

  let json: unknown = {};
  try {
    const text = await request.text();
    json = text ? JSON.parse(text) : {};
  } catch {
    return NextResponse.json({ success: false, error: 'Некорректный JSON' }, { status: 400 });
  }

  const parsed = reportSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ success: false, error: 'Некорректный период отчёта' }, { status: 400 });
  }

  try {
    const result = await sendArticleAnalyticsReport({
      kind: parsed.data.kind,
      force: parsed.data.force,
    });
    return NextResponse.json(
      {
        success: true,
        sent: result.sent,
        message: result.message,
        report: result.report,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('[admin] Ошибка отправки аналитики в MAX:', error);
    return NextResponse.json(
      { success: false, error: 'Не удалось отправить аналитику. Попробуйте позже.' },
      { status: 500 }
    );
  }
}
