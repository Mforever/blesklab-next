// Миграция существующего контента в единый формат data/content/*.json
// Запуск: node scripts/migrate-content.mjs
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';

const root = process.cwd();
const dataDir = path.join(root, 'data');
const outDir = path.join(dataDir, 'content');
fs.mkdirSync(outDir, { recursive: true });

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
}

function writeJson(name, value) {
  fs.writeFileSync(path.join(outDir, name), JSON.stringify(value, null, 2) + '\n', 'utf8');
}

// 1. Статьи
const articlesDir = path.join(dataDir, 'articles');
const articleSlugs = fs
  .readdirSync(articlesDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);
const articles = articleSlugs.map((slug, index) => {
  const raw = fs.readFileSync(path.join(articlesDir, slug, 'index.mdx'), 'utf8');
  const { data, content } = matter(raw);
  const html = String(marked.parse(content));
  return {
    id: slug,
    slug,
    title: data.title,
    description: data.description,
    seoTitle: '',
    seoDescription: '',
    date: data.date,
    category: data.category || 'general',
    author: data.author || 'Дмитрий Руденко',
    cover: { src: data.image || '/images/og-image.jpg', alt: data.title },
    video: data.video || '',
    body: html,
    tags: [],
    readTime: Number(data.readTime) || 5,
    status: 'published',
    order: index,
    createdAt: `${data.date}T00:00:00.000Z`,
    updatedAt: `${data.date}T00:00:00.000Z`,
  };
});
articles.sort((a, b) => new Date(b.date) - new Date(a.date));
articles.forEach((a, i) => (a.order = i));
writeJson('articles.json', articles);

// 2. Галерея
const projectsRaw = readJson('data/gallery/projects.json');
const projects = projectsRaw.map((p, index) => ({
  id: p.slug,
  slug: p.slug,
  title: p.title,
  description: p.description,
  cover: { src: p.cover, alt: p.title },
  photos: (p.photos || []).map((photo) => ({
    src: photo.src,
    alt: photo.alt || '',
    caption: photo.caption || '',
  })),
  video: p.video || '',
  beforeAfter: [],
  services: p.services || [],
  date: p.date,
  status: 'published',
  order: index,
  createdAt: `${p.date}T00:00:00.000Z`,
  updatedAt: `${p.date}T00:00:00.000Z`,
}));
writeJson('projects.json', projects);

// 3. Видео
const reelsRaw = readJson('data/reels.json');
const reels = reelsRaw.map((r, index) => ({
  id: String(r.id),
  slug: String(r.id),
  title: r.title,
  description: r.description || '',
  videoUrl: r.videoUrl,
  duration: Number(r.duration) || 30,
  views: Number(r.views) || 0,
  likes: Number(r.likes) || 0,
  service: r.service || '',
  date: '2026-05-01',
  status: 'published',
  order: index,
}));
writeJson('reels.json', reels);

// 4. Отзывы
const reviewsRaw = readJson('data/reviews/approved.json');
const reviews = reviewsRaw.map((r) => ({
  id: String(r.id),
  name: r.name,
  carModel: r.carModel || 'Не указана',
  service: r.service || '',
  rating: Number(r.rating) || 5,
  text: r.text,
  date: r.date,
  verified: Boolean(r.verified),
  status: 'approved',
  source: 'manual',
  createdAt: `${r.date}T00:00:00.000Z`,
  updatedAt: `${r.date}T00:00:00.000Z`,
  moderatedAt: `${r.date}T00:00:00.000Z`,
  moderatedBy: 'migration',
}));
writeJson('reviews.json', reviews);

// 5. Блок «До/После»
const beforeAfter = [
  {
    id: 'polish-1',
    title: 'BMW X5',
    before: '/images/before-after/polish-1/before.jpg',
    after: '/images/before-after/polish-1/after.jpg',
    service: 'polish',
    status: 'published',
    order: 0,
  },
  {
    id: 'polish-2',
    title: 'Mercedes E-Class',
    before: '/images/before-after/polish-2/before.jpg',
    after: '/images/before-after/polish-2/after.jpg',
    service: 'polish',
    status: 'published',
    order: 1,
  },
  {
    id: 'polish-3',
    title: 'Audi Q7',
    before: '/images/before-after/polish-3/before.jpg',
    after: '/images/before-after/polish-3/after.jpg',
    service: 'polish',
    status: 'published',
    order: 2,
  },
  {
    id: 'scratch-1',
    title: 'Скол на капоте',
    before: '/images/before-after/scratch-1/before.jpg',
    after: '/images/before-after/scratch-1/after.jpg',
    service: 'scratch_repair',
    status: 'published',
    order: 3,
  },
  {
    id: 'scratch-2',
    title: 'Царапина на двери',
    before: '/images/before-after/scratch-2/before.jpg',
    after: '/images/before-after/scratch-2/after.jpg',
    service: 'scratch_repair',
    status: 'published',
    order: 4,
  },
  {
    id: 'scratch-3',
    title: 'Потёртости на бампере',
    before: '/images/before-after/scratch-3/before.jpg',
    after: '/images/before-after/scratch-3/after.jpg',
    service: 'scratch_repair',
    status: 'published',
    order: 5,
  },
];
writeJson('beforeAfter.json', beforeAfter);

// 6. Акции — пустой список, наполняется из админки
writeJson('promotions.json', []);

// 7. Настройки сайта и цены
const polish = readJson('data/prices/polish.json');
const ceramic = readJson('data/prices/ceramic.json');
const ppf = readJson('data/prices/ppf.json');
const zones = readJson('data/ppf-zones.json');
const packages = readJson('data/ppf-packages.json');

const site = {
  name: 'Лаборатория блеска',
  legalName: 'ИП Руденко Дмитрий Сергеевич',
  inn: '550608187157',
  url: 'https://blesklab.ru',
  email: 'mforever040@gmail.com',
  phoneDisplay: '+7 (962) 055-58-58',
  phoneRaw: '+79620555858',
  addressFull: 'Омск, ул. Индустриальная, 5Б',
  addressStreet: 'ул. Индустриальная, 5Б',
  addressCity: 'Омск',
  hours: 'Ежедневно 10:00 – 20:00',
  hoursShort: 'Ежедневно 10:00–20:00',
  telegram: 'https://t.me/rudenko_ds',
  telegramHandle: '@rudenko_ds',
  instagram: 'https://www.instagram.com/labofgloss',
  instagramHandle: '@labofgloss',
  vkVideo: 'https://vkvideo.ru/@labofgloss',
  coords: { lat: 54.9624, lng: 73.4361 },
  yandexMapOrgId: '224582731097',
  yandexReviewsUrl: 'https://yandex.ru/maps/org/laboratoriya_bleska/224582731097/reviews/',
  twogisUrl: 'https://2gis.ru/omsk/firm/70000001028325432/tab/reviews',
  socials: [
    { name: 'Telegram', icon: 'FaTelegram', url: 'https://t.me/rudenko_ds' },
    { name: 'Instagram', icon: 'FaInstagram', url: 'https://www.instagram.com/labofgloss' },
    { name: 'VK Видео', icon: 'FaVk', url: 'https://vkvideo.ru/@labofgloss' },
  ],
  prices: {
    polish,
    ceramic,
    ppf: {
      ...ppf,
      zones,
      packages,
      categories: {
        front: 'Передняя часть',
        roof: 'Крыша',
        sides: 'Боковые элементы',
        rear: 'Задняя часть',
        full: 'Полное бронирование',
      },
    },
  },
};
writeJson('site.json', site);

console.log('Готово: data/content/*.json');
console.log({
  articles: articles.length,
  projects: projects.length,
  reels: reels.length,
  reviews: reviews.length,
  beforeAfter: beforeAfter.length,
});
