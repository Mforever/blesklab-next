// Разбор и нормализация ссылок на VK Видео.
// Поддерживаются:
//  - https://vkvideo.ru/video_ext.php?oid=-123&id=456&hash=abc
//  - https://vk.com/video_ext.php?oid=-123&id=456&hash=abc
//  - https://vkvideo.ru/video-123_456
//  - https://vk.com/video-123_456
//  - https://vk.com/video?z=video-123_456

const VK_HOSTS = new Set(['vk.com', 'vkvideo.ru', 'm.vk.com', 'm.vkvideo.ru', 'www.vk.com', 'www.vkvideo.ru']);

export interface VkVideoInfo {
  embedUrl: string;
  oid: string;
  id: string;
  hash?: string;
}

export function parseVkVideoUrl(input: string): VkVideoInfo | null {
  const raw = input.trim();
  if (!raw) return null;

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
  if (!VK_HOSTS.has(url.hostname.toLowerCase())) return null;

  if (url.pathname.includes('video_ext.php')) {
    const oid = url.searchParams.get('oid');
    const id = url.searchParams.get('id');
    if (!oid || !id) return null;
    const hash = url.searchParams.get('hash') || undefined;
    const embed = new URL('https://vkvideo.ru/video_ext.php');
    embed.searchParams.set('oid', oid);
    embed.searchParams.set('id', id);
    if (hash) embed.searchParams.set('hash', hash);
    const hd = url.searchParams.get('hd');
    if (hd) embed.searchParams.set('hd', hd);
    return { embedUrl: embed.toString(), oid, id, hash };
  }

  // /video-123_456 или /video123_456
  const pathMatch = url.pathname.match(/\/video(-?\d+)_(\d+)/);
  if (pathMatch) {
    const oid = pathMatch[1];
    const id = pathMatch[2];
    return {
      embedUrl: `https://vkvideo.ru/video_ext.php?oid=${encodeURIComponent(oid)}&id=${encodeURIComponent(id)}&hd=4`,
      oid,
      id,
    };
  }

  const z = url.searchParams.get('z');
  if (z) {
    const zMatch = z.match(/video(-?\d+)_(\d+)/);
    if (zMatch) {
      const oid = zMatch[1];
      const id = zMatch[2];
      return {
        embedUrl: `https://vkvideo.ru/video_ext.php?oid=${encodeURIComponent(oid)}&id=${encodeURIComponent(id)}&hd=4`,
        oid,
        id,
      };
    }
  }

  return null;
}

export function normalizeVkVideoUrl(input: string): string {
  const parsed = parseVkVideoUrl(input);
  return parsed ? parsed.embedUrl : input.trim();
}

export function isAllowedVkEmbed(src: string): boolean {
  try {
    const url = new URL(src);
    return url.protocol === 'https:' && VK_HOSTS.has(url.hostname.toLowerCase()) && url.pathname.includes('video_ext.php');
  } catch {
    return false;
  }
}
