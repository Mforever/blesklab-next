'use client';

import { useEffect } from 'react';
import {
  getVisitorId,
  localDateKey,
  readLocalStorage,
  sendArticleEvent,
  writeLocalStorage,
} from '@/lib/articles-client';

const READ_DELAY_MS = 10_000;

/**
 * Считает «реальный» просмотр: читатель провёл на странице не меньше 10 секунд
 * или пролистал не меньше 40% статьи. Дополнительно фиксирует дочитывание до конца.
 * Повторные просмотры в тот же день с этого браузера не учитываются.
 */
export default function ArticleTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const visitorId = getVisitorId();
    const day = localDateKey();
    const viewKey = `article_view_${slug}_${day}`;
    const finishKey = `article_finish_${slug}_${day}`;

    let viewSent = false;
    let finishSent = false;

    const sendView = () => {
      if (viewSent || readLocalStorage(viewKey)) {
        viewSent = true;
        return;
      }
      viewSent = true;
      writeLocalStorage(viewKey, '1');
      sendArticleEvent({ slug, event: 'view', visitorId });
    };

    const sendFinish = () => {
      if (finishSent || readLocalStorage(finishKey)) {
        finishSent = true;
        return;
      }
      sendView();
      finishSent = true;
      writeLocalStorage(finishKey, '1');
      sendArticleEvent({ slug, event: 'finish', visitorId });
    };

    const checkScroll = () => {
      const content = document.querySelector<HTMLElement>('[data-article-content]');
      if (!content) return;
      const rect = content.getBoundingClientRect();
      if (rect.height <= 0) return;
      const topAbs = rect.top + window.scrollY;
      const bottomAbs = topAbs + rect.height;
      const scrolledPast = window.scrollY - topAbs;

      if (scrolledPast >= rect.height * 0.4) {
        sendView();
      }
      if (window.scrollY + window.innerHeight >= bottomAbs - 80) {
        sendView();
        sendFinish();
      }
    };

    const timer = window.setTimeout(sendView, READ_DELAY_MS);
    window.addEventListener('scroll', checkScroll, { passive: true });
    checkScroll();

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', checkScroll);
    };
  }, [slug]);

  return null;
}
