import crypto from 'node:crypto';
import path from 'node:path';
import sharp from 'sharp';

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']);
const ALLOWED_FOLDERS = new Set(['articles', 'gallery', 'reels', 'promotions', 'banners', 'uploads', 'before-after', 'site']);

// Пресеты автоматической обработки под формат конкретного медиа-слота.
export type UploadPreset = 'hero' | 'service' | 'og';

export interface ImagePresetOptions {
  width: number;
  height: number;
  quality: number;
}

export const IMAGE_PRESETS: Record<UploadPreset, ImagePresetOptions> = {
  // Hero-фон: широкий 16:9
  hero: { width: 1920, height: 1080, quality: 82 },
  // Обложка услуги на главной и на страницах услуг: 16:10
  service: { width: 1200, height: 750, quality: 82 },
  // Превью для соцсетей: 1200×630
  og: { width: 1200, height: 630, quality: 85 },
};

export function isUploadPreset(value: unknown): value is UploadPreset {
  return typeof value === 'string' && value in IMAGE_PRESETS;
}

const TRANSLIT: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y',
  к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f',
  х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};

export function transliterate(input: string): string {
  return input
    .toLowerCase()
    .split('')
    .map((ch) => TRANSLIT[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export interface ProcessedImage {
  buffer: Buffer;
  width: number;
  height: number;
  format: string;
}

export async function processImageUpload(
  input: Buffer,
  options: { maxWidth?: number; quality?: number; width?: number; height?: number } = {}
): Promise<ProcessedImage> {
  if (input.length === 0) throw new Error('Пустой файл');
  if (input.length > MAX_UPLOAD_BYTES) throw new Error('Файл больше 15 МБ');

  const maxWidth = options.maxWidth ?? 1920;
  const quality = options.quality ?? 82;

  const image = sharp(input, { failOn: 'error' }).rotate();
  const meta = await image.metadata();
  if (!meta.format || !ALLOWED_MIME.has(meta.format === 'jpeg' ? 'image/jpeg' : `image/${meta.format}`)) {
    throw new Error('Неподдерживаемый формат изображения. Разрешены JPG, PNG, WebP, AVIF, GIF');
  }

  // Если заданы ширина и высота (пресет слота) — кроп по центру точно под нужный формат.
  const resizeOptions =
    options.width && options.height
      ? { width: options.width, height: options.height, fit: 'cover' as const, position: 'centre' as const }
      : { width: maxWidth, withoutEnlargement: true };

  const { data, info } = await image
    .resize(resizeOptions)
    .webp({ quality })
    .toBuffer({ resolveWithObject: true });

  return { buffer: data, width: info.width, height: info.height, format: 'webp' };
}

export function buildUploadPath(folder: string, originalName: string): string {
  const safeFolder = ALLOWED_FOLDERS.has(folder) ? folder : 'uploads';
  const now = new Date();
  const year = String(now.getFullYear());
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const base = transliterate(originalName.replace(/\.[^.]+$/, '')) || 'image';
  const hash = crypto.randomBytes(4).toString('hex');
  const filename = `${base.slice(0, 48)}-${hash}.webp`;
  return path.posix.join('public', 'images', safeFolder, year, month, filename);
}
