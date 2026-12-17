import { describe, expect, it } from 'vitest';
import { estimateReadTime, sanitizeArticleHtml, stripHtml } from '@/lib/content/sanitize';

describe('sanitizeArticleHtml', () => {
  it('удаляет скрипты и опасные атрибуты, добавляет rel ссылкам', () => {
    const html = sanitizeArticleHtml(
      '<p>Текст</p><script>alert(1)</script><a href="https://example.com" onclick="evil()">ссылка</a>'
    );
    expect(html).not.toContain('<script');
    expect(html).not.toContain('onclick');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain('Текст');
  });

  it('разрешает iframe только с VK Видео', () => {
    const html = sanitizeArticleHtml(
      '<iframe src="https://vkvideo.ru/video_ext.php?oid=-1&id=2&hash=abc"></iframe>' +
      '<iframe src="https://evil.example/video_ext.php?oid=-1&id=2"></iframe>'
    );
    expect(html).toContain('https://vkvideo.ru/video_ext.php?oid=-1&amp;id=2&amp;hash=abc');
    expect(html).toContain('class="vk-video"');
    expect(html).not.toContain('evil.example');
  });

  it('сохраняет разрешённое форматирование', () => {
    const html = sanitizeArticleHtml('<h2>Заголовок</h2><ul><li><strong>Пункт</strong></li></ul>');
    expect(html).toContain('<h2>Заголовок</h2>');
    expect(html).toContain('<strong>Пункт</strong>');
  });
});

describe('stripHtml и estimateReadTime', () => {
  it('извлекает текст без тегов', () => {
    expect(stripHtml('<p>Привет, <strong>мир</strong>!</p>')).toBe('Привет, мир!');
  });

  it('считает время чтения', () => {
    expect(estimateReadTime('')).toBe(1);
    const words = Array.from({ length: 200 }, () => 'слово').join(' ');
    expect(estimateReadTime(`<p>${words}</p>`)).toBe(2);
  });
});
