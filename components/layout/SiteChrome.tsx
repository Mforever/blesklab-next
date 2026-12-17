'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import PromoTopBar from '@/components/promo/PromoTopBar';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import type { PromotionRecord, SiteSettings } from '@/lib/content/schemas';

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

  if (pathname?.startsWith('/admin')) {
    return <>{children}</>;
  }

  return (
    <>
      <PromoTopBar promo={topPromo} />
      {topPromo && <div className="h-10" aria-hidden="true" />}
      <Header hasPromoBar={!!topPromo} />
      <main className="flex-grow">{children}</main>
      <Footer site={site} />
    </>
  );
}
