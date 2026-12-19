'use client';

import { useState, useEffect } from 'react';
import Button from '@/components/ui/Button';
import { useSite } from '@/contexts/SiteContext';

interface ArticleRatingProps {
  slug: string;
}

export default function ArticleRating({ slug }: ArticleRatingProps) {
  const site = useSite();
  const [rating, setRating] = useState<'up' | 'down' | null>(null);

  useEffect(() => {
    let cancelled = false;
    const frame = requestAnimationFrame(() => {
      if (cancelled) return;
      try {
        const saved = localStorage.getItem(`article_rating_${slug}`);
        if (saved) {
          const data = JSON.parse(saved);
          if (data.userVote === 'up' || data.userVote === 'down') {
            setRating(data.userVote);
          }
        }
      } catch {
        // ignore
      }
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [slug]);

  const handleVote = (type: 'up' | 'down') => {
    if (rating === type) return;
    setRating(type);
    try {
      localStorage.setItem(`article_rating_${slug}`, JSON.stringify({ userVote: type }));
    } catch {
      // ignore
    }
  };

  return (
    <div className="mt-12 border-t border-white/10 pt-8">
      <div className="text-center">
        <p className="mb-3 text-sm text-text-secondary">Была ли статья полезна?</p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => handleVote('up')}
            aria-pressed={rating === 'up'}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 ${
              rating === 'up'
                ? 'border-accent bg-accent/20 text-accent'
                : 'border-white/5 bg-bg-element text-text-secondary hover:border-accent/30 hover:bg-accent/10 hover:text-accent'
            }`}
          >
            <span className="text-base">👍</span>
            <span>Да</span>
          </button>
          <button
            type="button"
            onClick={() => handleVote('down')}
            aria-pressed={rating === 'down'}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/70 ${
              rating === 'down'
                ? 'border-red-500 bg-red-500/20 text-red-400'
                : 'border-white/5 bg-bg-element text-text-secondary hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400'
            }`}
          >
            <span className="text-base">👎</span>
            <span>Нет</span>
          </button>
        </div>
        {rating && (
          <p className="mt-3 text-xs text-text-secondary/60">Спасибо за оценку!</p>
        )}
      </div>

      {/* CTA */}
      <div className="mt-8 text-center">
        <p className="mb-4 text-sm text-text-secondary">
          Остались вопросы? Напишите нам — ответим в течение 15 минут
        </p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
          <Button href={site.telegram} target="_blank" rel="noopener noreferrer">
            Написать в Telegram
          </Button>
          <Button href="/contacts" variant="outline">
            Контакты
          </Button>
        </div>
      </div>
    </div>
  );
}
