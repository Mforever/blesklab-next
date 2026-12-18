'use client';

import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import { useModalContext } from '@/contexts/ModalContext';
import type { PromotionRecord } from '@/lib/content/schemas';

const SERVICE_ROUTES: Record<string, { href: string; label: string }> = {
  polish: { href: '/polish', label: 'Полировка кузова' },
  ceramic: { href: '/ceramic', label: 'Керамическое покрытие' },
  ppf: { href: '/ppf', label: 'Бронирование плёнкой' },
  scratch_repair: { href: '/scratch-repair', label: 'Реставрация сколов и царапин' },
  pdr: { href: '/pdr', label: 'PDR — удаление вмятин' },
};

export default function PromoActions({ promo }: { promo: PromotionRecord }) {
  const { openModal } = useModalContext();
  const service = promo.services.find((s) => s !== 'all');
  const primaryService = service && service !== 'scratch_repair' && service !== 'pdr' ? service : 'general';

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <button
        type="button"
        onClick={() =>
          openModal({
            serviceType: primaryService as 'polish' | 'ceramic' | 'ppf' | 'general',
            serviceName: promo.title,
            source: `promo_${promo.slug}`,
          })
        }
        className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-accent hover:bg-accent-hover text-bg-primary rounded-xl font-medium transition-all"
      >
        {promo.ctaLabel || 'Записаться по акции'}
        <Icon name="FaArrowRight" className="w-3.5 h-3.5" />
      </button>
      {promo.services
        .filter((s) => s !== 'all')
        .map((s) => {
          const route = SERVICE_ROUTES[s];
          if (!route) return null;
          return (
            <Link
              key={s}
              href={route.href}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-accent text-accent hover:bg-accent hover:text-bg-primary rounded-xl font-medium transition-all"
            >
              {route.label}
            </Link>
          );
        })}
    </div>
  );
}
