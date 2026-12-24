import { describe, expect, it } from 'vitest';
import { DEFAULT_SITE_MEDIA, getSiteMedia } from '@/lib/content/site-media';

describe('site media settings', () => {
  it('возвращает дефолтные медиа, если раздел media не заполнен', () => {
    expect(getSiteMedia()).toEqual(DEFAULT_SITE_MEDIA);
    expect(getSiteMedia(null)).toEqual(DEFAULT_SITE_MEDIA);
  });

  it('мержит сохранённые медиа с дефолтами по остальным слотам', () => {
    const media = getSiteMedia({
      hero: { image: { src: '/images/custom-hero.jpg', alt: 'Hero' }, video: '' },
      services: {
        pdr: { image: { src: '/images/pdr.jpg', alt: 'PDR' }, video: 'https://vkvideo.ru/video_ext.php?oid=1&id=2' },
      },
    } as Parameters<typeof getSiteMedia>[0]);

    expect(media.hero.image.src).toBe('/images/custom-hero.jpg');
    expect(media.services.pdr.video).toContain('id=2');
    expect(media.services.polish.video).toBe(DEFAULT_SITE_MEDIA.services.polish.video);
    expect(media.ogImage).toBe(DEFAULT_SITE_MEDIA.ogImage);
  });
});
