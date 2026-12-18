'use client';

import { createContext, useContext, useMemo, useState, useEffect, type ReactNode } from 'react';
import type { PromotionRecord } from '@/lib/content/schemas';
import { isPromotionActive } from '@/lib/content/schemas';

export type PromoServiceKey = 'polish' | 'ceramic' | 'ppf' | 'scratch_repair' | 'pdr';

interface PromotionsContextValue {
  promotions: PromotionRecord[];
  getPromoForService: (service: PromoServiceKey) => PromotionRecord | null;
  promoFromUrl: string;
}

const PromotionsContext = createContext<PromotionsContextValue | null>(null);

export function PromotionsProvider({
  promotions,
  children,
}: {
  promotions: PromotionRecord[];
  children: ReactNode;
}) {
  const [promoFromUrl, setPromoFromUrl] = useState('');

  useEffect(() => {
    let cancelled = false;
    const frame = requestAnimationFrame(() => {
      if (cancelled) return;
      const params = new URLSearchParams(window.location.search);
      const fromUrl = params.get('promo') || params.get('promocode') || params.get('utm_content') || '';
      let code = fromUrl;
      try {
        if (fromUrl) {
          localStorage.setItem('promo_code', fromUrl);
        } else {
          code = localStorage.getItem('promo_code') || '';
        }
      } catch {
        // localStorage может быть недоступен
      }
      if (code) setPromoFromUrl(code);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, []);

  const value = useMemo<PromotionsContextValue>(() => {
    const active = promotions.filter((p) => isPromotionActive(p));
    return {
      promotions: active,
      promoFromUrl,
      getPromoForService: (service) =>
        active
          .filter((p) => p.services.includes('all') || p.services.includes(service))
          .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))[0] || null,
    };
  }, [promotions, promoFromUrl]);

  return <PromotionsContext.Provider value={value}>{children}</PromotionsContext.Provider>;
}

export function usePromotions(): PromotionsContextValue {
  const ctx = useContext(PromotionsContext);
  if (!ctx) {
    return {
      promotions: [],
      promoFromUrl: '',
      getPromoForService: () => null,
    };
  }
  return ctx;
}
