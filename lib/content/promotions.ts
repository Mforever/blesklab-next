import { isPromotionActive, type PromotionRecord, type SiteSettings } from './schemas';

export type PromoService = 'polish' | 'ceramic' | 'ppf' | 'scratch_repair' | 'pdr';

export function promotionAppliesTo(promo: PromotionRecord, service: PromoService): boolean {
  return promo.services.includes('all') || promo.services.includes(service);
}

export function getActivePromosForService(
  promotions: PromotionRecord[],
  service: PromoService,
  now = new Date()
): PromotionRecord[] {
  return promotions
    .filter((p) => isPromotionActive(p, now) && promotionAppliesTo(p, service))
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
}

export function formatPromoDiscount(promo: PromotionRecord): string {
  switch (promo.discountType) {
    case 'percent':
      return `–${promo.discountValue}%`;
    case 'fixed':
      return `–${promo.discountValue.toLocaleString('ru-RU')} ₽`;
    case 'gift':
      return 'Подарок';
    case 'bundle':
      return 'Спеццена комплекса';
    default:
      return '';
  }
}

export function applyPromotionToPrice(
  price: number,
  promos: PromotionRecord[],
  now = new Date()
): { finalPrice: number; discountAmount: number; promotion: PromotionRecord | null } {
  const active = promos
    .filter((p) => isPromotionActive(p, now))
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));

  let best: PromotionRecord | null = null;
  let bestDiscount = 0;

  for (const promo of active) {
    let discount = 0;
    if (promo.discountType === 'percent') {
      discount = Math.round((price * promo.discountValue) / 100);
    } else if (promo.discountType === 'fixed') {
      discount = Math.min(price, Math.round(promo.discountValue));
    }
    if (discount > bestDiscount) {
      bestDiscount = discount;
      best = promo;
    }
  }

  // Если скидки нет, но есть активная акция с подарком/комплексом — показываем её бейдж
  if (!best && active.length > 0) {
    best = active.find((p) => p.discountType === 'gift' || p.discountType === 'bundle') || active[0];
  }

  return {
    finalPrice: Math.max(0, price - bestDiscount),
    discountAmount: bestDiscount,
    promotion: best,
  };
}

export function buildUtmUrl(baseUrl: string, promo: PromotionRecord | null, source: string, medium = 'cpc', campaign?: string): string {
  const url = new URL(baseUrl);
  url.searchParams.set('utm_source', source);
  url.searchParams.set('utm_medium', medium);
  url.searchParams.set('utm_campaign', campaign || (promo ? `promo_${promo.slug}` : 'site'));
  if (promo?.promoCode) url.searchParams.set('utm_content', promo.promoCode);
  return url.toString();
}

export function buildPromoAdText(promo: PromotionRecord, site: SiteSettings): {
  title: string;
  text: string;
  quickLinks: string;
  socialPost: string;
  url: string;
} {
  const promoUrl = `${site.url.replace(/\/$/, '')}/promo/${promo.slug}`;
  const yandexUrl = buildUtmUrl(promoUrl, promo, 'yandex', 'cpc');
  const instagramUrl = buildUtmUrl(promoUrl, promo, 'instagram', 'social');
  const vkUrl = buildUtmUrl(promoUrl, promo, 'vk', 'social');
  const discount = formatPromoDiscount(promo);
  const dates = promo.endsAt ? ` до ${promo.endsAt.split('-').reverse().join('.')}` : '';

  const title = `${promo.title} — ${site.name}`.slice(0, 56);
  const text = `${promo.shortText}${discount ? ` Скидка ${discount}.` : ''} ${site.addressCity}, ${site.addressStreet}. Запись: ${site.phoneDisplay}.${dates}`.slice(0, 81);

  const socialPost = [
    promo.title,
    '',
    promo.shortText,
    discount ? `Выгода: ${discount}` : '',
    promo.promoCode ? `Промокод: ${promo.promoCode}` : '',
    promo.endsAt ? `Действует до ${promo.endsAt.split('-').reverse().join('.')}` : '',
    '',
    `Подробности и запись: ${promoUrl}`,
    '',
    `#детейлинг #омск #${site.name.toLowerCase().replace(/\s+/g, '')}`,
  ]
    .filter((line) => line !== '')
    .join('\n');

  return {
    title,
    text,
    quickLinks: `Быстрые ссылки: Акция — ${yandexUrl}\nInstagram — ${instagramUrl}\nVK — ${vkUrl}`,
    socialPost: `${socialPost}\n\nUTM для Instagram: ${instagramUrl}\nUTM для VK: ${vkUrl}`,
    url: yandexUrl,
  };
}
