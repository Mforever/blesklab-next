'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const NAV = [
  { href: '/admin', label: 'Дашборд', exact: true },
  { href: '/admin/articles', label: 'Статьи' },
  { href: '/admin/gallery', label: 'Галерея и кейсы' },
  { href: '/admin/before-after', label: 'Блоки «до/после»' },
  { href: '/admin/reels', label: 'Короткие видео' },
  { href: '/admin/reviews', label: 'Отзывы' },
  { href: '/admin/promotions', label: 'Акции' },
  { href: '/admin/settings', label: 'Настройки сайта' },
];

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + '/');

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } catch {
      // игнорируем — всё равно уходим на логин
    }
    router.replace('/admin/login');
    router.refresh();
  };

  const navLinks = (
    <nav className="space-y-1" aria-label="Навигация админки">
      {NAV.map((item) => {
        const active = isActive(item.href, item.exact);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            aria-current={active ? 'page' : undefined}
            className={`block px-3 py-2 rounded-lg text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 ${active
              ? 'bg-accent text-bg-primary font-medium'
              : 'text-text-secondary hover:text-accent hover:bg-white/5'
              }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  const linkFocus =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 rounded-lg';

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Мобильная шапка */}
      <div className="lg:hidden sticky top-0 z-40 flex items-center justify-between px-4 h-14 bg-bg-secondary border-b border-white/10">
        <Link href="/admin" className={`font-bold text-sm ${linkFocus}`}>
          Админка <span className="text-accent">Блеск</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-controls="admin-mobile-menu"
          className={`px-3 py-1.5 rounded-lg bg-bg-element border border-white/10 text-xs cursor-pointer hover:border-accent/40 transition-colors ${linkFocus}`}
        >
          {mobileOpen ? 'Закрыть' : 'Меню'}
        </button>
      </div>
      {mobileOpen && (
        <div
          id="admin-mobile-menu"
          className="lg:hidden fixed inset-0 top-14 z-30 bg-bg-primary p-4 overflow-y-auto"
        >
          {navLinks}
          <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className={`block px-3 py-2 rounded-lg text-sm text-text-secondary hover:text-accent ${linkFocus}`}
            >
              Открыть сайт ↗
            </a>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 cursor-pointer disabled:opacity-50 ${linkFocus}`}
            >
              {loggingOut ? 'Выход...' : 'Выйти'}
            </button>
          </div>
        </div>
      )}

      <div className="flex">
        {/* Сайдбар desktop */}
        <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r border-white/10 bg-bg-secondary p-4">
          <Link href="/admin" className={`flex items-center gap-2 px-2 py-3 mb-4 rounded-lg ${linkFocus}`}>
            <span className="w-8 h-8 rounded-lg bg-accent/20 text-accent flex items-center justify-center text-sm font-bold">
              ЛБ
            </span>
            <div>
              <div className="text-sm font-bold leading-tight">Админка</div>
              <div className="text-[11px] text-text-secondary">Лаборатория блеска</div>
            </div>
          </Link>

          <div className="flex-1">{navLinks}</div>

          <div className="pt-4 mt-4 border-t border-white/10 space-y-1">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className={`block px-3 py-2 rounded-lg text-sm text-text-secondary hover:text-accent transition-colors ${linkFocus}`}
            >
              Открыть сайт ↗
            </a>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm text-text-secondary hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer disabled:opacity-50 ${linkFocus}`}
            >
              {loggingOut ? 'Выход...' : 'Выйти'}
            </button>
          </div>
        </aside>

        {/* Контент */}
        <div className="flex-1 lg:ml-64 min-w-0">
          <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
