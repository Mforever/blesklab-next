import { sendMaxMessage } from '@/lib/max';
import {
  computeArticleStatsSummary,
  lastNDayKeys,
  omskMonthKey,
  readArticleStats,
  sumArticleViewsBetween,
  writeArticleStats,
  type ArticleStatsFile,
  type ArticleStatsSummary,
} from './article-stats';
import { getAllArticles } from './repository';
import type { ArticleRecord } from './schemas';

export interface ArticleReportPeriod {
  kind: 'last30' | 'month';
  /** Ключ месяца YYYY-MM для kind === 'month' */
  monthKey?: string;
  label: string;
  fromKey: string;
  toKey: string;
}

export interface ArticleReportTopItem {
  slug: string;
  title: string;
  views: number;
  viewsTotal: number;
  helpfulPercent: number | null;
}

export interface ArticleAnalyticsReport {
  text: string;
  period: ArticleReportPeriod;
  periodViews: number;
  totalViews: number;
  finishedTotal: number;
  finishRatePercent: number | null;
  votes: number;
  up: number;
  down: number;
  helpfulPercent: number | null;
  top: ArticleReportTopItem[];
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function monthRange(monthKey: string): { fromKey: string; toKey: string; label: string } {
  const [year, month] = monthKey.split('-').map(Number);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const monthName = new Intl.DateTimeFormat('ru-RU', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, 1)));
  return {
    fromKey: `${monthKey}-01`,
    toKey: `${monthKey}-${pad2(lastDay)}`,
    label: `за ${monthName}`,
  };
}

export function previousMonthKey(now = new Date()): string {
  const [year, month] = omskMonthKey(now).split('-').map(Number);
  return new Date(Date.UTC(year, month - 2, 1)).toISOString().slice(0, 7);
}

export function resolveReportPeriod(kind: 'last30' | 'month', now = new Date()): ArticleReportPeriod {
  if (kind === 'month') {
    const monthKey = previousMonthKey(now);
    return { kind, monthKey, ...monthRange(monthKey) };
  }
  const keys = lastNDayKeys(30, now);
  return {
    kind,
    label: 'за последние 30 дней',
    fromKey: keys[keys.length - 1],
    toKey: keys[0],
  };
}

function plural(n: number, forms: [string, string, string]): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

export function buildArticleAnalyticsReport(
  articles: ArticleRecord[],
  stats: ArticleStatsFile,
  period: ArticleReportPeriod,
  now = new Date()
): ArticleAnalyticsReport {
  const slugs = articles.map((a) => a.slug);
  const summary = computeArticleStatsSummary(stats, slugs, now);

  let periodViews = 0;
  let totalViews = 0;
  let finishedTotal = 0;
  let votes = 0;
  let up = 0;
  let down = 0;

  for (const slug of slugs) {
    const s: ArticleStatsSummary | undefined = summary[slug];
    if (!s) continue;
    periodViews += sumArticleViewsBetween(stats, slug, period.fromKey, period.toKey);
    totalViews += s.viewsTotal;
    finishedTotal += s.finishedTotal;
    votes += s.votes;
    up += s.up;
    down += s.down;
  }

  const finishRatePercent = totalViews > 0 ? Math.min(100, Math.round((finishedTotal / totalViews) * 100)) : null;
  const helpfulPercent = votes > 0 ? Math.round((up / votes) * 100) : null;

  const top: ArticleReportTopItem[] = articles
    .map((article) => ({
      slug: article.slug,
      title: article.title,
      views: sumArticleViewsBetween(stats, article.slug, period.fromKey, period.toKey),
      viewsTotal: summary[article.slug]?.viewsTotal ?? 0,
      helpfulPercent: summary[article.slug]?.helpfulPercent ?? null,
    }))
    .filter((item) => item.views > 0)
    .sort((a, b) => b.views - a.views || b.viewsTotal - a.viewsTotal || a.title.localeCompare(b.title, 'ru'))
    .slice(0, 5);

  const lines: string[] = [];
  lines.push('Аналитика статей «Лаборатория блеска»');
  lines.push(`Период: ${period.label}`);
  lines.push('');
  if (periodViews > 0) {
    lines.push(`Просмотры: ${periodViews}`);
  } else {
    lines.push('Просмотров за период пока нет');
  }
  if (votes > 0) {
    lines.push(`Полезность: ${helpfulPercent}% (да — ${up}, нет — ${down})`);
  } else {
    lines.push('Оценок полезности пока нет');
  }
  if (finishRatePercent !== null) {
    lines.push(`Дочитали до конца: ${finishRatePercent}%`);
  }
  lines.push('');
  if (top.length > 0) {
    lines.push('Самые читаемые статьи:');
    top.forEach((item, index) => {
      const helpful = item.helpfulPercent !== null ? ` · полезность ${item.helpfulPercent}%` : '';
      lines.push(
        `${index + 1}. ${item.title} — ${item.views} ${plural(item.views, ['просмотр', 'просмотра', 'просмотров'])}${helpful}`
      );
    });
  } else {
    lines.push('Самые читаемые статьи: данных пока нет');
  }
  lines.push('');
  lines.push(
    `Всего за всё время: ${totalViews} ${plural(totalViews, ['просмотр', 'просмотра', 'просмотров'])}, оценок: ${votes}`
  );

  return {
    text: lines.join('\n'),
    period,
    periodViews,
    totalViews,
    finishedTotal,
    finishRatePercent,
    votes,
    up,
    down,
    helpfulPercent,
    top,
  };
}

export interface SendReportResult {
  sent: boolean;
  message: string;
  report?: ArticleAnalyticsReport;
}

let reportSending = false;

export async function sendArticleAnalyticsReport(options: {
  kind: 'last30' | 'month';
  now?: Date;
  force?: boolean;
  skipIfEmpty?: boolean;
}): Promise<SendReportResult> {
  const { kind, now = new Date(), force = false, skipIfEmpty = false } = options;
  if (reportSending) return { sent: false, message: 'Отчёт уже формируется, попробуйте через минуту' };
  reportSending = true;
  try {
    const period = resolveReportPeriod(kind, now);
    const stats = readArticleStats();

    if (kind === 'month' && period.monthKey && !force && stats.meta.lastMonthlyReportMonth === period.monthKey) {
      return { sent: false, message: `Отчёт ${period.label} уже отправлен` };
    }

    const articles = getAllArticles();
    const report = buildArticleAnalyticsReport(articles, stats, period, now);

    if (kind === 'month' && skipIfEmpty && report.periodViews === 0 && period.monthKey) {
      stats.meta.lastMonthlyReportMonth = period.monthKey;
      writeArticleStats(stats);
      return { sent: false, message: `За ${period.label} не было просмотров — отчёт пропущен` };
    }

    const token = process.env.MAX_BOT_TOKEN || '';
    const chatId = process.env.MAX_CHAT_ID || '';
    if (!token || !chatId) {
      return { sent: false, message: 'MAX не настроен: задайте MAX_BOT_TOKEN и MAX_CHAT_ID', report };
    }

    const result = await sendMaxMessage(report.text, chatId, token);
    if (!result) {
      return { sent: false, message: 'Не удалось отправить отчёт в MAX. Проверьте настройки бота и попробуйте позже', report };
    }

    const fresh = readArticleStats();
    fresh.meta.lastReportAt = now.toISOString();
    if (kind === 'month' && period.monthKey) {
      fresh.meta.lastMonthlyReportMonth = period.monthKey;
    }
    writeArticleStats(fresh);

    return { sent: true, message: `Аналитика отправлена в MAX (${period.label})`, report };
  } finally {
    reportSending = false;
  }
}

/** Автоматическая месячная отправка: отчёт за прошлый календарный месяц (по Омску). */
export async function sendMonthlyReportIfDue(now = new Date()): Promise<SendReportResult> {
  const prevMonth = previousMonthKey(now);
  const stats = readArticleStats();
  if (stats.meta.lastMonthlyReportMonth === prevMonth) {
    return { sent: false, message: 'Месячный отчёт уже отправлен' };
  }
  const period = resolveReportPeriod('month', now);
  const hadViews = getAllArticles().some(
    (article) => sumArticleViewsBetween(stats, article.slug, period.fromKey, period.toKey) > 0
  );
  if (!hadViews) {
    // Помечаем месяц обработанным, чтобы не проверять его постоянно.
    stats.meta.lastMonthlyReportMonth = prevMonth;
    writeArticleStats(stats);
    return { sent: false, message: 'За прошлый месяц просмотров не было — отчёт не отправлялся' };
  }
  return sendArticleAnalyticsReport({ kind: 'month', now, skipIfEmpty: true });
}

let lastMonthlyCheckAt = 0;
const MONTHLY_CHECK_INTERVAL_MS = 10 * 60 * 1000;

/**
 * Ленивая проверка месячного отчёта: вызывается из публичного API статистики и админки.
 * Не чаще раза в 10 минут и не бросает ошибок, чтобы не влиять на основной запрос.
 */
export async function maybeSendMonthlyReport(now = new Date()): Promise<SendReportResult | null> {
  if (Date.now() - lastMonthlyCheckAt < MONTHLY_CHECK_INTERVAL_MS) return null;
  lastMonthlyCheckAt = Date.now();
  try {
    return await sendMonthlyReportIfDue(now);
  } catch (error) {
    console.error('[article-report] Ошибка автоматического месячного отчёта:', error);
    return null;
  }
}
