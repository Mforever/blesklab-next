import sanitizeHtml from 'sanitize-html';

const VK_IFRAMES = ['vkvideo.ru', 'vk.com', 'www.vkvideo.ru', 'www.vk.com', 'm.vk.com', 'm.vkvideo.ru'];

export function sanitizeArticleHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'p', 'br', 'hr', 'div', 'span', 'strong', 'b', 'em', 'i', 'u', 's', 'mark', 'code', 'pre', 'blockquote',
      'ul', 'ol', 'li', 'a', 'img', 'figure', 'figcaption', 'iframe',
      'table', 'thead', 'tbody', 'tr', 'th', 'td',
      'colgroup', 'col', 'caption',
    ],
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel', 'class'],
      img: ['src', 'alt', 'title', 'width', 'height', 'loading', 'class'],
      iframe: ['src', 'title', 'allow', 'allowfullscreen', 'frameborder', 'loading', 'class'],
      th: ['colspan', 'rowspan', 'scope'],
      td: ['colspan', 'rowspan'],
      col: ['span', 'width'],
      colgroup: ['span'],
      '*': ['class'],
    },
    allowedClasses: {
      '*': ['vk-video', 'info-box', 'article-image'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: {
      img: ['http', 'https'],
    },
    allowProtocolRelative: false,
    allowedIframeHostnames: VK_IFRAMES,
    allowedIframeDomains: VK_IFRAMES,
    allowIframeRelativeUrls: false,
    transformTags: {
      a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer' }),
      iframe: (tagName, attribs): { tagName: string; attribs: Record<string, string>; text?: string } => {
        const src = attribs.src || '';
        let ok = false;
        try {
          const url = new URL(src);
          ok = url.protocol === 'https:' && VK_IFRAMES.includes(url.hostname.toLowerCase());
        } catch {
          ok = false;
        }
        if (!ok) return { tagName: 'span', attribs: {}, text: '' };
        return {
          tagName: 'iframe',
          attribs: {
            src,
            title: attribs.title || 'Видео VK',
            allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture; screen-wake-lock;',
            allowfullscreen: 'true',
            frameborder: '0',
            loading: 'lazy',
            class: 'vk-video',
          },
        };
      },
    },
  });
}

export function stripHtml(html: string): string {
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} })
    .replace(/\s+/g, ' ')
    .trim();
}

export function estimateReadTime(html: string): number {
  const text = stripHtml(html);
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.min(180, Math.ceil(words / 180)));
}
