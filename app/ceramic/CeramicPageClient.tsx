// app/ceramic/CeramicPageClient.tsx
'use client';

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import { useModalContext } from '@/contexts/ModalContext';
import { useSite } from '@/contexts/SiteContext';
import { usePromotions } from '@/contexts/PromotionsContext';
import PromoBanner from '@/components/promo/PromoBanner';
import VkVideoPlayer from '@/components/ui/VkVideoPlayer';
import BeforeAfterSlider from '@/components/ui/BeforeAfterSlider';
import AntiRainBlock from '@/components/services/AntiRainBlock';
import { getSiteMedia } from '@/lib/content/site-media';
import type { BeforeAfterItem } from '@/lib/content/schemas';

const benefits = [
  {
    icon: 'FaTint',
    title: 'Гидрофобный эффект',
    description: 'Вода скатывается шариками, автомобиль дольше остаётся чистым',
  },
  {
    icon: 'FaShieldAlt',
    title: 'Защита от царапин',
    description: 'Твёрдость покрытия 9H защищает от мелких механических воздействий',
  },
  {
    icon: 'FaSun',
    title: 'Защита от УФ',
    description: 'Предотвращает выгорание краски и старение лакокрасочного покрытия',
  },
  {
    icon: 'FaFlask',
    title: 'Химическая стойкость',
    description: 'Устойчивость к реагентам, битуму и птичьему помёту',
  },
];

const materials = [
  {
    id: 'fc8',
    name: 'Hendlex FC8',
    subtitle: 'Профессиональная нанокерамика для базового покрытия',
    description:
      'Профессиональная нанокерамика, которая создаёт «базу» — твёрдую, гидрофобную матрицу с максимальным блеском.',
  },
  {
    id: 'fc15',
    name: 'Hendlex FC15',
    subtitle: 'Обслуживающий состав для ежегодного обновления покрытия',
    description:
      'Специализированный обслуживающий состав, совместимый с защитными плёнками (PPF). Наносится поверх базы. Во время ежегодного обслуживания восстанавливает грязеотталкивающие свойства, «омолаживая» покрытие и продлевая срок службы до 5 лет.',
  },
];

const steps = [
  { number: '01', title: 'Подготовка', description: 'Мойка, обезжиривание, оклейка пластика и хрома' },
  { number: '02', title: 'Полировка', description: 'Удаление дефектов ЛКП для идеальной основы' },
  { number: '03', title: 'Обезжиривание', description: 'Специальным препаратом для лучшей адгезии' },
  { number: '04', title: 'Нанесение керамики', description: '2–3 слоя с промежуточной сушкой' },
  { number: '05', title: 'Кристаллизация', description: 'Покрытие сохнет 10–12 часов, после чего автомобиль готов к выдаче' },
];

export default function CeramicPageClient({ beforeAfterItems }: { beforeAfterItems: BeforeAfterItem[] }) {
  const router = useRouter();
  const { openModal } = useModalContext();
  const site = useSite();
  const { promotions } = usePromotions();
  const ceramicPrices = site.prices.ceramic;
  const ceramicMedia = getSiteMedia(site.media).services.ceramic;
  const videoItems = [
    ...(ceramicMedia.video
      ? [{ title: 'Гидрофобный эффект', url: ceramicMedia.video, type: 'video' as const }]
      : []),
    ...(ceramicMedia.extraImage?.src
      ? [
          {
            title: ceramicMedia.extraImage.alt || 'Глубина блеска',
            url: ceramicMedia.extraImage.src,
            type: 'image' as const,
          },
        ]
      : []),
  ];
  const promos = promotions.filter((p) => p.services.includes('all') || p.services.includes('ceramic'));

  const handleBooking = (type?: 'base' | 'premium') => {
    openModal({
      serviceType: 'ceramic',
      serviceName:
        type === 'base'
          ? 'Керамика базовое покрытие'
          : type === 'premium'
            ? 'Керамика с обслуживанием'
            : 'Керамическое покрытие',
      source: 'ceramic_page',
    });
  };

  const handleGiftBooking = () => {
    openModal({
      serviceType: 'ceramic',
      serviceName: 'Керамическое покрытие + бронирование ручек в подарок',
      source: 'ceramic_page',
    });
  };

  return (
    <div className="page-shell">
      {/* Hero */}
      <section className="section-surface relative overflow-hidden py-8 sm:py-12">
        <div className="container-custom">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
            <div>
              <span className="mb-4 inline-block text-xs font-medium uppercase tracking-[0.15em] text-accent sm:text-sm sm:tracking-[0.2em]">
                Услуга
              </span>
              <h1 className="mb-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl xl:text-6xl">
                Керамическое покрытие в Омске
              </h1>
              <p className="mb-8 max-w-xl text-base leading-relaxed text-text-secondary sm:text-lg">
                Защита кузова от ультрафиолета, реагентов и мелких царапин. Гидрофобный эффект и глубокий блеск на годы.
              </p>
              <div className="flex flex-wrap gap-3 sm:gap-4">
                <Button size="large" onClick={() => handleBooking()}>Рассчитать стоимость</Button>
                <Button variant="outline" size="large" onClick={() => router.push('/gallery')}>Смотреть работы</Button>
              </div>
            </div>
            {ceramicMedia.video && (
              <VkVideoPlayer
                src={ceramicMedia.video}
                className="card-base overflow-hidden"
                loading="eager"
                title="Керамическое покрытие"
              />
            )}
          </div>
        </div>
      </section>

      {promos.length > 0 && (
        <section className="py-4 sm:py-6">
          <PromoBanner promotions={promos} />
        </section>
      )}

      {/* Преимущества */}
      <section className="section-surface bg-bg-secondary py-16 sm:py-20">
        <div className="container-custom">
          <Reveal className="mb-10 sm:mb-12">
            <SectionHeading eyebrow="Преимущества" title="Что даёт керамика" />
          </Reveal>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {benefits.map((benefit, index) => (
              <Reveal key={benefit.title} delay={index * 0.07} className="h-full">
                <div className="group card-base card-interactive h-full p-5 text-center sm:p-6">
                  <div className="icon-tile mx-auto mb-4">
                    <Icon name={benefit.icon} className="text-lg" />
                  </div>
                  <h3 className="mb-2 font-semibold transition-colors group-hover:text-accent">{benefit.title}</h3>
                  <p className="text-sm leading-relaxed text-text-secondary">{benefit.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Видео */}
      {videoItems.length > 0 && (
      <section className="py-16 sm:py-20">
        <div className="container-custom">
          <Reveal className="mb-10 sm:mb-12">
            <SectionHeading
              eyebrow="Видео"
              title="Керамика в действии"
              description="Посмотрите, как работает гидрофобный эффект и насколько глубоким становится блеск"
            />
          </Reveal>
          <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
            {videoItems.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.08}>
                <div className="card-base relative overflow-hidden">
                  {item.type === 'video' ? (
                    <VkVideoPlayer
                      src={item.url}
                      title={item.title}
                    />
                  ) : (
                    <div className="relative aspect-video overflow-hidden bg-black">
                      <Image
                        src={item.url}
                        alt={item.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 448px"
                      />
                    </div>
                  )}
                  <div className="pointer-events-none absolute bottom-4 left-4 z-20 rounded-lg bg-black/50 px-3 py-1.5 backdrop-blur-sm">
                    <span className="text-xs text-white">{item.title}</span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* До/После */}
      {beforeAfterItems.length > 0 && (
        <section className="py-16 sm:py-20">
          <div className="container-custom">
            <Reveal className="mb-8 sm:mb-10">
              <SectionHeading
                eyebrow="Результат"
                title="До / После"
                description="Передвигайте ползунок, чтобы увидеть разницу"
              />
            </Reveal>
            <BeforeAfterSlider items={beforeAfterItems} />
          </div>
        </section>
      )}

      {/* Материалы */}
      <section className="section-surface bg-bg-secondary py-16 sm:py-20">
        <div className="container-custom">
          <Reveal className="mb-10 sm:mb-12">
            <SectionHeading
              eyebrow="Материалы"
              title="Что мы используем"
              description="Профессиональные составы Hendlex для надёжной защиты"
            />
          </Reveal>
          <div className="mx-auto mb-10 grid max-w-4xl gap-4 md:grid-cols-2 md:gap-6">
            {materials.map((mat, index) => (
              <Reveal key={mat.id} delay={index * 0.08} className="h-full">
                <div className="card-base h-full p-6">
                  <h3 className="mb-1 text-xl font-bold text-accent">{mat.name}</h3>
                  <p className="mb-3 text-xs text-text-secondary">{mat.subtitle}</p>
                  <p className="text-sm leading-relaxed text-text-secondary">{mat.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="mx-auto max-w-2xl">
            <h3 className="mb-1 text-center text-lg font-bold">Технические данные</h3>
            <p className="mb-6 text-center text-xs text-text-secondary/60">Характеристики составов</p>
            <div className="card-base overflow-x-auto">
              <table className="w-full min-w-[420px] border-collapse">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="px-4 py-3 text-left text-sm text-text-primary">Параметр</th>
                    <th className="px-4 py-3 text-center text-sm text-accent">Hendlex FC8</th>
                    <th className="px-4 py-3 text-center text-sm text-accent">Hendlex FC15</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-white/5">
                    <td className="px-4 py-3 text-sm text-text-secondary">Срок службы (макс.)</td>
                    <td className="px-4 py-3 text-center text-sm text-text-secondary">до 2 лет</td>
                    <td className="px-4 py-3 text-center text-sm text-text-secondary">до 50 моек</td>
                  </tr>
                  <tr className="border-b border-white/5">
                    <td className="px-4 py-3 text-sm text-text-secondary">Химическая стойкость (pH)</td>
                    <td className="px-4 py-3 text-center text-sm text-text-secondary">3–11</td>
                    <td className="px-4 py-3 text-center text-sm text-text-secondary">3–11</td>
                  </tr>
                  <tr className="border-b border-white/5">
                    <td className="px-4 py-3 text-sm text-text-secondary">Рекомендуемое кол-во слоёв</td>
                    <td className="px-4 py-3 text-center text-sm text-text-secondary">2 слоя</td>
                    <td className="px-4 py-3 text-center text-sm text-text-secondary">1 слой</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-sm text-text-secondary">Подходит для плёнки PPF</td>
                    <td className="px-4 py-3 text-center text-sm text-text-secondary">нет</td>
                    <td className="px-4 py-3 text-center text-sm text-text-secondary">да</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Процесс */}
      <section className="py-16 sm:py-20">
        <div className="container-custom">
          <Reveal className="mb-10 sm:mb-12">
            <SectionHeading eyebrow="Процесс" title="Как мы работаем" />
          </Reveal>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {steps.map((step, index) => (
              <Reveal key={step.number} delay={index * 0.06} className="h-full">
                <div className="card-base h-full p-5 text-center">
                  <div className="mb-2 text-3xl font-bold text-accent/30">{step.number}</div>
                  <h3 className="mb-2 text-sm font-semibold">{step.title}</h3>
                  <p className="text-xs leading-relaxed text-text-secondary">{step.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Полировка + Керамика */}
      <section className="section-surface bg-bg-secondary py-16 sm:py-20">
        <div className="container-custom max-w-4xl">
          <Reveal className="mb-8">
            <SectionHeading
              title="Полировка + Керамика — выгода очевидна"
              description="Полировка возвращает блеск, но без защиты он уходит за 3–6 месяцев. Добавьте керамику — и результат останется на годы. Посчитали за вас:"
            />
          </Reveal>
          <div className="mb-8 grid gap-4 md:grid-cols-2 md:gap-6">
            <Reveal>
              <div className="card-base flex h-full flex-col p-6">
                <p className="mb-3 text-xs uppercase tracking-wider text-text-secondary">Вариант А</p>
                <h3 className="mb-3 text-lg font-bold">Только полировка</h3>
                <p className="mb-4 flex-grow text-sm leading-relaxed text-text-secondary">
                  Блеск держится 3–6 месяцев. Затем снова паутина, голограммы, потеря глубины цвета. Нужно повторять раз в полгода.
                </p>
                <div className="border-t border-white/10 pt-3">
                  <p className="mb-1 text-xs text-text-secondary/60">Затраты за 3 года</p>
                  <p className="text-lg font-semibold text-text-secondary">≈ 60 000 – 120 000 ₽</p>
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="flex h-full flex-col rounded-2xl border border-accent/30 bg-accent/10 p-6">
                <p className="mb-3 text-xs uppercase tracking-wider text-accent">Рекомендуем</p>
                <h3 className="mb-3 text-lg font-bold">Полировка + Керамика</h3>
                <p className="mb-4 flex-grow text-sm leading-relaxed text-text-secondary">
                  Блеск и защита на 2–5 лет. Гидрофобный эффект, защита от УФ и реагентов. Экономия на повторных полировках.
                </p>
                <div className="border-t border-accent/20 pt-3">
                  <p className="mb-1 text-xs text-text-secondary/60">Затраты за 3 года</p>
                  <p className="text-lg font-bold text-accent">
                    ≈ {(ceramicPrices.classes[0]?.base ?? 0).toLocaleString('ru-RU')} –{' '}
                    {(ceramicPrices.classes[ceramicPrices.classes.length - 1]?.premium ?? 0).toLocaleString('ru-RU')} ₽
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
          <Reveal className="text-center">
            <Button
              size="large"
              onClick={() => openModal({ serviceType: 'ceramic', serviceName: 'Полировку + Керамику', source: 'ceramic_page' })}
            >
              Хочу полировку + керамику
            </Button>
          </Reveal>
        </div>
      </section>

      {/* Два варианта */}
      <section className="py-16 sm:py-20">
        <div className="container-custom">
          <Reveal className="mb-10 sm:mb-12">
            <SectionHeading eyebrow="Выберите защиту" title="Два варианта покрытия" />
          </Reveal>
          <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-2 lg:gap-8">
            <Reveal className="h-full">
              <div className="card-base card-interactive flex h-full flex-col p-6 sm:p-8">
                <div className="mb-4 flex items-start justify-between gap-4">
                  <h3 className="text-2xl font-bold">Базовое покрытие</h3>
                  <span className="shrink-0 rounded-full bg-accent/20 px-3 py-1 text-xs text-accent">Hendlex FC8</span>
                </div>
                <p className="mb-4 text-sm text-text-secondary">Однократное нанесение профессиональной нанокерамики</p>
                <div className="mb-6 text-3xl font-bold text-accent">
                  от {ceramicPrices.classes[0].base.toLocaleString('ru-RU')} ₽
                </div>
                <ul className="mb-6 flex-grow space-y-3">
                  {['Срок службы: до 2 лет', 'Гидрофобность: 115°', 'Защита от УФ и реагентов', 'Насыщение цвета и глубокий блеск'].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm">
                      <Icon name="FaCheckCircle" className="shrink-0 text-xs text-accent" />{item}
                    </li>
                  ))}
                </ul>
                <Button fullWidth onClick={() => handleBooking('base')}>
                  Записаться
                </Button>
              </div>
            </Reveal>
            <Reveal delay={0.08} className="h-full">
              <div className="flex h-full flex-col rounded-2xl border border-accent/30 bg-gradient-to-br from-bg-element to-accent/5 p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(0,0,0,0.3),0_0_24px_rgba(145,203,125,0.1)] sm:p-8">
                <div className="mb-4 flex items-start justify-between gap-4">
                  <h3 className="text-2xl font-bold">Премиум-защита</h3>
                  <span className="shrink-0 rounded-full bg-accent/20 px-3 py-1 text-xs text-accent">FC8 + FC15</span>
                </div>
                <p className="mb-4 text-sm text-text-secondary">Базовое покрытие + ежегодное обслуживание</p>
                <div className="mb-6 text-3xl font-bold text-accent">
                  от {ceramicPrices.classes[0].premium.toLocaleString('ru-RU')} ₽
                </div>
                <ul className="mb-6 flex-grow space-y-3">
                  {['Срок службы: до 5 лет', 'Ежегодное обслуживание включено', 'Обновление гидрофобности каждый год', 'Дефектовка и диагностика покрытия'].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm">
                      <Icon name="FaCheckCircle" className="shrink-0 text-xs text-accent" />{item}
                    </li>
                  ))}
                </ul>
                <Button fullWidth onClick={() => handleBooking('premium')}>
                  Записаться
                </Button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Подарок */}
      <section className="section-surface bg-bg-secondary py-16 sm:py-20">
        <div className="container-custom max-w-4xl">
          <Reveal>
            <div className="rounded-2xl border border-accent/15 bg-accent/5 p-6 text-center md:p-8">
              <div className="icon-tile mx-auto mb-4 h-12 w-12">
                <Icon name="FaGift" className="text-xl" />
              </div>
              <h3 className="mx-auto mb-3 max-w-2xl text-xl font-bold md:text-2xl">
                Закажите керамическое покрытие и получите бронирование мест под ручками в подарок
              </h3>
              <p className="mb-6 text-sm text-text-secondary">Экономия до 3 000 ₽</p>
              <Button size="large" onClick={handleGiftBooking} className="inline-flex">
                Записаться
                <Icon name="FaArrowRight" className="text-sm" />
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Таблица цен */}
      <section className="py-16 sm:py-20">
        <div className="container-custom">
          <Reveal className="mb-10 sm:mb-12">
            <SectionHeading eyebrow="Цены" title="Стоимость керамики" />
          </Reveal>
          <div className="mx-auto grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
            {ceramicPrices.classes.map((item, index) => (
              <Reveal key={item.id} delay={index * 0.06} className="h-full">
                <div className="card-base h-full p-5 text-center">
                  <h3 className="mb-1 text-sm font-semibold">{item.name}</h3>
                  <p className="mb-4 text-xs text-text-secondary/60">{item.examples}</p>
                  <div className="space-y-2">
                    <div>
                      <p className="mb-0.5 text-xs text-text-secondary/60">Базовое</p>
                      <p className="text-lg font-bold text-accent">{item.base.toLocaleString('ru-RU')} ₽</p>
                    </div>
                    <div className="border-t border-white/5 pt-2">
                      <p className="mb-0.5 text-xs text-text-secondary/60">Премиум</p>
                      <p className="text-lg font-bold text-accent">{item.premium.toLocaleString('ru-RU')} ₽</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-6 space-y-1 text-center text-xs text-text-secondary/60">
            <p>* Ежегодное обслуживание для премиум-защиты: 8 000 ₽</p>
            <p>** Цены указаны с учётом подготовки кузова</p>
          </div>
          <AntiRainBlock source="ceramic_page" className="mx-auto mt-10 max-w-3xl" />
        </div>
      </section>

      {/* PPF upsell */}
      <section className="section-surface bg-bg-secondary py-16 sm:py-20">
        <div className="container-custom max-w-4xl">
          <Reveal>
            <div className="rounded-2xl border border-accent/15 bg-accent/5 p-6 text-center md:p-8">
              <div className="icon-tile mx-auto mb-4 h-12 w-12">
                <Icon name="FaShieldAlt" className="text-xl" />
              </div>
              <h3 className="mb-3 text-xl font-bold md:text-2xl">Керамика не защищает от сколов и камней</h3>
              <p className="mx-auto mb-6 max-w-2xl text-sm leading-relaxed text-text-secondary">
                Керамика отлично работает против УФ, реагентов и мелких царапин. Но от камней и сколов защитит только бронирование плёнкой (PPF).
              </p>
              <Button size="large" onClick={() => router.push('/ppf')}>
                Рассчитать бронирование
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 sm:py-20">
        <div className="container-custom">
          <Reveal className="mb-10 sm:mb-12">
            <SectionHeading eyebrow="Вопросы и ответы" title="Часто спрашивают" />
          </Reveal>
          <div className="mx-auto max-w-3xl space-y-4">
            {[
              {
                q: 'Сколько реально держится керамика?',
                a: 'Максимальный срок — до 2 лет для базового покрытия и до 5 лет для покрытия с ежегодным обслуживанием. Это максимальные сроки при идеальных условиях. Реалистично: 12–18 месяцев для базового, 3–4 года с обслуживанием. На срок влияют: уличное хранение (сокращает на 30–40%), агрессивная химия зимой, качество мойки.',
              },
              {
                q: 'В чём разница между FC8 и FC15?',
                a: 'FC8 — профессиональное нанокерамическое покрытие для создания твёрдой гидрофобной основы с долговечностью до 2 лет. FC15 — это специализированный обслуживающий состав. Он не заменяет FC8, а дополняет его. FC15 совместим с защитными плёнками (PPF) и используется для ежегодного обновления покрытия — восстановления гидрофобных свойств и продления срока службы до 5 лет.',
              },
              {
                q: 'Что входит в ежегодное обслуживание?',
                a: 'Осмотр и диагностика покрытия, мягкая мойка, безабразивная полировка (чистка) для удаления остатков старого состава, нанесение свежего слоя FC15 для восстановления гидрофобных свойств.',
              },
              {
                q: 'Почему цена зависит от размера авто?',
                a: 'На внедорожник уходит больше материалов и времени на подготовку кузова, чем на легковой автомобиль. Это влияет на итоговую стоимость.',
              },
              {
                q: 'Как понять, что керамика перестала работать?',
                a: 'Вода перестала собираться в шарики (гидрофобный эффект пропал), блеск стал тусклым, грязь начинает прилипать. Это значит, что защитный слой истощился и требует обновления.',
              },
              {
                q: 'Стоит ли защищать фары и капот дополнительно?',
                a: (
                  <>
                    Да! Керамика защищает от ультрафиолета и реагентов, но от камней и сколов она не спасёт. Для максимальной защиты уязвимых зон рекомендуем бронирование плёнкой. Подробнее в статье{' '}
                    <Link href="/advice/headlights-yellowing-repair" className="text-accent hover:underline">
                      Защита фар: почему это дешевле, чем замена
                    </Link>
                    .
                  </>
                ),
              },
              {
                q: 'Как ухаживать за авто после керамики?',
                a: (
                  <>
                    Первые 7 дней — нельзя мочить авто (период кристаллизации). После — только бесконтактная мойка или{' '}
                    <Link href="/advice/wrong-washing" className="text-accent hover:underline">
                      ручная мойка по принципу двух вёдер
                    </Link>{' '}
                    с мягкой микрофиброй. Также рекомендуем профессиональную 2–3 фазную мойку. Никогда не используйте щётки и абразивные средства. Подробнее о правильном уходе читайте в статье{' '}
                    <Link href="/advice/self-care-after-detailing" className="text-accent hover:underline">
                      Как ухаживать за авто после детейлинга
                    </Link>
                    .
                  </>
                ),
              },
            ].map((faq, index) => (
              <Reveal key={faq.q} delay={index * 0.04}>
                <div className="card-base p-5 md:p-6">
                  <h3 className="mb-2 text-sm font-semibold text-accent md:text-base">{faq.q}</h3>
                  <div className="text-xs leading-relaxed text-text-secondary md:text-sm">{faq.a}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-surface bg-bg-secondary py-16 sm:py-20">
        <div className="container-custom text-center">
          <Reveal>
            <SectionHeading
              title="Готовы защитить авто?"
              description="Оставьте заявку, и мы поможем подобрать оптимальное покрытие"
            />
            <div className="mt-7 flex justify-center">
              <Button size="large" onClick={() => handleBooking()}>
                Записаться онлайн
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
