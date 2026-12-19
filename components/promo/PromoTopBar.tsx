'use client';

import Link from 'next/link';
import { cubicBezier, motion, useReducedMotion } from 'framer-motion';
import Icon from '@/components/ui/Icon';
import type { PromotionRecord } from '@/lib/content/schemas';
import { formatPromoDiscount } from '@/lib/content/promotions';

const EASE_OUT = cubicBezier(0.22, 1, 0.36, 1);

export default function PromoTopBar({
  promo,
  visible,
}: {
  promo: PromotionRecord | null;
  visible: boolean;
}) {
  const reduceMotion = useReducedMotion();

  if (!promo || !visible) return null;

  const discount = formatPromoDiscount(promo);
  const ends = promo.endsAt ? ` до ${promo.endsAt.split('-').reverse().join('.')}` : '';

  return (
    <motion.div
      initial={reduceMotion ? { opacity: 0 } : { y: '-100%', opacity: 0 }}
      animate={reduceMotion ? { opacity: 1 } : { y: 0, opacity: 1 }}
      transition={{ duration: reduceMotion ? 0.2 : 0.55, ease: EASE_OUT }}
      className="promo-attention fixed inset-x-0 top-0 z-[60] h-10 border-b border-accent/35 bg-bg-secondary/90 text-text-primary backdrop-blur-xl"
    >
      <div className="relative mx-auto flex h-full max-w-7xl items-center justify-center px-4 sm:px-6">
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <div className="absolute inset-0 bg-[radial-gradient(65%_140%_at_50%_0%,rgba(145,203,125,0.2),transparent_70%)]" />
          <span className="promo-shine absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        </div>
        <Link
          href={`/promo/${promo.slug}`}
          className="group relative flex min-w-0 items-center gap-2.5 rounded-md px-1 text-xs font-medium text-text-primary transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-secondary sm:text-sm"
        >
          <span className="promo-sticker shrink-0">
            <span className="promo-sticker-string" aria-hidden="true" />
            <span className="promo-sticker-body inline-flex items-center gap-1.5 rounded-md border border-white/25 bg-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-bg-primary">
              <Icon name="FaGift" className="h-3 w-3" />
              Акция
            </span>
          </span>
          <span className="truncate">
            {promo.title}
            {discount && <span className="ml-1.5 font-semibold text-accent">{discount}</span>}
            <span className="text-text-secondary/80">{ends}</span>
          </span>
          <span className="hidden shrink-0 items-center gap-1 text-accent transition-all group-hover:gap-1.5 sm:inline-flex">
            Подробнее
            <Icon name="FaArrowRight" className="h-3 w-3" />
          </span>
        </Link>
      </div>
    </motion.div>
  );
}
