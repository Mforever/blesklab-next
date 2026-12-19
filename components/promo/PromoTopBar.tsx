'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, cubicBezier, motion, useReducedMotion } from 'framer-motion';
import Icon from '@/components/ui/Icon';
import type { PromotionRecord } from '@/lib/content/schemas';
import { formatPromoDiscount } from '@/lib/content/promotions';

const PROMO_HOLD_MS = 7500;
const EASE_OUT = cubicBezier(0.22, 1, 0.36, 1);

export default function PromoTopBar({
  promo,
  visible,
  onHide,
}: {
  promo: PromotionRecord | null;
  visible: boolean;
  onHide: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const remainingRef = useRef(PROMO_HOLD_MS);
  const paused = hovered || focused;

  useEffect(() => {
    if (!visible) {
      remainingRef.current = PROMO_HOLD_MS;
      return;
    }
    if (paused) return;

    const startedAt = Date.now();
    const timeout = window.setTimeout(() => {
      remainingRef.current = 0;
      onHide();
    }, Math.max(0, remainingRef.current));

    return () => {
      window.clearTimeout(timeout);
      remainingRef.current = Math.max(0, remainingRef.current - (Date.now() - startedAt));
    };
  }, [visible, paused, onHide]);

  if (!promo) return null;

  const discount = formatPromoDiscount(promo);
  const ends = promo.endsAt ? ` до ${promo.endsAt.split('-').reverse().join('.')}` : '';

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="promo-top-bar"
          initial={reduceMotion ? { opacity: 0 } : { y: '-100%', opacity: 0 }}
          animate={reduceMotion ? { opacity: 1 } : { y: 0, opacity: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { y: '-100%', opacity: 0 }}
          transition={{ duration: reduceMotion ? 0.2 : 0.45, ease: EASE_OUT }}
          className="fixed inset-x-0 top-0 z-[60] h-10 border-b border-accent/20 bg-bg-secondary/85 text-text-primary shadow-[0_8px_30px_rgba(0,0,0,0.35)] backdrop-blur-xl"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocusCapture={() => setFocused(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setFocused(false);
            }
          }}
        >
          <div className="relative mx-auto flex h-full max-w-7xl items-center justify-center px-11 sm:px-14">
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_120%_at_50%_0%,rgba(145,203,125,0.12),transparent_70%)]"
              aria-hidden="true"
            />
            <Link
              href={`/promo/${promo.slug}`}
              onClick={onHide}
              className="group relative flex min-w-0 items-center gap-2 rounded-md px-1 text-xs font-medium text-text-primary/85 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 sm:text-sm"
            >
              <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-accent/25 bg-accent/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-accent sm:inline-flex">
                <Icon name="FaGift" className="h-3 w-3" />
                Акция
              </span>
              <Icon name="FaGift" className="h-3.5 w-3.5 shrink-0 text-accent sm:hidden" />
              <span className="truncate">
                {promo.title}
                {discount && <span className="text-accent"> — {discount}</span>}
                <span className="text-text-secondary/70">{ends}</span>
              </span>
              <span className="hidden shrink-0 items-center gap-1 text-accent transition-all group-hover:gap-1.5 md:inline-flex">
                Подробнее
                <Icon name="FaArrowRight" className="h-3 w-3" />
              </span>
            </Link>
            <button
              type="button"
              onClick={onHide}
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 sm:right-4"
              aria-label="Скрыть акцию"
            >
              <Icon name="FaTimes" className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
