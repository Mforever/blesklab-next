// components/home/Services.tsx
'use client';

import Link from 'next/link';
import Image from 'next/image';
import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import { useSite } from '@/contexts/SiteContext';
import { getSiteMedia } from '@/lib/content/site-media';
import type { ServiceMediaKey } from '@/lib/content/schemas';

const services = [
  {
    id: 'polish',
    title: 'Полировка кузова',
    badge: 'Восстановление ЛКП',
    description: 'Удаляем царапины, голограммы и паутину. Возвращаем глубину цвета и зеркальный блеск.',
    image: '/images/before-after/polish-1/before.jpg',
    href: '/polish',
    features: [
      'Эксцентриковая машинка RUPES — безопасно для ЛКП',
      'Пасты Koch Chemie и Farecla — премиум-сегмент',
      'Сохраняем лак, а не стираем его',
    ],
  },
  {
    id: 'ceramic',
    title: 'Керамическое покрытие',
    badge: 'Защита на годы',
    description: 'Создаём прочный защитный слой. Гидрофобный эффект 115°, защита от УФ и реагентов.',
    image: '/images/services/ceramic.jpg',
    href: '/ceramic',
    features: [
      'Профессиональная нанокерамика Hendlex',
      'Срок службы до 5 лет с обслуживанием',
      'Гидрофобность 115° — грязь не прилипает',
    ],
  },
  {
    id: 'ppf',
    title: 'Бронирование плёнкой',
    badge: 'Защита от сколов',
    description: 'Полиуретановая плёнка премиум-сегмента. Самовосстановление, срок службы 7 лет.',
    image: '/images/services/ppf.jpg',
    href: '/ppf',
    features: [
      'Премиум-бренды: DeltaSkin, VHQ, Quantum, Spectroll',
      'Самовосстановление царапин при нагреве',
      'Не желтеет, не трескается — 7 лет',
    ],
  },
  {
    id: 'scratch_repair',
    title: 'Реставрация сколов и царапин',
    badge: 'Без перекраски',
    description: 'Убираем сколы и глубокие царапины без перекраски детали. Подбираем краску по коду и сохраняем заводской лак.',
    image: '/images/before-after/polish-1/before.jpg',
    href: '/scratch-repair',
    features: [
      'Подбор краски по коду автомобиля',
      'Без перекраски детали целиком',
      'Оценим повреждение по фото',
    ],
  },
  {
    id: 'pdr',
    title: 'PDR — удаление вмятин',
    badge: 'Без покраски',
    description: 'Убираем вмятины от града и парковки без покраски и шпатлёвки. Заводской лак остаётся целым.',
    image: '/images/gallery/2026/12/img-20261218-212936-6af1b82d.webp',
    href: '/pdr',
    features: [
      'Сохраняем заводское лакокрасочное покрытие',
      'Часто ремонт занимает от 30 минут',
      'Оценим стоимость по фото в заявке',
    ],
  },
];

export default function Services() {
  const site = useSite();
  const media = getSiteMedia(site.media);

  return (
    <section className="section-surface section-surface-reverse overflow-hidden bg-bg-secondary py-16 sm:py-20" id="services">
      <div className="container-custom">
        <Reveal className="mb-8 sm:mb-10">
          <SectionHeading
            eyebrow="Наши услуги"
            title="Что мы предлагаем"
            description="Полный спектр услуг по уходу за автомобилем — от восстановления до защиты"
          />
        </Reveal>

        <div className="mx-auto flex max-w-7xl flex-wrap justify-center gap-4 sm:gap-5">
          {services.map((service, index) => {
            const serviceMedia = media.services[service.id as ServiceMediaKey];
            const imageSrc = serviceMedia?.image?.src || service.image;
            const imageAlt = serviceMedia?.image?.alt || service.title;
            return (
            <Reveal
              key={service.id}
              delay={index * 0.05}
              className="w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.834rem)] xl:w-[calc(20%-1rem)]"
            >
              <div className="group card-base card-interactive flex h-full min-w-0 flex-col overflow-hidden">
                {/* Фото */}
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <Image
                    src={imageSrc}
                    alt={imageAlt}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 20vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-bg-element via-bg-element/25 to-transparent" />
                  <div className="absolute left-2.5 top-2.5 z-10">
                    <span className="inline-block rounded-full border border-accent/30 bg-bg-primary/75 px-2.5 py-0.5 text-[10px] font-medium text-accent backdrop-blur-sm">
                      {service.badge}
                    </span>
                  </div>
                </div>

                {/* Контент */}
                <div className="relative z-10 -mt-px flex flex-grow flex-col bg-bg-element p-4">
                  <h3 className="mb-1.5 text-base font-bold leading-snug transition-colors group-hover:text-accent sm:text-lg">
                    {service.title}
                  </h3>
                  <p className="mb-3 line-clamp-2 text-xs leading-relaxed text-text-secondary">
                    {service.description}
                  </p>

                  <ul className="mb-4 flex-grow space-y-1.5">
                    {service.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-1.5">
                        <Icon name="FaCheckCircle" className="mt-0.5 shrink-0 text-[10px] text-accent" />
                        <span className="text-[11px] leading-snug text-text-secondary">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href={service.href}
                    className="flex w-full items-center justify-center rounded-lg border border-accent/70 py-2 text-xs font-medium text-accent transition-all duration-300 hover:bg-accent hover:text-bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-element"
                  >
                    Подробнее
                  </Link>
                </div>
              </div>
            </Reveal>
            );
          })}
        </div>

        {site.prices.hydrophobic.items.length > 0 && (
          <Reveal delay={0.1} className="mx-auto mt-6 max-w-5xl">
            <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-accent/15 bg-accent/5 px-5 py-4 text-center sm:flex-row sm:text-left">
              <div className="flex items-center gap-3">
                <div className="icon-tile hidden h-10 w-10 shrink-0 sm:flex">
                  <Icon name="FaTint" className="text-base" />
                </div>
                <div>
                  <p className="font-semibold">{site.prices.hydrophobic.title}</p>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    {site.prices.hydrophobic.items
                      .map((item) => `${item.name} — ${item.price.toLocaleString('ru-RU')} ₽`)
                      .join(' · ')}
                  </p>
                </div>
              </div>
              <Link
                href="/ceramic#antirain"
                className="shrink-0 rounded-lg border border-accent/70 px-4 py-2 text-xs font-medium text-accent transition-all duration-300 hover:bg-accent hover:text-bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-secondary"
              >
                Подробнее
              </Link>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
