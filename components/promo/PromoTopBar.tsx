import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import type { PromotionRecord } from '@/lib/content/schemas';
import { formatPromoDiscount } from '@/lib/content/promotions';

export default function PromoTopBar({ promo }: { promo: PromotionRecord | null }) {
  if (!promo) return null;
  const discount = formatPromoDiscount(promo);
  const ends = promo.endsAt ? ` до ${promo.endsAt.split('-').reverse().join('.')}` : '';
  return (
    <Link
      href={`/promo/${promo.slug}`}
      className="fixed top-0 left-0 right-0 z-[60] h-10 bg-accent text-bg-primary flex items-center justify-center gap-2 px-4 text-xs sm:text-sm font-semibold hover:bg-accent-hover transition-colors"
    >
      <Icon name="FaGift" className="w-3.5 h-3.5 shrink-0" />
      <span className="truncate">
        {promo.title}
        {discount ? ` — ${discount}` : ''}
        {ends}
      </span>
      <span className="hidden sm:inline underline underline-offset-2">Подробнее</span>
    </Link>
  );
}
