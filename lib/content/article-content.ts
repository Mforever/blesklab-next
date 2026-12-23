import { sanitizeArticleHtml } from './sanitize';
import { slugify } from './schemas';

export interface ArticleTocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

function decodeEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
}

function uniqueHeadingId(base: string, used: Map<string, number>): string {
  const short = (base || 'section').slice(0, 60);
  const count = used.get(short) ?? 0;
  used.set(short, count + 1);
  return count === 0 ? short : `${short}-${count + 1}`;
}

/**
 * Готовит HTML статьи к выводу:
 * - санитайзер очищает контент;
 * - таблицы оборачиваются в прокручиваемый контейнер (не ломают мобильную вёрстку);
 * - H2/H3 получают стабильные id, а из них собирается оглавление.
 */
export function prepareArticleContent(rawHtml: string): { html: string; toc: ArticleTocItem[] } {
  let html = sanitizeArticleHtml(rawHtml || '');

  html = html.replace(
    /<table(?:\s[^>]*)?>[\s\S]*?<\/table>/gi,
    (table) => `<div class="table-wrap">${table}</div>`
  );

  const toc: ArticleTocItem[] = [];
  const used = new Map<string, number>();

  html = html.replace(
    /<(h2|h3)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi,
    (_match, rawTag: string, inner: string) => {
      const tag = rawTag.toLowerCase();
      const level: 2 | 3 = tag === 'h2' ? 2 : 3;
      const plain = decodeEntities(inner.replace(/<[^>]+>/g, ' '))
        .replace(/\s+/g, ' ')
        .trim();
      if (!plain) return `<${tag}>${inner}</${tag}>`;
      const id = uniqueHeadingId(slugify(plain), used);
      toc.push({ id, text: plain, level });
      return `<${tag} id="${id}">${inner}</${tag}>`;
    }
  );

  return { html, toc };
}
