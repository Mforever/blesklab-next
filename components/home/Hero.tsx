// components/home/Hero.tsx
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { cubicBezier, motion, useReducedMotion, type Variants } from 'framer-motion';
import Icon from '@/components/ui/Icon';
import { withVkPlaybackParams } from '@/components/ui/VkVideoPlayer';
import { useSite } from '@/contexts/SiteContext';
import { getSiteMedia } from '@/lib/content/site-media';

const EASE_OUT = cubicBezier(0.22, 1, 0.36, 1);

const trustItems = ['Работаем с 2016г', 'Гарантия, качество', 'Оценка по фото'];

const containerVariants: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.11,
      delayChildren: 0.08,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: EASE_OUT },
  },
};

const primaryButtonClass =
  'inline-flex items-center justify-center whitespace-nowrap rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-bg-primary shadow-lg shadow-accent/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-xl hover:shadow-accent/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary active:translate-y-0 sm:px-5 sm:py-3 sm:text-base';

const outlineButtonClass =
  'inline-flex items-center justify-center whitespace-nowrap rounded-xl border-2 border-accent/80 bg-bg-primary/25 px-5 py-2.5 text-sm font-semibold text-accent backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:text-bg-primary hover:shadow-lg hover:shadow-accent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary active:translate-y-0 sm:px-5 sm:py-3 sm:text-base';

export default function Hero() {
  const reduceMotion = useReducedMotion();
  const site = useSite();
  const heroMedia = getSiteMedia(site.media).hero;

  return (
    <section className="relative flex min-h-[90svh] items-center overflow-hidden">
      {/* Фоновое изображение с медленным zoom */}
      <motion.div
        className="absolute inset-0 z-0"
        initial={reduceMotion ? false : { scale: 1 }}
        animate={reduceMotion ? undefined : { scale: 1.05 }}
        transition={{ duration: 20, ease: 'easeOut' }}
      >
        {heroMedia.video ? (
          <iframe
            src={withVkPlaybackParams(heroMedia.video)}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            allow="autoplay; encrypted-media; picture-in-picture"
            frameBorder="0"
            title=""
            aria-hidden="true"
            tabIndex={-1}
          />
        ) : (
          <Image
            src={heroMedia.image.src}
            alt={heroMedia.image.alt}
            fill
            className="object-cover object-right brightness-[0.82] saturate-[0.8]"
            priority
            fetchPriority="high"
            sizes="100vw"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-bg-primary/92 via-bg-primary/72 to-bg-primary/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg-primary via-transparent to-transparent lg:hidden" />
        <div
          className="absolute inset-0 bg-[radial-gradient(55%_70%_at_75%_45%,rgba(145,203,125,0.08),transparent_70%)]"
          aria-hidden="true"
        />
      </motion.div>
      <div
        className="absolute inset-x-0 bottom-0 z-0 h-32 bg-gradient-to-t from-bg-primary to-transparent"
        aria-hidden="true"
      />

      {/* Контент */}
      <div className="container-custom relative z-10 py-20 lg:py-24">
        <div className="grid items-center lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <motion.div
          className="mx-auto w-full max-w-2xl"
          variants={containerVariants}
          initial={reduceMotion ? false : 'hidden'}
          animate="show"
        >
          {/* Матовое стекло в духе доски объявлений */}
          <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-white/[0.06] p-6 text-center shadow-[0_24px_80px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-2xl backdrop-saturate-150 sm:p-8 lg:p-8 xl:p-9">
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.14] via-white/[0.04] to-transparent"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_70%_at_15%_0%,rgba(145,203,125,0.12),transparent_65%)]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:radial-gradient(rgba(255,255,255,0.9)_1px,transparent_1px)] [background-size:18px_18px]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent"
              aria-hidden="true"
            />
            <span
              className="pointer-events-none absolute left-5 top-5 hidden h-3 w-3 rounded-full border border-white/30 bg-accent shadow-[0_2px_6px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.45)] sm:block"
              aria-hidden="true"
            />
            <span
              className="pointer-events-none absolute right-5 top-5 hidden h-3 w-3 rounded-full border border-white/30 bg-accent shadow-[0_2px_6px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.45)] sm:block"
              aria-hidden="true"
            />
            <div className="relative">
          {/* Бейдж */}
          <motion.div variants={itemVariants} className="mb-6">
            <div className="inline-flex max-w-full -rotate-1 items-center gap-2 rounded-lg border border-accent/25 bg-bg-primary/50 px-4 py-1.5 shadow-lg shadow-black/25 backdrop-blur-md">
              <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-accent" />
              <span className="text-balance text-xs font-medium leading-snug text-text-primary/90 sm:text-sm">
                Работаем ежедневно 10:00–20:00 ·{' '}
                <span className="font-semibold text-accent">только по записи</span>
              </span>
            </div>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="mb-6 text-balance text-3xl font-bold leading-[1.08] tracking-tight sm:text-4xl lg:text-4xl xl:text-5xl"
          >
            <span className="block">
              Снова <span className="whitespace-nowrap text-accent">как новый</span>
            </span>
            <span className="mt-2 block text-2xl font-semibold text-white/90 sm:text-3xl lg:text-3xl xl:text-4xl">
              детейлинг в Омске
            </span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="mx-auto mb-8 max-w-xl text-balance text-base leading-relaxed text-text-secondary sm:text-lg lg:text-xl"
          >
            Вернём блеск нового авто. Полировка, керамика, бронирование в Омске
          </motion.p>

          {/* Кнопки */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col justify-center gap-2.5 sm:flex-row sm:flex-nowrap sm:gap-2.5"
          >
            <Link href="/polish" className={primaryButtonClass}>
              Полировка
            </Link>
            <Link href="/ceramic" className={outlineButtonClass}>
              Керамика
            </Link>
            <Link href="/ppf" className={outlineButtonClass}>
              Бронирование
            </Link>
          </motion.div>

          {/* Короткие преимущества */}
          <motion.div
            variants={itemVariants}
            className="mt-8 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 border-t border-white/15 pt-6 text-xs text-text-secondary/90 sm:gap-x-4 sm:text-sm"
          >
            {trustItems.map((label, index) => (
              <span key={label} className="inline-flex items-center gap-3 sm:gap-4">
                {index > 0 && (
                  <span className="h-1 w-1 rounded-full bg-accent/60" aria-hidden="true" />
                )}
                <span className="whitespace-nowrap">{label}</span>
              </span>
            ))}
          </motion.div>
            </div>
          </div>
        </motion.div>
        </div>
      </div>

      {/* Мышь-скроллер */}
      <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1.5">
        <div className="flex h-[34px] w-[22px] items-start justify-center rounded-[12px] border-2 border-white/30 p-1 sm:h-[40px] sm:w-[26px] sm:rounded-[14px] sm:p-1.5">
          <div className="animate-mouse-scroll h-[8px] w-[3px] rounded-full bg-white/60 sm:h-[10px]" />
        </div>
        <Icon name="FaChevronDown" className="h-3 w-3 animate-bounce text-white/40" />
      </div>
    </section>
  );
}
