import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import type { ArticleTocItem } from '@/lib/content/article-content';

function TocLinks({ items }: { items: ArticleTocItem[] }) {
  return (
    <nav aria-label="Содержание статьи" className="border-l border-white/10 pl-4">
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id} className={item.level === 3 ? 'pl-3' : ''}>
            <Link
              href={`#${item.id}`}
              className={`block rounded text-sm leading-snug transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 ${
                item.level === 3 ? 'text-[13px] text-text-secondary/70' : 'text-text-secondary'
              }`}
            >
              {item.text}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function ArticleToc({
  items,
  variant,
}: {
  items: ArticleTocItem[];
  variant: 'mobile' | 'desktop';
}) {
  if (items.length === 0) return null;

  if (variant === 'mobile') {
    return (
      <details className="group mb-8 rounded-xl border border-white/10 bg-bg-element/60 p-4 lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60">
          <span className="flex items-center gap-2">
            <Icon name="FaList" className="h-3.5 w-3.5 text-accent" />
            Содержание
          </span>
          <Icon name="FaChevronDown" className="h-3 w-3 text-text-secondary transition-transform group-open:rotate-180" />
        </summary>
        <div className="mt-4">
          <TocLinks items={items} />
        </div>
      </details>
    );
  }

  return (
    <div className="sticky top-28">
      <div className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-text-secondary/50">
        В статье
      </div>
      <TocLinks items={items} />
    </div>
  );
}
