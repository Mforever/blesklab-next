// components/home/Contacts.tsx
import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import { getSiteSettings } from '@/lib/content/repository';

export default function Contacts() {
  const site = getSiteSettings();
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
    <section className="section-surface section-surface-reverse bg-bg-secondary py-16 sm:py-20" id="contacts">
      <div className="container-custom">
        <Reveal className="mb-12">
          <div className="text-center">
            <span className="mb-4 inline-block text-sm font-medium uppercase tracking-[0.2em] text-accent">
              Свяжитесь с нами
            </span>
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">Контакты</h2>
            <p className="mx-auto max-w-2xl text-text-secondary">
              Ответим на все вопросы и поможем подобрать оптимальную услугу
            </p>
          </div>
        </Reveal>

        {/* Карточки контактов */}
        <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {contactCards.map((card, index) => (
            <Reveal key={card.id} delay={index * 0.07} className="h-full">
              <div className="group h-full rounded-xl border border-white/5 bg-bg-element p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:border-accent/30 hover:shadow-[0_16px_40px_rgba(0,0,0,0.3),0_0_24px_rgba(145,203,125,0.08)]">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent/10 transition-all duration-300 group-hover:scale-110 group-hover:bg-accent/20">
                  <Icon name={card.icon} className="text-xl text-accent" />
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
                    className="mt-4 inline-flex items-center gap-2 rounded-md text-sm font-medium text-accent transition-all hover:gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-element"
                  >
                    {card.linkText}
                    <Icon name="FaArrowRight" className="h-3 w-3" />
                  </a>
                )}
              </div>
            </Reveal>
          ))}
        </div>

        {/* Отсылка на полные контакты */}
        <Reveal className="text-center" delay={0.12}>
          <Link
            href="/contacts"
            className="inline-flex items-center gap-2 rounded-md text-sm font-medium text-accent transition-all hover:gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-secondary"
          >
            Все контакты и карта проезда
            <Icon name="FaArrowRight" className="h-3 w-3" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
