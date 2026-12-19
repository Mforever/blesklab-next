// app/contacts/page.tsx
import type { Metadata } from 'next';
import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import PromoBanner from '@/components/promo/PromoBanner';
import { getActivePromotions, getSiteSettings } from '@/lib/content/repository';

export const metadata: Metadata = {
  title: 'Контакты детейлинг-студии в Омске — адрес, телефон, карта',
  description:
    'Контакты детейлинг-студии Лаборатория блеска в Омске. Адрес, телефон, Telegram, Instagram, карта проезда. Работаем ежедневно с 10:00 до 20:00.',
  alternates: {
    canonical: 'https://blesklab.ru/contacts',
  },
};

export default function ContactsPage() {
  const site = getSiteSettings();
  const promos = getActivePromotions();
  const contactCards = [
    {
      id: 'address',
      icon: 'FaMapMarkerAlt',
      title: 'Адрес',
      lines: [site.addressFull],
      note: site.hoursShort,
      noteSmall: 'по предварительной записи',
    },
    {
      id: 'phone',
      icon: 'FaPhoneAlt',
      title: 'Телефон',
      lines: [site.phoneDisplay],
      link: `tel:${site.phoneRaw}`,
      linkText: 'Позвонить',
    },
    {
      id: 'telegram',
      icon: 'FaTelegram',
      title: 'Telegram',
      lines: [site.telegramHandle],
      link: site.telegram,
      linkText: 'Написать',
    },
    {
      id: 'instagram',
      icon: 'FaInstagram',
      title: 'Instagram',
      lines: [site.instagramHandle],
      link: site.instagram,
      linkText: 'Открыть',
    },
  ];

  return (
    <div className="page-shell">
      <div className="container-custom">
        <Reveal className="mb-10 sm:mb-12">
          <SectionHeading
            as="h1"
            size="page"
            eyebrow="Свяжитесь с нами"
            title="Контакты — детейлинг-студия в Омске"
          />
        </Reveal>

        {promos.length > 0 && (
          <div className="mb-10 sm:mb-12">
            <PromoBanner promotions={promos} />
          </div>
        )}

        {/* Карточки */}
        <div className="mb-12 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {contactCards.map((card, index) => (
            <Reveal key={card.id} delay={index * 0.06} className="h-full">
              <div className="group card-base card-interactive h-full p-5 text-center sm:p-6">
                <div className="icon-tile mx-auto mb-4">
                  <Icon name={card.icon} className="text-lg" />
                </div>
                <h3 className="mb-3 text-lg font-bold">{card.title}</h3>
                {card.lines.map((line, i) => (
                  <p key={i} className="text-sm text-text-secondary">
                    {line}
                  </p>
                ))}
                {card.note && <p className="mt-2 text-xs text-text-secondary/70">{card.note}</p>}
                {card.noteSmall && <p className="mt-1 text-xs text-accent">{card.noteSmall}</p>}
                {card.link && (
                  <a
                    href={card.link}
                    target={card.link.startsWith('http') ? '_blank' : undefined}
                    rel={card.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="mt-4 inline-flex items-center gap-2 rounded text-sm font-medium text-accent transition-all hover:gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
                  >
                    {card.linkText}
                    <Icon name="FaArrowRight" className="h-3 w-3" />
                  </a>
                )}
              </div>
            </Reveal>
          ))}
        </div>

        {/* Соцсети */}
        <Reveal className="mb-12 text-center">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">Мы в соцсетях</h3>
          <div className="flex justify-center gap-4">
            {site.socials.map((social) => (
              <a
                key={social.name}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.name}
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/5 bg-bg-element text-accent transition-all duration-300 hover:-translate-y-1 hover:border-accent/30 hover:bg-accent hover:text-bg-primary hover:shadow-[0_12px_30px_rgba(0,0,0,0.3),0_0_20px_rgba(145,203,125,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
              >
                <Icon name={social.icon} className="text-xl" />
              </a>
            ))}
          </div>
        </Reveal>

        {/* Карта */}
        <Reveal>
          <div className="card-base overflow-hidden p-2 shadow-lg">
            <div className="aspect-[16/9] w-full overflow-hidden rounded-xl">
              <iframe
                src={`https://yandex.ru/map-widget/v1/?z=17&ol=biz&oid=${encodeURIComponent(site.yandexMapOrgId)}`}
                width="100%"
                height="100%"
                frameBorder="0"
                allowFullScreen
                title={`${site.name} на карте ${site.addressCity}`}
                loading="lazy"
                className="h-full w-full"
              />
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
