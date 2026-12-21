'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, cubicBezier, motion, useReducedMotion } from 'framer-motion';
import PromoTopBar from '@/components/promo/PromoTopBar';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import YandexMetrika from '@/components/layout/YandexMetrika';
import ScrollToTop from '@/components/ui/ScrollToTop';
import type { PromotionRecord, SiteSettings } from '@/lib/content/schemas';

const PROMO_APPEAR_DELAY_MS = 3000;
const PROMO_BAR_HEIGHT = 40;
const EASE_OUT = cubicBezier(0.22, 1, 0.36, 1);

export default function SiteChrome({
  site,
  topPromo,
  children,
}: {
  site: SiteSettings;
  topPromo: PromotionRecord | null;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [promoVisible, setPromoVisible] = useState(false);
  const promoId = topPromo?.id ?? null;

  useEffect(() => {
    if (!promoId) return;
    const timeout = window.setTimeout(() => setPromoVisible(true), PROMO_APPEAR_DELAY_MS);
    return () => window.clearTimeout(timeout);
  }, [promoId]);

  if (pathname?.startsWith('/admin')) {
    return <>{children}</>;
  }

  const headerHasPromo = Boolean(topPromo) && promoVisible;

  return (
    <>
      <PromoTopBar promo={topPromo} visible={promoVisible} />
      <AnimatePresence initial={false}>
        {headerHasPromo && (
          <motion.div
            key="promo-spacer"
            initial={reduceMotion ? false : { height: 0 }}
            animate={{ height: PROMO_BAR_HEIGHT }}
            exit={{ height: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.35, ease: EASE_OUT }}
            className="overflow-hidden"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>
      <Header hasPromoBar={headerHasPromo} />
      <main className="flex-grow">{children}</main>
      <Footer site={site} />
      <YandexMetrika />
      <ScrollToTop />
    </>
  );
}
