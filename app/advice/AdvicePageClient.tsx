// app/advice/AdvicePageClient.tsx
'use client';

import Image from 'next/image';
import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import PromoBanner from '@/components/promo/PromoBanner';
import type { ArticleRecord, PromotionRecord } from '@/lib/content/schemas';

const CATEGORY_LABELS: Record<string, string> = {
  ceramic: 'Керамика',
  polish: 'Полировка',
  ppf: 'Бронирование',
  headlights: 'Фары',
  hydrophobic: 'Антидождь',
  general: 'Общие советы',
};

interface AdvicePageClientProps {
  articles: ArticleRecord[];
  promos: PromotionRecord[];
  viewCounts?: Record<string, number>;
}

const viewNumberFormat = new Intl.NumberFormat('ru-RU');

export default function AdvicePageClient({ articles, promos, viewCounts = {} }: AdvicePageClientProps) {
  return (
    <div className="page-shell">
      <div className="container-custom">
        <Reveal className="mb-10 sm:mb-12">
          <SectionHeading
            as="h1"
            size="page"
            eyebrow="Советы экспертов"
            title="Советы по детейлингу в Омске"
            description="Отвечаем на частые вопросы и делимся опытом, чтобы ваш автомобиль всегда сиял"
          />
        </Reveal>

        {/* Статьи */}
        {articles.length === 0 ? (
          <p className="text-center text-sm text-text-secondary">Статьи скоро появятся.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article, index) => (
              <Reveal key={article.slug} delay={index * 0.05} className="h-full">
                <Link
                  href={`/advice/${article.slug}`}
                  className="group card-base card-interactive block h-full overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
                >
                  <div className="relative aspect-video overflow-hidden">
                    <Image
                      src={article.cover.src}
                      alt={article.cover.alt || article.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                    <div className="absolute left-3 top-3 z-10">
                      <span className="rounded-full bg-accent/90 px-2.5 py-1 text-xs font-semibold text-bg-primary">
                        {CATEGORY_LABELS[article.category] || article.category}
                      </span>
                    </div>
                  </div>
                  <div className="relative z-10 -mt-px bg-bg-element p-5 sm:p-6">
                    <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-xs text-text-secondary/50">{article.date}</span>
                      <div className="flex items-center gap-1 text-xs text-text-secondary/50">
                        <Icon name="FaClockIcon" className="h-3 w-3" />
                        <span>{article.readTime} мин чтения</span>
                      </div>
                      {(viewCounts[article.slug] ?? 0) > 0 && (
                        <span className="ml-auto flex items-center gap-1 text-xs text-text-secondary/50">
                          <Icon name="FaEye" className="h-3 w-3" />
                          {viewNumberFormat.format(viewCounts[article.slug])}
                        </span>
                      )}
                    </div>
                    <h3 className="mb-2 line-clamp-2 text-base font-bold transition-colors group-hover:text-accent sm:text-lg">
                      {article.title}
                    </h3>
                    <p className="mb-4 line-clamp-3 text-xs leading-relaxed text-text-secondary sm:text-sm">
                      {article.description}
                    </p>
                    <div className="flex items-center gap-2 border-t border-white/5 pt-4 text-sm font-medium text-accent transition-all group-hover:gap-3">
                      Читать статью
                      <Icon name="FaArrowRight" className="h-3 w-3" />
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
        {promos.length > 0 && (
          <div className="mt-12">
            <PromoBanner promotions={promos} />
          </div>
        )}
      </div>
    </div>
  );
}
