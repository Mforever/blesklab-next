'use client';

import { useEffect, useState } from 'react';
import { getVisitorId, readLocalStorage, sendArticleEvent, writeLocalStorage, type ArticleVote } from '@/lib/articles-client';

export default function ArticleHelpful({ slug }: { slug: string }) {
  const [vote, setVote] = useState<ArticleVote | null>(null);
  const storageKey = `article_vote_${slug}`;

  useEffect(() => {
    let cancelled = false;
    const frame = requestAnimationFrame(() => {
      if (cancelled) return;
      const saved = readLocalStorage(storageKey);
      if (saved === 'up' || saved === 'down') setVote(saved);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [storageKey]);

  const handleVote = (next: ArticleVote) => {
    if (vote === next) return;
    setVote(next);
    writeLocalStorage(storageKey, next);
    sendArticleEvent({ slug, event: 'vote', vote: next, visitorId: getVisitorId() });
  };

  const baseButton =
    'inline-flex items-center justify-center rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary';

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-sm text-text-secondary">Статья была полезна?</span>
      <div className="flex items-center gap-2" role="group" aria-label="Оценить статью">
        <button
          type="button"
          aria-pressed={vote === 'up'}
          onClick={() => handleVote('up')}
          className={`${baseButton} ${
            vote === 'up'
              ? 'border-accent bg-accent/15 text-accent'
              : 'border-white/10 bg-bg-element text-text-secondary hover:border-accent/40 hover:text-accent'
          }`}
        >
          Да
        </button>
        <button
          type="button"
          aria-pressed={vote === 'down'}
          onClick={() => handleVote('down')}
          className={`${baseButton} ${
            vote === 'down'
              ? 'border-white/30 bg-white/10 text-text-primary'
              : 'border-white/10 bg-bg-element text-text-secondary hover:border-white/30 hover:text-text-primary'
          }`}
        >
          Нет
        </button>
      </div>
      {vote && (
        <span className="text-xs text-text-secondary/60" role="status">
          Спасибо, учли!
        </span>
      )}
    </div>
  );
}
