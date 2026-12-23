import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const sendMaxMessageMock = vi.fn();

vi.mock('@/lib/max', () => ({
  sendMaxMessage: (...args: unknown[]) => sendMaxMessageMock(...args),
}));

import {
  buildArticleAnalyticsReport,
  resolveReportPeriod,
  sendArticleAnalyticsReport,
  sendMonthlyReportIfDue,
  previousMonthKey,
} from '@/lib/content/article-report';
import { readArticleStats, writeArticleStats } from '@/lib/content/article-stats';
import { getAllArticles } from '@/lib/content/repository';

let tempFile = '';
const originalEnv = process.env.ARTICLE_STATS_FILE;
const originalToken = process.env.MAX_BOT_TOKEN;
const originalChat = process.env.MAX_CHAT_ID;

beforeEach(() => {
  tempFile = path.join(os.tmpdir(), `lab-article-report-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
  process.env.ARTICLE_STATS_FILE = tempFile;
  process.env.MAX_BOT_TOKEN = 'test-token';
  process.env.MAX_CHAT_ID = 'test-chat';
  sendMaxMessageMock.mockReset();
  sendMaxMessageMock.mockResolvedValue({ ok: true });
});

afterEach(() => {
  vi.useRealTimers();
  if (originalEnv === undefined) delete process.env.ARTICLE_STATS_FILE;
  else process.env.ARTICLE_STATS_FILE = originalEnv;
  if (originalToken === undefined) delete process.env.MAX_BOT_TOKEN;
  else process.env.MAX_BOT_TOKEN = originalToken;
  if (originalChat === undefined) delete process.env.MAX_CHAT_ID;
  else process.env.MAX_CHAT_ID = originalChat;
  try {
    fs.unlinkSync(tempFile);
  } catch {
    // ignore
  }
});

describe('article analytics report', () => {
  it('определяет прошлый месяц и периоды отчёта', () => {
    const now = new Date('2026-03-15T10:00:00Z');
    expect(previousMonthKey(now)).toBe('2026-02');
    const month = resolveReportPeriod('month', now);
    expect(month.monthKey).toBe('2026-02');
    expect(month.fromKey).toBe('2026-02-01');
    expect(month.toKey).toBe('2026-02-28');
    expect(month.label).toContain('февраль');

    const last30 = resolveReportPeriod('last30', now);
    expect(last30.fromKey <= last30.toKey).toBe(true);
  });

  it('собирает текстовый отчёт с просмотрами, полезностью и топом статей', () => {
    const articles = getAllArticles();
    const target = articles[0];
    const period = resolveReportPeriod('last30', new Date('2026-03-15T10:00:00Z'));
    const report = buildArticleAnalyticsReport(
      articles,
      {
        version: 1,
        meta: {},
        articles: {
          [target.slug]: {
            days: { '2026-03-14': { views: 12, finished: 6 } },
            voters: { a: 'up', b: 'up', c: 'down' },
          },
        },
      },
      period,
      new Date('2026-03-15T10:00:00Z')
    );
    expect(report.periodViews).toBe(12);
    expect(report.helpfulPercent).toBe(67);
    expect(report.finishRatePercent).toBe(50);
    expect(report.top[0]?.slug).toBe(target.slug);
    expect(report.text).toContain('Аналитика статей');
    expect(report.text).toContain(target.title);
    expect(report.text).toContain('12');
  });

  it('отправляет отчёт за прошлый месяц один раз и запоминает месяц', async () => {
    const now = new Date('2026-03-15T10:00:00Z');
    vi.useFakeTimers();
    vi.setSystemTime(now);
    const target = getAllArticles()[0];
    writeArticleStats({
      version: 1,
      meta: {},
      articles: {
        [target.slug]: { days: { '2026-02-10': { views: 7, finished: 3 } }, voters: {} },
      },
    });

    const first = await sendMonthlyReportIfDue(now);
    expect(first.sent).toBe(true);
    expect(sendMaxMessageMock).toHaveBeenCalledTimes(1);
    expect(readArticleStats().meta.lastMonthlyReportMonth).toBe('2026-02');

    const second = await sendMonthlyReportIfDue(now);
    expect(second.sent).toBe(false);
    expect(sendMaxMessageMock).toHaveBeenCalledTimes(1);
  });

  it('не отправляет месячный отчёт, если просмотров не было, и помечает месяц', async () => {
    const now = new Date('2026-03-15T10:00:00Z');
    vi.useFakeTimers();
    vi.setSystemTime(now);
    const result = await sendMonthlyReportIfDue(now);
    expect(result.sent).toBe(false);
    expect(sendMaxMessageMock).not.toHaveBeenCalled();
    expect(readArticleStats().meta.lastMonthlyReportMonth).toBe('2026-02');
  });

  it('возвращает ошибку без отправки, если MAX не настроен', async () => {
    delete process.env.MAX_BOT_TOKEN;
    const result = await sendArticleAnalyticsReport({ kind: 'last30' });
    expect(result.sent).toBe(false);
    expect(result.message).toContain('MAX не настроен');
    expect(sendMaxMessageMock).not.toHaveBeenCalled();
  });
});
