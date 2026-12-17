'use client';

import { useState, useEffect } from 'react';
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
    <div className="mt-12 pt-8 border-t border-white/10">
      <div className="text-center">
        <p className="text-text-secondary text-sm mb-3">Была ли статья полезна?</p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => handleVote('up')}
            aria-pressed={rating === 'up'}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl transition-all text-sm border ${rating === 'up'
                ? 'bg-accent/20 border-accent text-accent'
                : 'bg-bg-element border-white/5 text-text-secondary hover:bg-accent/10 hover:text-accent'
              }`}
          >
            <span className="text-base">👍</span>
            <span>Да</span>
          </button>
          <button
            type="button"
            onClick={() => handleVote('down')}
            aria-pressed={rating === 'down'}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl transition-all text-sm border ${rating === 'down'
                ? 'bg-red-500/20 border-red-500 text-red-400'
                : 'bg-bg-element border-white/5 text-text-secondary hover:bg-red-500/10 hover:text-red-400'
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
        <p className="text-text-secondary text-sm mb-4">
          Остались вопросы? Напишите нам — ответим в течение 15 минут
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href={site.telegram}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-6 py-2 bg-accent hover:bg-accent-hover text-bg-primary rounded-xl transition-all font-medium"
          >
            Написать в Telegram
          </a>
          <a
            href="/contacts"
            className="px-6 py-2 border-2 border-accent text-accent hover:bg-accent hover:text-bg-primary rounded-xl transition-all font-medium"
          >
            Контакты
          </a>
        </div>
      </div>
    </div>
  );
}
