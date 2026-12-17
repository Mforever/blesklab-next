import { describe, expect, it } from 'vitest';
import { articleSchema, makeId, promotionSchema, slugify } from '@/lib/content/schemas';

describe('slugify', () => {
  it('транслитерирует русский текст', () => {
    expect(slugify('Полировка кузова зимой')).toBe('polirovka-kuzova-zimoy');
    expect(slugify('BMW X5 — керамика!')).toBe('bmw-x5-keramika');
    expect(slugify('  ---  ')).toBe('');
  });
});

describe('makeId', () => {
  it('создаёт уникальные id с префиксом', () => {
    const a = makeId('a');
    const b = makeId('a');
    expect(a.startsWith('a')).toBe(true);
    expect(a).not.toBe(b);
  });
});

describe('articleSchema', () => {
  const base = {
    id: 'a1',
    slug: 'test-article',
    title: 'Тестовая статья',
    description: 'Описание',
    date: '2026-06-15',
    category: 'general',
    cover: { src: '/images/test.jpg', alt: 'Тест' },
  };

  it('подставляет значения по умолчанию', () => {
    const parsed = articleSchema.parse(base);
    expect(parsed.status).toBe('published');
    expect(parsed.author).toBe('Дмитрий Руденко');
    expect(parsed.tags).toEqual([]);
    expect(parsed.readTime).toBe(5);
  });

  it('отклоняет неверный slug и дату', () => {
    expect(articleSchema.safeParse({ ...base, slug: 'неверный slug' }).success).toBe(false);
    expect(articleSchema.safeParse({ ...base, date: '15.06.2026' }).success).toBe(false);
  });
});

describe('promotionSchema', () => {
  it('заполняет значения по умолчанию', () => {
    const parsed = promotionSchema.parse({
      id: 'p1',
      slug: 'promo-1',
      title: 'Акция',
      shortText: 'Коротко',
    });
    expect(parsed.status).toBe('draft');
    expect(parsed.services).toEqual(['all']);
    expect(parsed.showOnHome).toBe(true);
    expect(parsed.showInTopBar).toBe(false);
  });
});
