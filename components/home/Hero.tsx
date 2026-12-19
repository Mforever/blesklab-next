// components/home/Hero.tsx
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { cubicBezier, motion, useReducedMotion, type Variants } from 'framer-motion';
import Icon from '@/components/ui/Icon';

const EASE_OUT = cubicBezier(0.22, 1, 0.36, 1);

const trustItems = [
  { icon: 'FaMedal', label: 'с 2012 года' },
  { icon: 'FaShieldAlt', label: 'гарантия качества' },
  { icon: 'FaMagic', label: 'оценка по фото' },
];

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
  'inline-flex items-center justify-center rounded-xl bg-accent px-6 py-3 text-base font-medium text-bg-primary shadow-lg shadow-accent/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-xl hover:shadow-accent/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary active:translate-y-0 sm:px-8 sm:py-4 sm:text-lg';

const outlineButtonClass =
  'inline-flex items-center justify-center rounded-xl border-2 border-accent px-6 py-3 text-base font-medium text-accent transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent hover:text-bg-primary hover:shadow-lg hover:shadow-accent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary active:translate-y-0 sm:px-8 sm:py-4 sm:text-lg';

export default function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative flex min-h-[90svh] items-center overflow-hidden">
      {/* Фоновое изображение с медленным zoom */}
      <motion.div
        className="absolute inset-0 z-0"
        initial={reduceMotion ? false : { scale: 1 }}
        animate={reduceMotion ? undefined : { scale: 1.05 }}
        transition={{ duration: 20, ease: 'easeOut' }}
      >
        <Image
          src="/images/hero-background.jpg"
          alt=""
          fill
          className="object-cover object-right"
          priority
          fetchPriority="high"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-bg-primary/95 via-bg-primary/80 to-bg-primary/15" />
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
        <motion.div
          className="max-w-3xl text-center lg:text-left"
          variants={containerVariants}
          initial={reduceMotion ? false : 'hidden'}
          animate="show"
        >
          {/* Бейдж */}
          <motion.div variants={itemVariants} className="mb-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-bg-primary/40 px-4 py-1.5 backdrop-blur-md">
              <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
              <span className="text-balance text-xs font-medium text-text-primary/90 sm:text-sm">
                Работаем ежедневно 10:00–20:00 · только по записи
              </span>
            </div>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="mb-6 text-balance text-4xl font-bold leading-[1.05] tracking-tight drop-shadow-[0_2px_20px_rgba(0,0,0,0.45)] sm:text-5xl lg:text-6xl"
          >
            <span className="block">
              Снова <span className="text-accent">как новый</span>
            </span>
            <span className="mt-2 block text-3xl font-semibold text-white/90 sm:text-4xl lg:text-5xl">
              детейлинг в Омске
            </span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="mx-auto mb-8 max-w-xl text-balance text-base leading-relaxed text-text-secondary/95 drop-shadow-[0_1px_12px_rgba(0,0,0,0.5)] sm:text-lg lg:mx-0 lg:text-xl"
          >
            Вернём блеск нового авто. Полировка, керамика, бронирование в Омске
          </motion.p>

          {/* Кнопки */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col justify-center gap-3 sm:flex-row sm:gap-4 lg:justify-start"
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
            className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 border-t border-white/10 pt-6 text-xs text-text-secondary/90 sm:text-sm lg:justify-start"
          >
            {trustItems.map((item) => (
              <span key={item.label} className="inline-flex items-center gap-2">
                <Icon name={item.icon} className="h-3.5 w-3.5 text-accent" />
                {item.label}
              </span>
            ))}
          </motion.div>
        </motion.div>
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
