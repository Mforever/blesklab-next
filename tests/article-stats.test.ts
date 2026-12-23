import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  computeArticleStatsSummary,
  getArticleStatsForSlugs,
  hashArticleVisitor,
  lastNDayKeys,
  omskDateKey,
  omskMonthKey,
  readArticleStats,
  recordArticleFinish,
  recordArticleView,
  recordArticleVote,
  writeArticleStats,
  type ArticleStatsFile,
} from '@/lib/content/article-stats';

let tempFile = '';
const originalEnv = process.env.ARTICLE_STATS_FILE;

beforeEach(() => {
  tempFile = path.join(os.tmpdir(), `lab-article-stats-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
  process.env.ARTICLE_STATS_FILE = tempFile;
});

afterEach(() => {
  if (originalEnv === undefined) delete process.env.ARTICLE_STATS_FILE;
  else process.env.ARTICLE_STATS_FILE = originalEnv;
  try {
    fs.unlinkSync(tempFile);
  } catch {
    // ignore
  }
});

describe('article stats storage', () => {
  it('считает дату и месяц по времени Омска (UTC+6)', () => {
    const beforeMidnight = new Date('2026-01-01T17:59:00Z');
    const afterMidnight = new Date('2026-01-01T18:00:00Z');
    expect(omskDateKey(beforeMidnight)).toBe('2026-01-01');
    expect(omskDateKey(afterMidnight)).toBe('2026-01-02');
    expect(omskMonthKey(new Date('2026-01-31T18:30:00Z'))).toBe('2026-02');
    const keys = lastNDayKeys(3, new Date('2026-03-02T10:00:00Z'));
    expect(keys).toEqual(['2026-03-02', '2026-03-01', '2026-02-28']);
  });

  it('записывает просмотры и дочитывания, сохраняя атомарную запись', () => {
    recordArticleView('demo');
    recordArticleView('demo');
    recordArticleFinish('demo');
    const stats = readArticleStats();
    expect(stats.version).toBe(1);
    expect(Object.values(stats.articles.demo.days).reduce((sum, day) => sum + day.views, 0)).toBe(2);
    expect(Object.values(stats.articles.demo.days).reduce((sum, day) => sum + day.finished, 0)).toBe(1);
    expect(fs.existsSync(tempFile)).toBe(true);
  });

  it('хранит только хеш голоса и позволяет поменять оценку без двойного счёта', () => {
    const visitorId = 'visitor-secret-12345';
    const first = recordArticleVote('demo', visitorId, 'up');
    expect(first.changed).toBe(true);
    const same = recordArticleVote('demo', visitorId, 'up');
    expect(same.changed).toBe(false);
    recordArticleVote('demo', visitorId, 'down');
    recordArticleVote('demo', 'another-visitor-67890', 'down');

    const raw = fs.readFileSync(tempFile, 'utf8');
    expect(raw).not.toContain(visitorId);
    const stats = readArticleStats();
    const hash = hashArticleVisitor('demo', visitorId);
    expect(stats.articles.demo.voters[hash]).toBe('down');
    expect(Object.keys(stats.articles.demo.voters)).toHaveLength(2);

    const summary = getArticleStatsForSlugs(['demo'])['demo'];
    expect(summary.votes).toBe(2);
    expect(summary.up).toBe(0);
    expect(summary.down).toBe(2);
    expect(summary.helpfulPercent).toBe(0);
  });

  it('считает просмотры за 30 дней отдельно от общего числа', () => {
    const now = new Date('2026-04-10T10:00:00Z');
    const data: ArticleStatsFile = {
      version: 1,
      meta: {},
      articles: {
        demo: {
          days: {
            '2026-04-09': { views: 5, finished: 2 },
            '2026-03-20': { views: 3, finished: 1 },
            '2025-12-01': { views: 10, finished: 5 },
          },
          voters: { a: 'up', b: 'up', c: 'down' },
        },
      },
    };
    const summary = computeArticleStatsSummary(data, ['demo', 'empty'], now);
    expect(summary.demo.views30).toBe(8);
    expect(summary.demo.viewsTotal).toBe(18);
    expect(summary.demo.finishRatePercent).toBe(44);
    expect(summary.demo.helpfulPercent).toBe(67);
    expect(summary.empty.views30).toBe(0);
    expect(summary.empty.finishRatePercent).toBeNull();
    expect(summary.empty.helpfulPercent).toBeNull();
  });

  it('удаляет дни старше 120 суток при записи', () => {
    const oldDay = omskDateKey(new Date(Date.now() - 200 * 24 * 60 * 60 * 1000));
    const freshDay = omskDateKey();
    writeArticleStats({
      version: 1,
      meta: {},
      articles: {
        demo: {
          days: {
            [oldDay]: { views: 100, finished: 50 },
            [freshDay]: { views: 2, finished: 1 },
          },
          voters: {},
        },
      },
    });
    const stats = readArticleStats();
    expect(stats.articles.demo.days[oldDay]).toBeUndefined();
    expect(stats.articles.demo.days[freshDay]?.views).toBe(2);
  });
});
