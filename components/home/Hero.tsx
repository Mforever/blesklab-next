// components/home/Hero.tsx
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { cubicBezier, motion, useReducedMotion, type Variants } from 'framer-motion';
import Icon from '@/components/ui/Icon';

const EASE_OUT = cubicBezier(0.22, 1, 0.36, 1);

const trustItems = [
  {
    icon: 'FaMedal',
    value: 'с 2012 года',
    label: 'опыт в детейлинге',
  },
  {
    icon: 'FaShieldAlt',
    value: 'Гарантия качества',
    label: 'отвечаем за результат работ',
  },
  {
    icon: 'FaMagic',
    value: 'Оценка по фото',
    label: 'подскажем стоимость до визита',
  },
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

function TrustCard({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-white/10 bg-bg-secondary/55 text-left shadow-2xl shadow-black/30 backdrop-blur-xl ${
        compact ? 'p-4' : 'p-6'
      }`}
    >
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-accent/10 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative">
        <div className="mb-4 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-accent sm:text-[11px]">
          <span className="h-px w-6 bg-accent/50" />
          Лаборатория блеска
        </div>
        {!compact && (
          <>
            <p className="mb-1 text-xl font-bold">Почему нам доверяют</p>
            <p className="mb-5 text-sm text-text-secondary">
              Спокойно доверьте автомобиль мастерам с опытом
            </p>
          </>
        )}
        <div className={compact ? 'space-y-3' : 'space-y-4'}>
          {trustItems.map((item) => (
            <div key={item.value} className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/15 bg-accent/10 text-accent">
                <Icon name={item.icon} className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-text-primary">{item.value}</p>
                <p className="text-xs leading-relaxed text-text-secondary">{item.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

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
        <div className="absolute inset-0 bg-gradient-to-r from-bg-primary/90 via-bg-primary/70 to-bg-primary/30" />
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
      <div className="container-custom relative z-10 py-20">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <motion.div
            className="text-center lg:text-left"
            variants={containerVariants}
            initial={reduceMotion ? false : 'hidden'}
            animate="show"
          >
            {/* Бейдж */}
            <motion.div variants={itemVariants}>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-4 py-1.5 backdrop-blur-sm">
                <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
                <span className="text-balance text-xs font-medium text-accent sm:text-sm">
                  Работаем ежедневно 10:00–20:00 · только по записи
                </span>
              </div>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="mb-6 text-balance text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl"
            >
              Снова <span className="text-accent">как новый</span> — детейлинг в Омске
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="mx-auto mb-8 max-w-lg text-balance text-base text-text-secondary sm:text-lg lg:mx-0"
            >
              Вернём блеск нового авто. Полировка, керамика, бронирование в Омске
            </motion.p>

            {/* Кнопки */}
            <motion.div
              variants={itemVariants}
              className="mb-8 flex flex-col justify-center gap-3 sm:flex-row sm:gap-4 lg:justify-start"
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

            {/* Карточка доверия на мобильных */}
            <motion.div variants={itemVariants} className="mb-2 lg:hidden">
              <TrustCard compact />
            </motion.div>
          </motion.div>

          {/* Карточка доверия на десктопе */}
          <motion.div
            className="hidden lg:block"
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35, ease: EASE_OUT }}
          >
            <TrustCard />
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
