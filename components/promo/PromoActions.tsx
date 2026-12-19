'use client';

import Icon from '@/components/ui/Icon';
import Button from '@/components/ui/Button';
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
    <div className="flex flex-col flex-wrap gap-3 sm:flex-row">
      <Button
        onClick={() =>
          openModal({
            serviceType: primaryService as 'polish' | 'ceramic' | 'ppf' | 'general',
            serviceName: promo.title,
            source: `promo_${promo.slug}`,
          })
        }
      >
        {promo.ctaLabel || 'Записаться по акции'}
        <Icon name="FaArrowRight" className="h-3.5 w-3.5" />
      </Button>
      {promo.services
        .filter((s) => s !== 'all')
        .map((s) => {
          const route = SERVICE_ROUTES[s];
          if (!route) return null;
          return (
            <Button key={s} href={route.href} variant="outline">
              {route.label}
            </Button>
          );
        })}
    </div>
  );
}
