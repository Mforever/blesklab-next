import fs from 'node:fs';
import path from 'node:path';
import {
  articleSchema,
  beforeAfterItemSchema,
  COLLECTION_FILE,
  COLLECTION_SCHEMA,
  isPromotionActive,
  projectSchema,
  promotionSchema,
  reelSchema,
  reviewSchema,
  siteSettingsSchema,
  type ArticleRecord,
  type BeforeAfterItem,
  type CollectionName,
  type ProjectRecord,
  type PromotionRecord,
  type ReelRecord,
  type ReviewRecord,
  type SiteSettings,
} from './schemas';
import { readJsonFileSync, saveContentFile } from './storage';

function readCollection<T>(name: CollectionName): T[] {
  const raw = readJsonFileSync<unknown[]>(COLLECTION_FILE[name], []);
  return Array.isArray(raw) ? (raw as T[]) : [];
}

function sortByOrder<T extends { order?: number; date?: string; createdAt?: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const orderDiff = (a.order ?? 0) - (b.order ?? 0);
    if (orderDiff !== 0) return orderDiff;
    const da = a.date || a.createdAt || '';
    const db = b.date || b.createdAt || '';
    return db.localeCompare(da);
  });
}

// -------------------- Чтение --------------------

export function getSiteSettings(): SiteSettings {
  const raw = readJsonFileSync<unknown>('site.json', null);
  const parsed = siteSettingsSchema.safeParse(raw);
  if (!parsed.success) {
    console.error('[content] site.json не прошёл валидацию:', parsed.error.issues.slice(0, 5));
    throw new Error('Некорректные настройки сайта data/content/site.json');
  }
  return parsed.data;
}

export function getAllArticles(includeDrafts = false): ArticleRecord[] {
  const items = readCollection<ArticleRecord>('articles').filter(
    (item) => includeDrafts || item.status === 'published'
  );
  return sortByOrder(items);
}

export function getArticleBySlug(slug: string, includeDrafts = false): ArticleRecord | null {
  if (!/^[a-z0-9-]+$/i.test(slug)) return null;
  const found = readCollection<ArticleRecord>('articles').find(
    (item) => item.slug === slug && (includeDrafts || item.status === 'published')
  );
  return found || null;
}

export function getAllProjects(includeDrafts = false): ProjectRecord[] {
  const items = readCollection<ProjectRecord>('projects').filter(
    (item) => includeDrafts || item.status === 'published'
  );
  return sortByOrder(items).sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

export function getProjectBySlug(slug: string, includeDrafts = false): ProjectRecord | null {
  if (!/^[a-z0-9-]+$/i.test(slug)) return null;
  const found = readCollection<ProjectRecord>('projects').find(
    (item) => item.slug === slug && (includeDrafts || item.status === 'published')
  );
  return found || null;
}

export function getAllReels(includeDrafts = false): ReelRecord[] {
  const items = readCollection<ReelRecord>('reels').filter(
    (item) => includeDrafts || item.status === 'published'
  );
  return sortByOrder(items);
}

export function getAllBeforeAfter(includeDrafts = false): BeforeAfterItem[] {
  const items = readCollection<BeforeAfterItem>('beforeAfter').filter(
    (item) => includeDrafts || item.status === 'published'
  );
  return sortByOrder(items);
}

export function getBeforeAfterByService(
  service: BeforeAfterItem['service'],
  includeDrafts = false
): BeforeAfterItem[] {
  return getAllBeforeAfter(includeDrafts).filter((item) => item.service === service);
}

export function getAllReviews(includeAll = false): ReviewRecord[] {
  const items = readCollection<ReviewRecord>('reviews');
  const filtered = includeAll ? items : items.filter((item) => item.status === 'approved');
  return [...filtered].sort((a, b) => b.date.localeCompare(a.date));
}

export function getApprovedReviews(): ReviewRecord[] {
  return getAllReviews(false);
}

export function getAllPromotions(includeAll = false): PromotionRecord[] {
  const items = readCollection<PromotionRecord>('promotions');
  const filtered = includeAll
    ? items
    : items.filter((item) => isPromotionActive(item as PromotionRecord));
  return [...filtered].sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
}

export function getActivePromotions(): PromotionRecord[] {
  return getAllPromotions(false).map((item) => promotionSchema.parse(item));
}

export function getPromotionBySlug(slug: string): PromotionRecord | null {
  if (!/^[a-z0-9-]+$/i.test(slug)) return null;
  const found = getActivePromotions().find((item) => item.slug === slug);
  return found || null;
}

// -------------------- Запись (админка / публичные заявки) --------------------

export async function saveCollectionItem<T extends { id: string }>(
  collection: CollectionName,
  rawItem: unknown,
  message: string
): Promise<T> {
  const schema = COLLECTION_SCHEMA[collection];
  const item = schema.parse(rawItem) as T;
  const items = readCollection<T>(collection);
  const index = items.findIndex((existing) => existing.id === item.id);
  if (index >= 0) {
    items[index] = { ...items[index], ...item };
  } else {
    items.push(item);
  }
  await saveContentFile(COLLECTION_FILE[collection], items, message);
  return item;
}

export async function deleteCollectionItem(
  collection: CollectionName,
  id: string,
  message: string
): Promise<boolean> {
  const items = readCollection<{ id: string }>(collection);
  const next = items.filter((item) => item.id !== id);
  if (next.length === items.length) return false;
  await saveContentFile(COLLECTION_FILE[collection], next, message);
  return true;
}

export async function saveSiteSettings(raw: unknown, message: string): Promise<SiteSettings> {
  const settings = siteSettingsSchema.parse(raw);
  await saveContentFile('site.json', settings, message);
  return settings;
}

export async function createPendingReview(input: {
  name: string;
  carModel?: string;
  service?: string;
  rating: number;
  text: string;
}): Promise<ReviewRecord> {
  const now = new Date();
  const record = reviewSchema.parse({
    id: `r-${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: input.name,
    carModel: input.carModel || 'Не указана',
    service: input.service || '',
    rating: input.rating,
    text: input.text,
    date: now.toISOString().slice(0, 10),
    verified: false,
    status: 'pending',
    source: 'site',
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  });
  const items = readCollection<ReviewRecord>('reviews');
  items.push(record);
  await saveContentFile(
    COLLECTION_FILE.reviews,
    items,
    `content(reviews): новый отзыв от ${record.name}`
  );
  return record;
}

// -------------------- Валидация при чтении (для админки) --------------------

export function validateCollectionItem(collection: CollectionName, raw: unknown): unknown {
  return COLLECTION_SCHEMA[collection].parse(raw);
}

export function getCollectionForAdmin(collection: CollectionName): unknown[] {
  const items = readCollection<Record<string, unknown>>(collection);
  return collection === 'reviews'
    ? [...items].sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
    : sortByOrder(items as { order?: number; date?: string }[]);
}

export const PARSERS = {
  articles: articleSchema,
  projects: projectSchema,
  reels: reelSchema,
  reviews: reviewSchema,
  promotions: promotionSchema,
  beforeAfter: beforeAfterItemSchema,
};

// Проверка существования файлов (используется в health-check админки)
export function contentFilesHealth(): { ok: boolean; missing: string[] } {
  const dir = path.join(process.cwd(), 'data', 'content');
  const missing = Object.values(COLLECTION_FILE).filter(
    (file) => !fs.existsSync(path.join(dir, file))
  );
  if (!fs.existsSync(path.join(dir, 'site.json'))) missing.push('site.json');
  return { ok: missing.length === 0, missing };
}
