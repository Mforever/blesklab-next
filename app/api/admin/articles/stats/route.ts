import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin/auth';
import { getArticleStatsForSlugs, readArticleStats } from '@/lib/content/article-stats';
import { maybeSendMonthlyReport } from '@/lib/content/article-report';
import { getAllArticles } from '@/lib/content/repository';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ success: false, error: 'Требуется авторизация' }, { status: 401 });
  }

  void maybeSendMonthlyReport();

  const articles = getAllArticles(true);
  const items = getArticleStatsForSlugs(articles.map((article) => article.slug));
  const meta = readArticleStats().meta;

  let views30 = 0;
  let viewsTotal = 0;
  let finishedTotal = 0;
  let votes = 0;
  let up = 0;
  let down = 0;

  for (const summary of Object.values(items)) {
    views30 += summary.views30;
    viewsTotal += summary.viewsTotal;
    finishedTotal += summary.finishedTotal;
    votes += summary.votes;
    up += summary.up;
    down += summary.down;
  }

  const totals = {
    views30,
    viewsTotal,
    finishedTotal,
    finishRatePercent: viewsTotal > 0 ? Math.min(100, Math.round((finishedTotal / viewsTotal) * 100)) : null,
    votes,
    up,
    down,
    helpfulPercent: votes > 0 ? Math.round((up / votes) * 100) : null,
  };

  return NextResponse.json(
    { success: true, items, totals, meta },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
