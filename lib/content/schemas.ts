import { z } from 'zod';

export const SLUG_REGEX = /^[a-z0-9-]+$/i;

export const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(SLUG_REGEX, 'Только латиница, цифры и дефис');

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Дата в формате YYYY-MM-DD');

export const imageRefSchema = z.object({
  src: z.string().trim().min(1, 'Укажите изображение'),
  alt: z.string().trim().max(300).default(''),
});

// Медиа-слоты услуг и общие медиа сайта (редактируются в Настройках сайта → Медиа)
export const serviceMediaSchema = z.object({
  image: imageRefSchema,
  video: z.string().trim().max(700).default(''),
  extraImage: imageRefSchema.optional(),
});

export const siteMediaSchema = z.object({
  ogImage: z.string().trim().default('/images/og-image.jpg'),
  hero: z.object({
    image: imageRefSchema,
    video: z.string().trim().max(700).default(''),
  }),
  services: z.object({
    polish: serviceMediaSchema,
    ceramic: serviceMediaSchema,
    ppf: serviceMediaSchema,
    scratch_repair: serviceMediaSchema,
    pdr: serviceMediaSchema,
  }),
});

export const statusSchema = z.enum(['draft', 'published']);
export const publicationStatusSchema = z.enum(['draft', 'published', 'archived']);

export const serviceEnum = z.enum(['polish', 'ceramic', 'ppf_partial', 'ppf_full', 'scratch_repair', 'pdr']);
export const promoServiceEnum = z.enum(['polish', 'ceramic', 'ppf', 'scratch_repair', 'pdr', 'all']);
export const articleCategoryEnum = z.enum(['ceramic', 'polish', 'ppf', 'headlights', 'hydrophobic', 'general']);

export const articleFaqItemSchema = z.object({
  question: z.string().trim().min(1, 'Укажите вопрос').max(300),
  answer: z.string().trim().min(1, 'Укажите ответ').max(3000),
});

export type ArticleFaqItem = z.infer<typeof articleFaqItemSchema>;

// -------------------- Статьи --------------------
export const articleSchema = z.object({
  id: z.string().trim().min(1),
  slug: slugSchema,
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(1000),
  seoTitle: z.string().trim().max(200).optional().default(''),
  seoDescription: z.string().trim().max(500).optional().default(''),
  date: isoDate,
  category: articleCategoryEnum,
  author: z.string().trim().min(1).max(100).default('Дмитрий Руденко'),
  cover: imageRefSchema,
  video: z.string().trim().max(500).optional().default(''),
  body: z.string().max(500_000).default(''),
  // «Коротко о главном» — тезисы в начале статьи
  summary: z.array(z.string().trim().min(1).max(300)).max(8).optional().default([]),
  // Вопросы и ответы: блок в конце статьи + разметка FAQPage для SEO
  faq: z.array(articleFaqItemSchema).max(12).optional().default([]),
  tags: z.array(z.string().trim().max(50)).max(20).default([]),
  readTime: z.number().int().min(1).max(180).default(5),
  status: statusSchema.default('published'),
  order: z.number().int().min(0).default(0),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export type ArticleRecord = z.infer<typeof articleSchema>;

// -------------------- Галерея --------------------
export const photoSchema = z.object({
  src: z.string().trim().min(1, 'Укажите фото'),
  alt: z.string().trim().max(300).default(''),
  caption: z.string().trim().max(500).default(''),
});

export const beforeAfterItemSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1).max(150),
  before: z.string().trim().min(1),
  after: z.string().trim().min(1),
  service: z.enum(['polish', 'scratch_repair', 'ceramic', 'ppf', 'pdr']).default('polish'),
  status: statusSchema.default('published'),
  order: z.number().int().default(0),
});

export type BeforeAfterItem = z.infer<typeof beforeAfterItemSchema>;

export const projectSchema = z.object({
  id: z.string().trim().min(1),
  slug: slugSchema,
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(3000),
  cover: imageRefSchema,
  photos: z.array(photoSchema).min(1, 'Добавьте хотя бы одно фото'),
  video: z.string().trim().max(500).optional().default(''),
  beforeAfter: z
    .array(z.object({ title: z.string().trim().max(150).default(''), before: z.string().trim().min(1), after: z.string().trim().min(1) }))
    .max(20)
    .optional()
    .default([]),
  services: z.array(serviceEnum).min(1, 'Выберите хотя бы одну услугу'),
  date: isoDate,
  status: statusSchema.default('published'),
  order: z.number().int().default(0),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export type ProjectRecord = z.infer<typeof projectSchema>;

// -------------------- Короткие видео --------------------
export const reelSchema = z.object({
  id: z.string().trim().min(1),
  slug: slugSchema,
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(1000).default(''),
  videoUrl: z.string().trim().min(1, 'Укажите ссылку на VK Видео').max(700),
  thumbnail: imageRefSchema.optional(),
  duration: z.number().int().min(1).max(600).default(30),
  views: z.number().int().min(0).default(0),
  likes: z.number().int().min(0).default(0),
  service: z.string().trim().max(100).default(''),
  date: isoDate.optional(),
  status: statusSchema.default('published'),
  order: z.number().int().default(0),
});

export type ReelRecord = z.infer<typeof reelSchema>;

// -------------------- Отзывы --------------------
export const reviewStatusSchema = z.enum(['pending', 'approved', 'rejected']);
export const reviewSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1).max(100),
  carModel: z.string().trim().max(120).default('Не указана'),
  service: z.string().trim().max(200).default(''),
  rating: z.number().int().min(1).max(5),
  text: z.string().trim().min(1).max(5000),
  date: isoDate,
  verified: z.boolean().default(false),
  status: reviewStatusSchema.default('pending'),
  source: z.enum(['site', 'manual']).default('site'),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
  moderatedAt: z.string().optional(),
  moderatedBy: z.string().optional(),
});

export type ReviewRecord = z.infer<typeof reviewSchema>;

// -------------------- Акции --------------------
export const discountTypeEnum = z.enum(['percent', 'fixed', 'gift', 'bundle', 'none']);
export const promotionSchema = z.object({
  id: z.string().trim().min(1),
  slug: slugSchema,
  title: z.string().trim().min(1).max(200),
  shortText: z.string().trim().min(1).max(500),
  description: z.string().trim().max(10_000).default(''),
  badge: z.string().trim().max(80).optional().default(''),
  image: imageRefSchema.optional(),
  discountType: discountTypeEnum.default('none'),
  discountValue: z.number().min(0).max(1_000_000).optional().default(0),
  promoCode: z.string().trim().max(50).optional().default(''),
  services: z.array(promoServiceEnum).min(1).default(['all']),
  startsAt: isoDate.optional().or(z.literal('')),
  endsAt: isoDate.optional().or(z.literal('')),
  showInTopBar: z.boolean().default(false),
  showOnHome: z.boolean().default(true),
  ctaLabel: z.string().trim().max(80).default('Подробнее об акции'),
  priority: z.number().int().default(0),
  status: publicationStatusSchema.default('draft'),
  seoTitle: z.string().trim().max(200).optional().default(''),
  seoDescription: z.string().trim().max(500).optional().default(''),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export type PromotionRecord = z.infer<typeof promotionSchema>;

// -------------------- Настройки сайта и цены --------------------
export const socialSchema = z.object({
  name: z.string().trim().min(1),
  icon: z.string().trim().min(1),
  url: z.string().trim().url(),
});

export const polishPriceSchema = z.object({
  title: z.string().trim().min(1),
  classes: z.array(
    z.object({
      id: z.string().trim().min(1),
      name: z.string().trim().min(1),
      examples: z.string().trim().default(''),
      price: z.number().int().min(0),
    })
  ),
  additional: z.array(
    z.object({
      name: z.string().trim().min(1),
      price: z.number().int().min(0),
      description: z.string().trim().default(''),
    })
  ),
  elements: z.array(
    z.object({
      name: z.string().trim().min(1),
      description: z.string().trim().default(''),
      price: z.number().int().min(0),
    })
  ),
});

export const ceramicPriceSchema = z.object({
  title: z.string().trim().min(1),
  classes: z.array(
    z.object({
      id: z.string().trim().min(1),
      name: z.string().trim().min(1),
      examples: z.string().trim().default(''),
      base: z.number().int().min(0),
      premium: z.number().int().min(0),
    })
  ),
  types: z.array(
    z.object({
      id: z.string().trim().min(1),
      name: z.string().trim().min(1),
      description: z.string().trim().default(''),
    })
  ),
  discountNote: z.string().trim().default(''),
});

export const ppfPriceSchema = z.object({
  title: z.string().trim().min(1),
  note: z.string().trim().default(''),
  discounts: z.array(
    z.object({
      zones: z.number().int().min(1),
      percent: z.number().int().min(0).max(100),
      label: z.string().trim().default(''),
    })
  ),
  zones: z.array(
    z.object({
      id: z.string().trim().min(1),
      name: z.string().trim().min(1),
      price: z.number().int().min(0),
      category: z.string().trim().min(1),
    })
  ),
  packages: z.array(
    z.object({
      id: z.string().trim().min(1),
      name: z.string().trim().min(1),
      description: z.string().trim().default(''),
      zones: z.array(z.string().trim().min(1)),
      price: z.number().int().min(0),
      discount: z.number().int().min(0).max(100).default(0),
      popular: z.boolean().optional(),
      bonus: z.string().trim().optional(),
    })
  ),
  categories: z.record(z.string(), z.string()).default({}),
});

export const servicePriceSchema = z.object({
  title: z.string().trim().min(1),
  note: z.string().trim().default(''),
  items: z.array(
    z.object({
      id: z.string().trim().min(1),
      name: z.string().trim().min(1),
      description: z.string().trim().default(''),
      priceFrom: z.number().int().min(0),
    })
  ),
});

export const pdrPriceSchema = servicePriceSchema;
export const scratchRepairPriceSchema = servicePriceSchema;

export const hydrophobicPriceSchema = z.object({
  title: z.string().trim().min(1),
  note: z.string().trim().default(''),
  items: z.array(
    z.object({
      id: z.string().trim().min(1),
      name: z.string().trim().min(1),
      description: z.string().trim().default(''),
      price: z.number().int().min(0),
    })
  ),
});

export type HydrophobicPrice = z.infer<typeof hydrophobicPriceSchema>;

export const siteSettingsSchema = z.object({
  name: z.string().trim().min(1),
  legalName: z.string().trim().min(1),
  inn: z.string().trim().min(1),
  url: z.string().trim().url(),
  email: z.string().trim().email(),
  phoneDisplay: z.string().trim().min(1),
  phoneRaw: z.string().trim().min(1),
  addressFull: z.string().trim().min(1),
  addressStreet: z.string().trim().min(1),
  addressCity: z.string().trim().min(1),
  hours: z.string().trim().min(1),
  hoursShort: z.string().trim().min(1),
  telegram: z.string().trim().url(),
  telegramHandle: z.string().trim().min(1),
  instagram: z.string().trim().url(),
  instagramHandle: z.string().trim().min(1),
  vkVideo: z.string().trim().url(),
  coords: z.object({ lat: z.number(), lng: z.number() }),
  yandexMapOrgId: z.string().trim().default(''),
  yandexReviewsUrl: z.string().trim().url().optional().or(z.literal('')),
  twogisUrl: z.string().trim().url().optional().or(z.literal('')),
  socials: z.array(socialSchema),
  prices: z.object({
    polish: polishPriceSchema,
    ceramic: ceramicPriceSchema,
    hydrophobic: hydrophobicPriceSchema,
    ppf: ppfPriceSchema,
    pdr: pdrPriceSchema,
    scratch_repair: scratchRepairPriceSchema,
  }),
  media: siteMediaSchema.optional(),
});

export type SiteSettings = z.infer<typeof siteSettingsSchema>;
export type SiteMedia = z.infer<typeof siteMediaSchema>;
export type ServiceMedia = z.infer<typeof serviceMediaSchema>;
export type ServiceMediaKey = 'polish' | 'ceramic' | 'ppf' | 'scratch_repair' | 'pdr';
export type PolishPrice = z.infer<typeof polishPriceSchema>;
export type CeramicPrice = z.infer<typeof ceramicPriceSchema>;
export type PpfPrice = z.infer<typeof ppfPriceSchema>;
export type ServicePrice = z.infer<typeof servicePriceSchema>;
export type PdrPrice = ServicePrice;
export type ScratchRepairPrice = ServicePrice;

// -------------------- Вспомогательные типы --------------------
export type CollectionName =
  | 'articles'
  | 'projects'
  | 'reels'
  | 'reviews'
  | 'promotions'
  | 'beforeAfter';

export const COLLECTION_FILE: Record<CollectionName, string> = {
  articles: 'articles.json',
  projects: 'projects.json',
  reels: 'reels.json',
  reviews: 'reviews.json',
  promotions: 'promotions.json',
  beforeAfter: 'beforeAfter.json',
};

export const COLLECTION_SCHEMA: Record<CollectionName, z.ZodTypeAny> = {
  articles: articleSchema,
  projects: projectSchema,
  reels: reelSchema,
  reviews: reviewSchema,
  promotions: promotionSchema,
  beforeAfter: beforeAfterItemSchema,
};

export function isPromotionActive(promo: PromotionRecord, now = new Date()): boolean {
  if (promo.status !== 'published') return false;
  const today = now.toISOString().slice(0, 10);
  if (promo.startsAt && promo.startsAt > today) return false;
  if (promo.endsAt && promo.endsAt < today) return false;
  return true;
}

export function makeId(prefix = ''): string {
  const random = Math.random().toString(36).slice(2, 8);
  const stamp = Date.now().toString(36);
  return `${prefix}${stamp}${random}`;
}

export function slugify(input: string): string {
  const map: Record<string, string> = {
    а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y',
    к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f',
    х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
  };
  return input
    .toLowerCase()
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}
