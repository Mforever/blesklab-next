// components/layout/Header.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Icon from '@/components/ui/Icon';
import { useModalContext } from '@/contexts/ModalContext';
import { useSite } from '@/contexts/SiteContext';

const navItems = [
  { href: '/', label: 'Главная' },
  {
    label: 'Услуги',
    children: [
      { href: '/polish', label: 'Полировка кузова' },
      { href: '/ceramic', label: 'Керамическое покрытие' },
      { href: '/ppf', label: 'Бронирование плёнкой' },
      { href: '/scratch-repair', label: 'Реставрация сколов и царапин' },
      { href: '/pdr', label: 'PDR — удаление вмятин' },
    ],
  },
  { href: '/gallery', label: 'Галерея' },
  { href: '/promo', label: 'Акции' },
  { href: '/advice', label: 'Советы' },
  { href: '/contacts', label: 'Контакты' },
];

const isPathActive = (pathname: string | null, href: string) =>
  pathname === href || (href !== '/' && Boolean(pathname?.startsWith(`${href}/`)));

const navLinkClass = (active: boolean) =>
  `relative py-2 text-sm transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:rounded-full after:bg-accent after:transition-transform after:duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary ${
    active
      ? 'text-accent after:scale-x-100'
      : 'text-text-secondary hover:text-accent after:scale-x-0 hover:after:scale-x-100'
  }`;

const iconButtonClass =
  'flex h-9 w-9 items-center justify-center rounded-lg bg-bg-element/30 text-text-secondary transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent/20 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary';

export default function Header({ hasPromoBar = false }: { hasPromoBar?: boolean }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const { openModal } = useModalContext();
  const site = useSite();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const closeMenus = () => {
    setIsMobileMenuOpen(false);
    setActiveDropdown(null);
  };

  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault();
    closeMenus();
    if (pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      router.push('/');
    }
  };

  const handleBookingClick = () => {
    openModal({ serviceType: 'general', serviceName: 'услугу', source: 'header' });
    setIsMobileMenuOpen(false);
  };

  return (
    <header
      className={`fixed ${hasPromoBar ? 'top-10' : 'top-0'} left-0 z-50 w-full border-b transition-all duration-300 ${
        isScrolled
          ? 'border-white/10 bg-bg-primary/80 py-2 shadow-lg shadow-black/25 backdrop-blur-xl'
          : 'border-transparent bg-bg-primary/0 py-4'
      }`}
    >
      <div className="container-custom">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            onClick={handleLogoClick}
            className="group flex shrink-0 items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
            aria-label="На главную"
          >
            <img
              src="/images/logo/logo.svg"
              alt={site.name}
              className="h-8 w-8 transition-transform duration-300 group-hover:scale-105"
            />
            <span className="whitespace-nowrap text-sm font-bold sm:text-lg">
              Лаборатория <span className="text-accent">блеска</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-5 lg:flex" aria-label="Основная навигация">
            {navItems.map((item) => {
              if (item.children) {
                const isSectionActive = item.children.some((child) => isPathActive(pathname, child.href));
                return (
                  <div
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => setActiveDropdown(item.label)}
                    onMouseLeave={() => setActiveDropdown(null)}
                  >
                    <button
                      type="button"
                      className={`flex items-center gap-1 ${navLinkClass(isSectionActive || activeDropdown === item.label)}`}
                      aria-expanded={activeDropdown === item.label}
                    >
                      {item.label}
                      <Icon
                        name="FaChevronDown"
                        className={`h-3 w-3 transition-transform duration-300 ${
                          activeDropdown === item.label ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence>
                      {activeDropdown === item.label && (
                        <motion.div
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.15 }}
                          className="absolute left-0 top-full mt-1 w-64 overflow-hidden rounded-xl border border-white/10 bg-bg-secondary/95 shadow-2xl shadow-black/40 backdrop-blur-xl"
                        >
                          {item.children.map((child) => (
                            <Link
                              key={child.href}
                              href={child.href}
                              onClick={closeMenus}
                              className={`block px-4 py-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/70 ${
                                isPathActive(pathname, child.href)
                                  ? 'bg-accent/10 text-accent'
                                  : 'text-text-secondary hover:bg-bg-element hover:text-accent'
                              }`}
                            >
                              {child.label}
                            </Link>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenus}
                  aria-current={pathname === item.href ? 'page' : undefined}
                  className={navLinkClass(pathname === item.href)}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <a
              href={`tel:${site.phoneRaw}`}
              className={iconButtonClass}
              aria-label={`Позвонить ${site.phoneDisplay}`}
            >
              <Icon name="FaPhoneAlt" className="h-4 w-4" />
            </a>
            <a
              href={site.telegram}
              target="_blank"
              rel="noopener noreferrer"
              className={iconButtonClass}
              aria-label="Написать в Telegram"
            >
              <Icon name="FaTelegram" className="h-4 w-4" />
            </a>
            <a
              href={site.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className={iconButtonClass}
              aria-label="Instagram"
            >
              <Icon name="FaInstagram" className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={handleBookingClick}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-bg-primary transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-lg hover:shadow-accent/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary active:translate-y-0"
            >
              Записаться
            </button>
          </div>

          {/* Mobile CTA + Burger */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:hidden">
            <a
              href={`tel:${site.phoneRaw}`}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-bg-element/50 transition-colors hover:bg-accent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
              aria-label={`Позвонить ${site.phoneDisplay}`}
            >
              <Icon name="FaPhoneAlt" className="h-4 w-4 text-accent" />
            </a>
            <a
              href={site.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-9 w-9 items-center justify-center rounded-lg bg-bg-element/50 transition-colors hover:bg-accent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 sm:flex"
              aria-label="Instagram"
            >
              <Icon name="FaInstagram" className="h-4 w-4 text-accent" />
            </a>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent transition-all duration-300 hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
              aria-label={isMobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
              aria-expanded={isMobileMenuOpen}
            >
              <Icon
                name={isMobileMenuOpen ? 'FaTimes' : 'FaBars'}
                className="h-4 w-4 text-bg-primary"
              />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-3 overflow-hidden rounded-xl border border-white/10 bg-bg-secondary/95 shadow-2xl shadow-black/40 backdrop-blur-xl lg:hidden"
            >
              <nav className="space-y-1 p-4" aria-label="Мобильная навигация">
                {navItems.map((item) => {
                  if (item.children) {
                    return (
                      <div key={item.label} className="space-y-1">
                        <div className="px-4 py-2 text-sm font-medium text-text-secondary">
                          {item.label}
                        </div>
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={`block rounded-lg px-8 py-2 text-sm transition-colors ${
                              isPathActive(pathname, child.href)
                                ? 'bg-accent/10 text-accent'
                                : 'text-text-secondary hover:text-accent'
                            }`}
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`block rounded-lg px-4 py-2 text-sm transition-colors ${
                        pathname === item.href
                          ? 'bg-accent text-bg-primary'
                          : 'text-text-secondary hover:bg-bg-element'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
                <div className="mt-3 flex gap-2 border-t border-white/10 pt-3">
                  <a
                    href={site.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 rounded-lg border border-white/10 px-4 py-2.5 text-center text-sm text-text-secondary transition-colors hover:border-accent/40 hover:text-accent"
                  >
                    Telegram
                  </a>
                  <a
                    href={site.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 rounded-lg border border-white/10 px-4 py-2.5 text-center text-sm text-text-secondary transition-colors hover:border-accent/40 hover:text-accent"
                  >
                    Instagram
                  </a>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleBookingClick}
                    className="w-full rounded-lg bg-accent px-4 py-3 text-sm font-medium text-bg-primary transition-all duration-300 hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-secondary"
                  >
                    Записаться онлайн
                  </button>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
