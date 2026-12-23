import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

// Аналитика статей хранится локально на сервере (вне git), чтобы не засорять
// контент-репозиторий и не зависеть от GitHub API на каждый просмотр.
// Файл переживает деплой: скрипт делает git reset --hard и чистит только public/images.

export type ArticleVoteValue = 'up' | 'down';

export interface ArticleDayStats {
  views: number;
  finished: number;
}

export interface ArticleStatsEntry {
  days: Record<string, ArticleDayStats>;
  voters: Record<string, ArticleVoteValue>;
}

export interface ArticleStatsMeta {
  lastMonthlyReportMonth?: string;
  lastReportAt?: string;
}

export interface ArticleStatsFile {
  version: 1;
  meta: ArticleStatsMeta;
  articles: Record<string, ArticleStatsEntry>;
}

export interface ArticleStatsSummary {
  slug: string;
  views30: number;
  viewsTotal: number;
  finishedTotal: number;
  finishRatePercent: number | null;
  votes: number;
  up: number;
  down: number;
  helpfulPercent: number | null;
}

const OMSK_OFFSET_MS = 6 * 60 * 60 * 1000; // Омск, UTC+6, без перехода на летнее время
const RETENTION_DAYS = 120;
const DAY_MS = 24 * 60 * 60 * 1000;

// Относительный путь: fs разрешает его от текущей рабочей директории процесса,
// а сборщик не тянет в трейс весь корень проекта.
const DEFAULT_ARTICLE_STATS_PATH = path.join('data', 'runtime', 'article-stats.json');

export function getArticleStatsPath(): string {
  const custom = process.env.ARTICLE_STATS_FILE?.trim();
  return custom || DEFAULT_ARTICLE_STATS_PATH;
}

/** Дата в формате YYYY-MM-DD по времени Омска. */
export function omskDateKey(date = new Date()): string {
  return new Date(date.getTime() + OMSK_OFFSET_MS).toISOString().slice(0, 10);
}

/** Месяц в формате YYYY-MM по времени Омска. */
export function omskMonthKey(date = new Date()): string {
  return omskDateKey(date).slice(0, 7);
}

/** Ключи последних n дней (включая сегодня), от нового к старому. */
export function lastNDayKeys(n: number, now = new Date()): string[] {
  const keys: string[] = [];
  for (let i = 0; i < n; i++) {
    keys.push(omskDayKeyShift(now, -i));
  }
  return keys;
}

function omskDayKeyShift(now: Date, shiftDays: number): string {
  return omskDateKey(new Date(now.getTime() + shiftDays * DAY_MS));
}

function emptyFile(): ArticleStatsFile {
  return { version: 1, meta: {}, articles: {} };
}

function normalizeEntry(raw: unknown): ArticleStatsEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const days: Record<string, ArticleDayStats> = {};
  if (obj.days && typeof obj.days === 'object') {
    for (const [key, value] of Object.entries(obj.days as Record<string, unknown>)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || !value || typeof value !== 'object') continue;
      const d = value as Record<string, unknown>;
      const views = Number.isFinite(Number(d.views)) ? Math.max(0, Math.floor(Number(d.views))) : 0;
      const finished = Number.isFinite(Number(d.finished)) ? Math.max(0, Math.floor(Number(d.finished))) : 0;
      if (views || finished) days[key] = { views, finished };
    }
  }
  const voters: Record<string, ArticleVoteValue> = {};
  if (obj.voters && typeof obj.voters === 'object') {
    for (const [key, value] of Object.entries(obj.voters as Record<string, unknown>)) {
      if (value === 'up' || value === 'down') voters[key] = value;
    }
  }
  return { days, voters };
}

export function readArticleStats(): ArticleStatsFile {
  try {
    const raw = JSON.parse(fs.readFileSync(getArticleStatsPath(), 'utf8')) as unknown;
    if (!raw || typeof raw !== 'object') return emptyFile();
    const obj = raw as Record<string, unknown>;
    const result = emptyFile();
    if (obj.meta && typeof obj.meta === 'object') {
      const meta = obj.meta as Record<string, unknown>;
      if (typeof meta.lastMonthlyReportMonth === 'string') result.meta.lastMonthlyReportMonth = meta.lastMonthlyReportMonth;
      if (typeof meta.lastReportAt === 'string') result.meta.lastReportAt = meta.lastReportAt;
    }
    if (obj.articles && typeof obj.articles === 'object') {
      for (const [slug, value] of Object.entries(obj.articles as Record<string, unknown>)) {
        const entry = normalizeEntry(value);
        if (entry) result.articles[slug] = entry;
      }
    }
    return result;
  } catch {
    return emptyFile();
  }
}

export function writeArticleStats(data: ArticleStatsFile): void {
  const file = getArticleStatsPath();
  const cutoff = omskDateKey(new Date(Date.now() - RETENTION_DAYS * DAY_MS));
  for (const entry of Object.values(data.articles)) {
    for (const day of Object.keys(entry.days)) {
      if (day < cutoff) delete entry.days[day];
    }
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, file);
}

function getEntry(data: ArticleStatsFile, slug: string): ArticleStatsEntry {
  const existing = data.articles[slug];
  if (existing) return existing;
  const created: ArticleStatsEntry = { days: {}, voters: {} };
  data.articles[slug] = created;
  return created;
}

function getDay(entry: ArticleStatsEntry, dayKey: string): ArticleDayStats {
  const existing = entry.days[dayKey];
  if (existing) return existing;
  const created: ArticleDayStats = { views: 0, finished: 0 };
  entry.days[dayKey] = created;
  return created;
}

export function recordArticleView(slug: string): void {
  const data = readArticleStats();
  const day = getDay(getEntry(data, slug), omskDateKey());
  day.views += 1;
  writeArticleStats(data);
}

export function recordArticleFinish(slug: string): void {
  const data = readArticleStats();
  const day = getDay(getEntry(data, slug), omskDateKey());
  day.finished += 1;
  writeArticleStats(data);
}

export function hashArticleVisitor(slug: string, visitorId: string): string {
  return createHash('sha256').update(`${slug}:${visitorId}`).digest('hex').slice(0, 32);
}

export function recordArticleVote(
  slug: string,
  visitorId: string,
  vote: ArticleVoteValue
): { changed: boolean } {
  const data = readArticleStats();
  const entry = getEntry(data, slug);
  const hash = hashArticleVisitor(slug, visitorId);
  if (entry.voters[hash] === vote) return { changed: false };
  entry.voters[hash] = vote;
  writeArticleStats(data);
  return { changed: true };
}

export function computeArticleStatsSummary(
  data: ArticleStatsFile,
  slugs: string[],
  now = new Date()
): Record<string, ArticleStatsSummary> {
  const last30 = new Set(lastNDayKeys(30, now));
  const result: Record<string, ArticleStatsSummary> = {};

  for (const slug of slugs) {
    const entry = data.articles[slug];
    let views30 = 0;
    let viewsTotal = 0;
    let finishedTotal = 0;
    let up = 0;
    let down = 0;

    if (entry) {
      for (const [dayKey, day] of Object.entries(entry.days)) {
        viewsTotal += day.views;
        finishedTotal += day.finished;
        if (last30.has(dayKey)) views30 += day.views;
      }
      for (const vote of Object.values(entry.voters)) {
        if (vote === 'up') up += 1;
        else if (vote === 'down') down += 1;
      }
    }

    const votes = up + down;
    result[slug] = {
      slug,
      views30,
      viewsTotal,
      finishedTotal,
      finishRatePercent: viewsTotal > 0 ? Math.min(100, Math.round((finishedTotal / viewsTotal) * 100)) : null,
      votes,
      up,
      down,
      helpfulPercent: votes > 0 ? Math.round((up / votes) * 100) : null,
    };
  }

  return result;
}

export function getArticleStatsForSlugs(slugs: string[], now = new Date()): Record<string, ArticleStatsSummary> {
  return computeArticleStatsSummary(readArticleStats(), slugs, now);
}

/** Сумма просмотров за конкретные дни (для отчётов). */
export function sumArticleViewsForDays(
  data: ArticleStatsFile,
  slug: string,
  dayKeys: Iterable<string>
): number {
  const entry = data.articles[slug];
  if (!entry) return 0;
  const set = dayKeys instanceof Set ? dayKeys : new Set(dayKeys);
  let total = 0;
  for (const [key, day] of Object.entries(entry.days)) {
    if (set.has(key)) total += day.views;
  }
  return total;
}

/** Сумма просмотров за все дни конкретного месяца YYYY-MM. */
export function sumArticleViewsForMonth(data: ArticleStatsFile, slug: string, monthKey: string): number {
  const entry = data.articles[slug];
  if (!entry) return 0;
  let total = 0;
  for (const [key, day] of Object.entries(entry.days)) {
    if (key.startsWith(`${monthKey}-`)) total += day.views;
  }
  return total;
}

/** Сумма просмотров за все дни диапазона [fromKey..toKey] включительно. */
export function sumArticleViewsBetween(
  data: ArticleStatsFile,
  slug: string,
  fromKey: string,
  toKey: string
): number {
  const entry = data.articles[slug];
  if (!entry) return 0;
  let total = 0;
  for (const [key, day] of Object.entries(entry.days)) {
    if (key >= fromKey && key <= toKey) total += day.views;
  }
  return total;
}
