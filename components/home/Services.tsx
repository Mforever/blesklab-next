// components/home/Services.tsx
import Link from 'next/link';
import Image from 'next/image';
import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';

const services = [
  {
    id: 'polish',
    title: 'Полировка кузова',
    badge: 'Восстановление ЛКП',
    description: 'Удаляем царапины, голограммы и паутину. Возвращаем глубину цвета и зеркальный блеск.',
    image: '/images/services/polish.jpg',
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
    image: '/images/before-after/scratch-1/after.jpg',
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
    image: '/images/services/polish.jpg',
    href: '/pdr',
    features: [
      'Сохраняем заводское лакокрасочное покрытие',
      'Часто ремонт занимает от 30 минут',
      'Оценим стоимость по фото в заявке',
    ],
  },
];

export default function Services() {
  return (
    <section className="section-surface section-surface-reverse overflow-hidden bg-bg-secondary py-16 sm:py-20" id="services">
      <div className="container-custom">
        <Reveal className="mb-8 sm:mb-12 lg:mb-14">
          <div className="text-center">
            <span className="mb-3 inline-block text-xs font-medium uppercase tracking-[0.15em] text-accent sm:mb-4 sm:text-sm sm:tracking-[0.2em]">
              Наши услуги
            </span>
            <h2 className="mb-3 text-2xl font-bold sm:mb-4 sm:text-3xl lg:text-4xl">Что мы предлагаем</h2>
            <p className="mx-auto max-w-2xl px-4 text-sm text-text-secondary sm:text-base">
              Полный спектр услуг по уходу за автомобилем — от восстановления до защиты
            </p>
          </div>
        </Reveal>

        <div className="mx-auto mt-7 grid max-w-6xl grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <Reveal key={service.id} delay={index * 0.06} className="h-full">
              <div className="group relative flex h-full min-w-0 flex-col rounded-2xl border border-white/10 bg-bg-element transition-all duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-[0_18px_45px_rgba(0,0,0,0.35),0_0_30px_rgba(145,203,125,0.12)]">
                {/* Бейдж */}
                <div className="absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-1/2">
                  <span className="whitespace-nowrap rounded-full border border-accent bg-bg-primary px-5 py-2 text-[11px] font-medium text-accent sm:text-xs">
                    {service.badge}
                  </span>
                </div>

                {/* Фото */}
                <div className="relative w-full overflow-hidden rounded-t-2xl" style={{ aspectRatio: '4/3' }}>
                  <Image
                    src={service.image}
                    alt={service.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-bg-element via-bg-element/30 to-transparent" />
                </div>

                {/* Контент */}
                <div className="flex flex-grow flex-col px-5 py-5 sm:px-6 sm:py-6">
                  <h3 className="mb-2 text-lg font-bold leading-relaxed transition-colors group-hover:text-accent sm:mb-3 sm:text-xl lg:text-2xl">
                    {service.title}
                  </h3>
                  <p className="mb-4 line-clamp-3 text-xs leading-relaxed text-text-secondary sm:mb-5 sm:text-sm">
                    {service.description}
                  </p>

                  <ul className="mb-5 flex-grow space-y-2 sm:mb-6 sm:space-y-3">
                    {service.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 sm:gap-2.5">
                        <Icon name="FaCheckCircle" className="mt-0.5 shrink-0 text-[10px] text-accent sm:text-xs" />
                        <span className="text-[11px] leading-relaxed text-text-secondary sm:text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="border-t border-white/5 pt-4">
                    <Link
                      href={service.href}
                      className="flex w-full items-center justify-center rounded-xl border border-accent py-2.5 text-xs font-medium text-accent transition-all duration-300 hover:bg-accent hover:text-bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-element sm:py-3 sm:text-sm"
                    >
                      Подробнее
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}