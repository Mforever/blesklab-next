// components/layout/Footer.tsx
import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import type { SiteSettings } from '@/lib/content/schemas';

const serviceLinks = [
  { href: '/polish', label: 'Полировка кузова' },
  { href: '/ceramic', label: 'Керамическое покрытие' },
  { href: '/ppf', label: 'Бронирование плёнкой' },
  { href: '/scratch-repair', label: 'Реставрация сколов и царапин' },
  { href: '/pdr', label: 'PDR — удаление вмятин' },
] as const;

const infoLinks = [
  { href: '/gallery', label: 'Наши работы' },
  { href: '/promo', label: 'Акции и скидки' },
  { href: '/advice', label: 'Советы экспертов' },
  { href: '/contacts', label: 'Контакты' },
] as const;

export default function Footer({ site }: { site: SiteSettings }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-bg-secondary pt-12 pb-6">
      <div className="container-custom">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-white/10">

          {/* Logo + About */}
          <div className="space-y-4">
            <Link href="/" className="group flex items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-secondary">
              <img
                src="/images/logo/logo.svg"
                alt={site.name}
                className="w-8 h-8"
              />
              <span className="font-bold text-lg">
                Лаборатория <span className="text-accent">блеска</span>
              </span>
            </Link>
            <p className="text-text-secondary text-sm leading-relaxed">
              Детейлинг студия в Омске. Возвращаем автомобилям идеальный блеск и надёжную защиту. Работаем с 2016 года.
            </p>
            <div className="flex items-center gap-3">
              {site.socials.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-accent transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent hover:text-bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-secondary"
                >
                  <Icon name={social.icon} className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider">
              Услуги
            </h4>
            <ul className="space-y-2">
              {serviceLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="rounded text-text-secondary transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider">
              Информация
            </h4>
            <ul className="space-y-2">
              {infoLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="rounded text-text-secondary transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contacts */}
          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider">
              Контакты
            </h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <Icon name="FaPhoneAlt" className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                <a
                  href={`tel:${site.phoneRaw}`}
                  className="rounded text-text-secondary text-sm transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
                >
                  {site.phoneDisplay}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Icon name="FaTelegram" className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                <a
                  href={site.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded text-text-secondary text-sm transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
                >
                  {site.telegramHandle}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Icon name="FaInstagram" className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                <a
                  href={site.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded text-text-secondary text-sm transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
                >
                  {site.instagramHandle}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Icon name="FaMapMarkerAlt" className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                <span className="text-text-secondary text-sm">
                  {site.addressFull}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Icon name="FaClockIcon" className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                <span className="text-text-secondary text-sm">
                  {site.hours}
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="flex flex-col items-center gap-2 pt-6 text-text-secondary/50 text-xs">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
            <p>© {currentYear} {site.name}. Все права защищены.</p>
            <Link href="/privacy" className="rounded transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70">
              Политика конфиденциальности
            </Link>
          </div>
          <p className="text-text-secondary/30">{site.legalName} · ИНН: {site.inn}</p>
        </div>
      </div>
    </footer>
  );
}

