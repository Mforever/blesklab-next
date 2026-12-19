import Link from 'next/link';
import Icon from '@/components/ui/Icon';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export default function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-text-secondary/60 sm:text-sm" aria-label="Хлебные крошки">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <span key={`${item.label}-${index}`} className="inline-flex items-center gap-2">
            {index > 0 && (
              <Icon name="FaChevronRight" className="h-2.5 w-2.5 text-text-secondary/30" />
            )}
            {item.href && !isLast ? (
              <Link
                href={item.href}
                className="rounded transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
              >
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? 'max-w-[240px] truncate text-text-secondary sm:max-w-md' : ''}>
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
