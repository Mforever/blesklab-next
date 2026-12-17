import { describe, expect, it } from 'vitest';
import { isAllowedVkEmbed, normalizeVkVideoUrl, parseVkVideoUrl } from '@/lib/content/vk';

describe('parseVkVideoUrl', () => {
  it('разбирает обычную ссылку на ролик', () => {
    const parsed = parseVkVideoUrl('https://vkvideo.ru/video-99576867_456239036');
    expect(parsed).not.toBeNull();
    expect(parsed?.oid).toBe('-99576867');
    expect(parsed?.id).toBe('456239036');
    expect(parsed?.embedUrl).toContain('https://vkvideo.ru/video_ext.php');
    expect(parsed?.embedUrl).toContain('oid=-99576867');
    expect(parsed?.embedUrl).toContain('id=456239036');
  });

  it('нормализует embed-ссылку и сохраняет hash и hd', () => {
    const parsed = parseVkVideoUrl(
      'https://vk.com/video_ext.php?oid=-99576867&id=456239036&hash=abc123&hd=4'
    );
    expect(parsed?.embedUrl).toContain('https://vkvideo.ru/video_ext.php');
    expect(parsed?.embedUrl).toContain('hash=abc123');
    expect(parsed?.embedUrl).toContain('hd=4');
  });

  it('разбирает ссылку с параметром z', () => {
    const parsed = parseVkVideoUrl('https://vk.com/video?z=video-123_456');
    expect(parsed?.oid).toBe('-123');
    expect(parsed?.id).toBe('456');
  });

  it('отклоняет чужие домены и некорректные ссылки', () => {
    expect(parseVkVideoUrl('https://youtube.com/watch?v=abc')).toBeNull();
    expect(parseVkVideoUrl('https://vkvideo.ru/')).toBeNull();
    expect(parseVkVideoUrl('not a url')).toBeNull();
    expect(parseVkVideoUrl('')).toBeNull();
  });

  it('normalizeVkVideoUrl возвращает embed-ссылку или исходную строку', () => {
    expect(normalizeVkVideoUrl('https://vkvideo.ru/video-1_2')).toContain('video_ext.php');
    expect(normalizeVkVideoUrl('custom')).toBe('custom');
  });

  it('isAllowedVkEmbed проверяет домен и video_ext.php', () => {
    expect(isAllowedVkEmbed('https://vkvideo.ru/video_ext.php?oid=-1&id=2')).toBe(true);
    expect(isAllowedVkEmbed('https://evil.com/video_ext.php?oid=-1&id=2')).toBe(false);
    expect(isAllowedVkEmbed('http://vkvideo.ru/video_ext.php?oid=-1&id=2')).toBe(false);
  });
});
