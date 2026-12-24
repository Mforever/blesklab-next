// app/layout.tsx
import type { Metadata } from 'next';
import { Montserrat } from 'next/font/google';
import './globals.css';
import SiteChrome from '@/components/layout/SiteChrome';
import { ModalProvider } from '@/contexts/ModalContext';
import { SiteProvider } from '@/contexts/SiteContext';
import { PromotionsProvider } from '@/contexts/PromotionsContext';
import { getActivePromotions, getSiteSettings } from '@/lib/content/repository';
import { getSiteMedia } from '@/lib/content/site-media';

const montserrat = Montserrat({
  subsets: ['cyrillic', 'latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-montserrat',
});

export async function generateMetadata(): Promise<Metadata> {
  const site = getSiteSettings();
  const ogImage = getSiteMedia(site.media).ogImage;
  return {
    title: {
      default: `${site.name} — Детейлинг студия в ${site.addressCity}`,
      template: `%s | ${site.name}`,
    },
    description:
      'Профессиональный детейлинг в Омске с 2016 года. Полировка кузова, керамическое покрытие, бронирование плёнкой. Гарантия, качество.',
    keywords: [
      'детейлинг Омск',
      'полировка кузова Омск',
      'керамическое покрытие Омск',
      'бронирование плёнкой Омск',
      'защита кузова',
      'детейлинг студия',
    ],
    authors: [{ name: site.name }],
    creator: site.name,
    publisher: site.name,
    metadataBase: new URL(site.url),
    openGraph: {
      type: 'website',
      locale: 'ru_RU',
      url: site.url,
      siteName: site.name,
      title: `${site.name} — Детейлинг студия в ${site.addressCity}`,
      description:
        'Профессиональный детейлинг в Омске с 2016 года. Полировка, керамика, бронирование.',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: site.name,
        },
      ],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    verification: {
      yandex: '125dc7f4e9c95fd8',
    },
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const site = getSiteSettings();
  const activePromotions = getActivePromotions();
  const topPromo = activePromotions.find((promo) => promo.showInTopBar) || null;
  const ogImage = getSiteMedia(site.media).ogImage;
  const absoluteOgImage = /^https?:\/\//.test(ogImage)
    ? ogImage
    : `${site.url.replace(/\/$/, '')}${ogImage.startsWith('/') ? '' : '/'}${ogImage}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: site.name,
    description:
      'Профессиональный детейлинг в Омске. Полировка, керамическое покрытие, бронирование плёнкой.',
    image: absoluteOgImage,
    telephone: site.phoneRaw,
    email: site.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.addressStreet,
      addressLocality: site.addressCity,
      addressCountry: 'RU',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: site.coords.lat,
      longitude: site.coords.lng,
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [
        'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
      ],
      opens: '10:00',
      closes: '20:00',
    },
    priceRange: 'от 5000 ₽',
    url: site.url,
    sameAs: site.socials.map((s) => s.url),
  };

  return (
    <html lang="ru" className={montserrat.variable}>
      <head>
        <link rel="icon" type="image/svg+xml" href="/images/logo/logo.svg" />
        <link rel="icon" type="image/png" sizes="32x32" href="/images/logo/favicon-32x32.png" />
        <link rel="apple-touch-icon" href="/images/logo/apple-touch-icon.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>

      <body className="bg-bg-primary text-text-primary font-montserrat overflow-x-hidden">
        <SiteProvider settings={site}>
          <PromotionsProvider promotions={activePromotions}>
            <ModalProvider>
              <SiteChrome site={site} topPromo={topPromo}>
                {children}
              </SiteChrome>
            </ModalProvider>
          </PromotionsProvider>
        </SiteProvider>
      </body>
    </html>
  );
}
