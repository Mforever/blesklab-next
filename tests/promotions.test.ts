import { describe, expect, it } from 'vitest';
import {
  applyPromotionToPrice,
  buildPromoAdText,
  buildUtmUrl,
  formatPromoDiscount,
  getActivePromosForService,
} from '@/lib/content/promotions';
import { isPromotionActive, type PromotionRecord, type SiteSettings } from '@/lib/content/schemas';

function makePromo(overrides: Partial<PromotionRecord> = {}): PromotionRecord {
  return {
    id: 'promo-1',
    slug: 'spring-ceramic',
    title: 'Весенняя скидка на керамику',
    shortText: 'Скидка 15% на керамику',
    description: '',
    badge: '',
    discountType: 'percent',
    discountValue: 15,
    promoCode: 'SPRING15',
    services: ['ceramic'],
    startsAt: '',
    endsAt: '',
    showInTopBar: true,
    showOnHome: true,
    ctaLabel: 'Записаться',
    priority: 10,
    status: 'published',
    seoTitle: '',
    seoDescription: '',
    ...overrides,
  };
}

const site = {
  name: 'Лаборатория блеска',
  url: 'https://blesklab.ru',
  addressCity: 'Омск',
  addressStreet: 'ул. Индустриальная, 5Б',
  phoneDisplay: '+7 (962) 055-58-58',
} as SiteSettings;

describe('isPromotionActive', () => {
  const now = new Date('2026-06-15T12:00:00Z');

  it('требует статус published', () => {
    expect(isPromotionActive(makePromo({ status: 'draft' }), now)).toBe(false);
    expect(isPromotionActive(makePromo({ status: 'archived' }), now)).toBe(false);
    expect(isPromotionActive(makePromo(), now)).toBe(true);
  });

  it('учитывает даты начала и окончания включительно', () => {
    expect(isPromotionActive(makePromo({ startsAt: '2026-06-16' }), now)).toBe(false);
    expect(isPromotionActive(makePromo({ startsAt: '2026-06-15' }), now)).toBe(true);
    expect(isPromotionActive(makePromo({ endsAt: '2026-06-14' }), now)).toBe(false);
    expect(isPromotionActive(makePromo({ endsAt: '2026-06-15' }), now)).toBe(true);
  });
});

describe('formatPromoDiscount', () => {
  it('форматирует разные типы выгоды', () => {
    expect(formatPromoDiscount(makePromo({ discountType: 'percent', discountValue: 20 }))).toBe('–20%');
    expect(formatPromoDiscount(makePromo({ discountType: 'fixed', discountValue: 1000 }))).toMatch(/^–1\s?000\s?₽$/);
    expect(formatPromoDiscount(makePromo({ discountType: 'gift' }))).toBe('Подарок');
    expect(formatPromoDiscount(makePromo({ discountType: 'bundle' }))).toBe('Спеццена комплекса');
    expect(formatPromoDiscount(makePromo({ discountType: 'none' }))).toBe('');
  });
});

describe('applyPromotionToPrice', () => {
  it('применяет процентную скидку', () => {
    const result = applyPromotionToPrice(50000, [makePromo()]);
    expect(result.finalPrice).toBe(42500);
    expect(result.discountAmount).toBe(7500);
    expect(result.promotion?.slug).toBe('spring-ceramic');
  });

  it('выбирает максимальную выгоду', () => {
    const percent = makePromo({ id: 'a', discountType: 'percent', discountValue: 10 });
    const fixed = makePromo({ id: 'b', discountType: 'fixed', discountValue: 5000 });
    const result = applyPromotionToPrice(30000, [percent, fixed]);
    expect(result.discountAmount).toBe(5000);
    expect(result.promotion?.id).toBe('b');
    expect(result.finalPrice).toBe(25000);
  });

  it('не уводит цену ниже нуля и показывает подарок без денежной скидки', () => {
    const fixed = makePromo({ discountType: 'fixed', discountValue: 100000 });
    const result = applyPromotionToPrice(5000, [fixed]);
    expect(result.finalPrice).toBe(0);
    expect(result.discountAmount).toBe(5000);

    const gift = makePromo({ discountType: 'gift', discountValue: 0 });
    const giftResult = applyPromotionToPrice(5000, [gift]);
    expect(giftResult.finalPrice).toBe(5000);
    expect(giftResult.promotion?.discountType).toBe('gift');
  });
});

describe('getActivePromosForService', () => {
  it('фильтрует по услуге и сортирует по приоритету', () => {
    const now = new Date('2026-06-15T12:00:00Z');
    const promos = [
      makePromo({ id: 'all-high', slug: 'all-high', services: ['all'], priority: 100 }),
      makePromo({ id: 'ceramic-low', slug: 'ceramic-low', services: ['ceramic'], priority: 5 }),
      makePromo({ id: 'polish', slug: 'polish', services: ['polish'], priority: 200 }),
      makePromo({ id: 'draft', slug: 'draft', services: ['ceramic'], status: 'draft', priority: 300 }),
    ];
    const result = getActivePromosForService(promos, 'ceramic', now);
    expect(result.map((p) => p.id)).toEqual(['all-high', 'ceramic-low']);
  });
});

describe('UTM и рекламные материалы', () => {
  it('собирает UTM-ссылку с промокодом', () => {
    const url = new URL(
      buildUtmUrl('https://blesklab.ru/promo/spring-ceramic', makePromo(), 'yandex', 'cpc')
    );
    expect(url.searchParams.get('utm_source')).toBe('yandex');
    expect(url.searchParams.get('utm_medium')).toBe('cpc');
    expect(url.searchParams.get('utm_campaign')).toBe('promo_spring-ceramic');
    expect(url.searchParams.get('utm_content')).toBe('SPRING15');
  });

  it('генерирует тексты для Директа и соцсетей', () => {
    const result = buildPromoAdText(makePromo(), site);
    expect(result.title.length).toBeLessThanOrEqual(56);
    expect(result.title).toContain('Весенняя скидка');
    expect(result.text.length).toBeLessThanOrEqual(81);
    expect(result.url).toContain('utm_source=yandex');
    expect(result.socialPost).toContain('Промокод: SPRING15');
    expect(result.socialPost).toContain('utm_source=instagram');
    expect(result.quickLinks).toContain('utm_source=vk');
  });
});
