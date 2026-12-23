import { describe, expect, it } from 'vitest';
import { prepareArticleContent } from '@/lib/content/article-content';
import { sanitizeArticleHtml } from '@/lib/content/sanitize';

describe('prepareArticleContent', () => {
  it('оборачивает таблицы в прокручиваемый контейнер и сохраняет разметку', () => {
    const { html, toc } = prepareArticleContent(
      '<h2>Сравнение</h2><table><thead><tr><th colspan="2">Параметр</th></tr></thead><tbody><tr><td>Цена</td><td>от 10 000 ₽</td></tr></tbody></table>'
    );
    expect(html).toContain('<div class="table-wrap"><table>');
    expect(html).toContain('colspan="2"');
    expect(html).toContain('</table></div>');
    expect(toc).toEqual([{ id: 'sravnenie', text: 'Сравнение', level: 2 }]);
  });

  it('создаёт уникальные id для повторяющихся заголовков и собирает оглавление', () => {
    const { html, toc } = prepareArticleContent(
      '<h2>Уход зимой</h2><h2>Уход зимой</h2><h3>Мойка и сушка</h3>'
    );
    expect(html).toContain('id="uhod-zimoy"');
    expect(html).toContain('id="uhod-zimoy-2"');
    expect(html).toContain('id="moyka-i-sushka"');
    expect(toc.map((item) => item.id)).toEqual(['uhod-zimoy', 'uhod-zimoy-2', 'moyka-i-sushka']);
    expect(toc[2].level).toBe(3);
  });

  it('очищает опасный HTML и сохраняет врезку info-box', () => {
    const { html } = prepareArticleContent(
      '<div class="info-box"><strong>Важно</strong><script>alert(1)</script></div><p onclick="evil()">Текст</p>'
    );
    expect(html).toContain('<div class="info-box">');
    expect(html).toContain('<strong>Важно</strong>');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('onclick');
  });

  it('не ломается на пустом вводе', () => {
    expect(prepareArticleContent('')).toEqual({ html: '', toc: [] });
  });
});

describe('sanitizeArticleHtml: таблицы и врезки', () => {
  it('разрешает colspan/rowspan, colgroup и класс info-box', () => {
    const html = sanitizeArticleHtml(
      '<div class="info-box">Врезка</div><table><colgroup><col span="2"></colgroup><tbody><tr><td rowspan="2">Ячейка</td><td colspan="3">Ещё</td></tr></tbody></table>'
    );
    expect(html).toContain('class="info-box"');
    expect(html).toContain('<colgroup><col span="2" /></colgroup>');
    expect(html).toContain('rowspan="2"');
    expect(html).toContain('colspan="3"');
    expect(html).not.toContain('class="evil"');
  });
});
