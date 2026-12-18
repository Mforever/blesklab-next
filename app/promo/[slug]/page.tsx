// app/promo/[slug]/page.tsx
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import PromoActions from '@/components/promo/PromoActions';
import { getActivePromotions, getPromotionBySlug, getSiteSettings } from '@/lib/content/repository';
import { formatPromoDiscount } from '@/lib/content/promotions';

export async function generateStaticParams() {
  return getActivePromotions().map((promo) => ({ slug: promo.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const promo = getPromotionBySlug(slug);
  if (!promo) return { title: 'Акция не найдена' };

  const title = promo.seoTitle || promo.title;
  const description = promo.seoDescription || promo.shortText;
  return {
    title,
    description,
    alternates: { canonical: `https://blesklab.ru/promo/${slug}` },
    openGraph: {
      title: `${title} | Лаборатория блеска`,
      description,
      images: promo.image?.src ? [{ url: promo.image.src, alt: promo.image.alt || promo.title }] : undefined,
    },
  };
}

export default async function PromoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const promo = getPromotionBySlug(slug);
  if (!promo) notFound();

  const site = getSiteSettings();
  const discount = formatPromoDiscount(promo);
  const serviceLabels: Record<string, string> = {
    polish: 'Полировка кузова',
    ceramic: 'Керамическое покрытие',
    ppf: 'Бронирование плёнкой',
    scratch_repair: 'Реставрация сколов и царапин',
    pdr: 'PDR — удаление вмятин',
    all: 'Все услуги',
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Offer',
    name: promo.title,
    description: promo.shortText,
    url: `${site.url}/promo/${promo.slug}`,
    validFrom: promo.startsAt || undefined,
    validThrough: promo.endsAt || undefined,
    seller: { '@type': 'AutoDetailing', name: site.name, telephone: site.phoneRaw },
  };

  return (
    <div className="min-h-screen bg-bg-primary pt-24 sm:pt-32 pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container-custom max-w-4xl">
        <nav className="text-sm text-text-secondary/60 mb-6" aria-label="Хлебные крошки">
          <Link href="/promo" className="hover:text-accent transition-colors">
            Акции
          </Link>
          <span className="mx-2">/</span>
          <span className="text-text-secondary">{promo.title}</span>
        </nav>

        <div className="mb-6 flex flex-wrap items-center gap-2">
          {promo.badge && (
            <span className="bg-accent/20 text-accent text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full">
              {promo.badge}
            </span>
          )}
          {discount && (
            <span className="bg-accent text-bg-primary text-xs font-bold px-3 py-1 rounded-full">
              {discount}
            </span>
          )}
        </div>

        <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-4 text-balance">
          {promo.title}
        </h1>
        <p className="text-text-secondary text-base sm:text-lg mb-6">{promo.shortText}</p>

        {promo.image?.src && (
          <div className="mb-8 rounded-2xl overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={promo.image.src}
              alt={promo.image.alt || promo.title}
              className="w-full h-auto"
            />
          </div>
        )}

        {promo.description && (
          <div className="bg-bg-element rounded-2xl p-5 sm:p-7 mb-6 border border-white/5">
            <div className="text-text-secondary text-sm sm:text-base leading-relaxed whitespace-pre-line">
              {promo.description}
            </div>
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          <div className="bg-bg-element rounded-2xl p-5 border border-white/5">
            <p className="text-text-secondary/50 text-xs uppercase tracking-wider mb-2">Условия</p>
            <ul className="space-y-1.5 text-sm text-text-secondary">
              {promo.promoCode && (
                <li>
                  Промокод: <span className="text-accent font-semibold">{promo.promoCode}</span>
                </li>
              )}
              {promo.endsAt && (
                <li>Действует до {promo.endsAt.split('-').reverse().join('.')}</li>
              )}
              <li>
                Услуги:{' '}
                {promo.services.map((s) => serviceLabels[s] || s).join(', ')}
              </li>
              {promo.startsAt && (
                <li>Старт акции: {promo.startsAt.split('-').reverse().join('.')}</li>
              )}
            </ul>
          </div>
          <div className="bg-bg-element rounded-2xl p-5 border border-white/5">
            <p className="text-text-secondary/50 text-xs uppercase tracking-wider mb-2">
              Как записаться
            </p>
            <p className="text-text-secondary text-sm mb-3">
              Оставьте заявку на сайте или позвоните по телефону{' '}
              <a href={`tel:${site.phoneRaw}`} className="text-accent hover:underline">
                {site.phoneDisplay}
              </a>
              . Адрес: {site.addressFull}.
            </p>
            <p className="text-text-secondary/60 text-xs flex items-start gap-1.5">
              <Icon name="FaInfoCircle" className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              Условия акции уточняйте у администратора. Акция не суммируется с другими скидками, если не указано иное.
            </p>
          </div>
        </div>

        <PromoActions promo={promo} />
      </div>
    </div>
  );
}
