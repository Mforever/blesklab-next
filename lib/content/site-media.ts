import type { ServiceMedia, ServiceMediaKey, SiteMedia } from './schemas';

// Значения по умолчанию — реальные медиа, которые уже используются на сайте.
// Нужны как fallback, если в site.json раздел media ещё не заполнен.
export const DEFAULT_SITE_MEDIA: SiteMedia = {
  ogImage: '/images/og-image.jpg',
  hero: {
    image: {
      src: '/images/hero-background.jpg',
      alt: '',
    },
    video: '',
  },
  services: {
    polish: {
      image: {
        src: '/images/before-after/polish-1/before.jpg',
        alt: 'Полировка кузова',
      },
      video: 'https://vkvideo.ru/video_ext.php?oid=-99576867&id=456239036&hash=02a25e6b45df8abe&hd=4',
    },
    ceramic: {
      image: {
        src: '/images/services/ceramic.jpg',
        alt: 'Керамическое покрытие',
      },
      video: 'https://vkvideo.ru/video_ext.php?oid=-99576867&id=456239037&hash=fcdd6247d4c3aa76&hd=4',
      extraImage: {
        src: '/images/gallery/RangeRover-ceramic/05.jpg',
        alt: 'Глубина блеска',
      },
    },
    ppf: {
      image: {
        src: '/images/services/ppf.jpg',
        alt: 'Бронирование плёнкой',
      },
      video: 'https://vkvideo.ru/video_ext.php?oid=-99576867&id=456239035&hash=e7efa9a2106eee07&hd=4',
      extraImage: {
        src: '/images/ppf/hydrophobic-effect.jpg',
        alt: 'Гидрофобный эффект',
      },
    },
    scratch_repair: {
      image: {
        src: '/images/before-after/polish-1/before.jpg',
        alt: 'Реставрация сколов и царапин',
      },
      video: 'https://vkvideo.ru/video_ext.php?oid=-99576867&id=456239036&hash=02a25e6b45df8abe&hd=4',
    },
    pdr: {
      image: {
        src: '/images/gallery/2026/12/img-20261218-212936-6af1b82d.webp',
        alt: 'PDR — удаление вмятин',
      },
      video: '',
    },
  },
};

export const SERVICE_MEDIA_KEYS: ServiceMediaKey[] = ['polish', 'ceramic', 'ppf', 'scratch_repair', 'pdr'];

function normalizeImage(
  value: { src: string; alt: string } | undefined,
  fallback: { src: string; alt: string }
): { src: string; alt: string } {
  if (!value || !value.src?.trim()) return fallback;
  return { src: value.src.trim(), alt: value.alt?.trim() || '' };
}

function normalizeService(value: Partial<ServiceMedia> | undefined, fallback: ServiceMedia): ServiceMedia {
  if (!value) return fallback;
  const result: ServiceMedia = {
    image: normalizeImage(value.image, fallback.image),
    video: value.video?.trim() ?? '',
  };
  if (value.extraImage?.src?.trim()) {
    result.extraImage = {
      src: value.extraImage.src.trim(),
      alt: value.extraImage.alt?.trim() || '',
    };
  } else if (value.extraImage === undefined && fallback.extraImage) {
    result.extraImage = fallback.extraImage;
  }
  return result;
}

// Возвращает полностью заполненные медиа сайта: сохранённые значения + дефолты для пустых полей.
export function getSiteMedia(media?: Partial<SiteMedia> | null): SiteMedia {
  if (!media) return DEFAULT_SITE_MEDIA;
  return {
    ogImage: media.ogImage?.trim() || DEFAULT_SITE_MEDIA.ogImage,
    hero: {
      image: normalizeImage(media.hero?.image, DEFAULT_SITE_MEDIA.hero.image),
      video: media.hero?.video?.trim() ?? '',
    },
    services: {
      polish: normalizeService(media.services?.polish, DEFAULT_SITE_MEDIA.services.polish),
      ceramic: normalizeService(media.services?.ceramic, DEFAULT_SITE_MEDIA.services.ceramic),
      ppf: normalizeService(media.services?.ppf, DEFAULT_SITE_MEDIA.services.ppf),
      scratch_repair: normalizeService(media.services?.scratch_repair, DEFAULT_SITE_MEDIA.services.scratch_repair),
      pdr: normalizeService(media.services?.pdr, DEFAULT_SITE_MEDIA.services.pdr),
    },
  };
}
