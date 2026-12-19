import { describe, expect, it } from 'vitest';
import {
  contentFilesHealth,
  getActivePromotions,
  getAllArticles,
  getAllProjects,
  getAllReels,
  getApprovedReviews,
  getSiteSettings,
} from '@/lib/content/repository';

describe('content repository', () => {
  it('читает настройки сайта с Instagram и ценами', () => {
    const site = getSiteSettings();
    expect(site.name).toBe('Лаборатория блеска');
    expect(site.instagram).toContain('instagram.com');
    expect(site.instagramHandle).toBe('@labofgloss');
    expect(site.prices.ppf.zones.length).toBeGreaterThan(0);
    expect(site.prices.polish.classes.length).toBeGreaterThan(0);
    expect(site.prices.ceramic.classes.length).toBeGreaterThan(0);
    expect(site.prices.pdr.items.length).toBeGreaterThan(0);
    expect(site.prices.scratch_repair.items.length).toBeGreaterThan(0);
  });

  it('возвращает только опубликованный контент', () => {
    expect(getAllArticles().length).toBeGreaterThan(0);
    expect(getAllArticles().every((a) => a.status === 'published')).toBe(true);
    expect(getAllProjects().length).toBeGreaterThan(0);
    expect(getAllProjects().every((p) => p.status === 'published')).toBe(true);
    expect(getAllReels().length).toBeGreaterThan(0);
    expect(getAllReels().every((r) => r.status === 'published')).toBe(true);
  });

  it('возвращает только одобренные отзывы', () => {
    const reviews = getApprovedReviews();
    expect(reviews.length).toBeGreaterThan(0);
    expect(reviews.every((r) => r.status === 'approved')).toBe(true);
  });

  it('возвращает только активные акции', () => {
    const promos = getActivePromotions();
    expect(Array.isArray(promos)).toBe(true);
    for (const promo of promos) {
      expect(promo.status).toBe('published');
    }
  });

  it('включает сезонную акцию и промокод', () => {
    const promos = getActivePromotions();
    const winter = promos.find((p) => p.slug === 'winter-2026');
    expect(winter).toBeDefined();
    expect(winter?.promoCode).toBe('ZIMA15');
    expect(winter?.discountType).toBe('percent');
    expect(winter?.discountValue).toBe(15);
  });

  it('все файлы контента на месте', () => {
    expect(contentFilesHealth()).toEqual({ ok: true, missing: [] });
  });
});
