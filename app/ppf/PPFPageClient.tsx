// app/ppf/PPFPageClient.tsx
'use client';

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useState, useCallback } from 'react';
import Button from '@/components/ui/Button';
import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import CarProtectionCalculator from '@/components/ppf/CarProtectionCalculator';
import PromoBanner from '@/components/promo/PromoBanner';
import VkVideoPlayer from '@/components/ui/VkVideoPlayer';
import BeforeAfterSlider from '@/components/ui/BeforeAfterSlider';
import type { BeforeAfterItem } from '@/lib/content/schemas';
import { useModalContext } from '@/contexts/ModalContext';
import { usePromotions } from '@/contexts/PromotionsContext';
import { useSite } from '@/contexts/SiteContext';
import { getSiteMedia } from '@/lib/content/site-media';

const benefits = [
  {
    icon: 'FaShieldAlt',
    title: 'Защита от сколов',
    description: 'Плёнка принимает удар камней и песка на себя, сохраняя ЛКП',
  },
  {
    icon: 'FaMagic',
    title: 'Самовосстановление',
    description: 'Мелкие царапины исчезают при нагреве феном или на солнце',
  },
  {
    icon: 'FaSun',
    title: 'Защита от УФ',
    description: 'Предотвращает выгорание краски и помутнение фар',
  },
  {
    icon: 'FaFlask',
    title: 'Химическая стойкость',
    description: 'Устойчивость к реагентам, битуму и следам насекомых',
  },
];

const steps = [
  { number: '01', title: 'Подготовка', description: 'Тщательная мойка и обезжиривание' },
  { number: '02', title: 'Раскрой плёнки', description: 'Точный раскрой по лекалам автомобиля' },
  { number: '03', title: 'Нанесение', description: 'Оклейка с использованием профессионального оборудования' },
  { number: '04', title: 'Фиксация', description: 'Прогрев и фиксация краёв' },
  { number: '05', title: 'Контроль', description: 'Проверка качества и выдача автомобиля' },
];

const faqs = [
  {
    question: 'Сколько служит защитная плёнка?',
    answer:
      'Качественная полиуретановая плёнка служит 5–7 лет. За это время она не желтеет и не теряет своих свойств.',
  },
  {
    question: 'Не повредит ли плёнка краску при снятии?',
    answer:
      'Нет, профессиональная плёнка снимается без следов, не повреждая заводской ЛКП.',
  },
  {
    question: 'Можно ли бронировать частично?',
    answer:
      'Да, вы можете выбрать только самые уязвимые зоны: капот, бампер, фары, зеркала.',
  },
  {
    question: 'Влияет ли плёнка на внешний вид?',
    answer:
      'Современные плёнки практически незаметны на кузове и не меняют цвет автомобиля.',
  },
  {
    question: 'Что такое самовосстановление?',
    answer:
      'При нагреве (фен, солнце, горячая вода) полиуретановая плёнка «затягивает» мелкие царапины и возвращается к первоначальному состоянию. Это свойство сохраняется весь срок службы.',
  },
  {
    question: 'Можно ли поверх плёнки нанести керамику?',
    answer:
      'Да, некоторые плёнки (Spektrol) уже имеют керамический слой. На другие можно нанести керамику для дополнительного блеска и гидрофобного эффекта.',
  },
  {
    question: 'Как ухаживать за плёнкой?',
    answer:
      'Можно мыть бесконтактным способом или вручную с мягкой микрофиброй. Не использовать абразивные средства и щётки. Раз в год рекомендуется профессиональный осмотр покрытия.',
  },
];

const films = [
  {
    brand: 'DELTASKIN',
    type: 'Премиум полиуретан',
    features: ['Топ-сегмент', 'Лаковый и керамический слой', 'Матовые версии', 'Срок службы 7+ лет'],
  },
  {
    brand: 'VHQ',
    type: 'Премиум полиуретан',
    features: ['Высокая прозрачность', 'Самовосстановление', 'Гидрофобный слой', 'Срок службы 5+ лет'],
  },
  {
    brand: 'Quantum',
    type: 'Премиум полиуретан',
    features: ['Усиленная защита от сколов', 'Стойкость к пескострую', 'Эластичность', 'Срок службы 7+ лет'],
  },
  {
    brand: 'Spectroll',
    type: 'Премиум полиуретан',
    features: ['Керамическое покрытие на плёнке', 'Глубокий блеск', 'Гидрофобность', 'Срок службы 5+ лет'],
  },
];

export default function PPFPageClient({ beforeAfterItems }: { beforeAfterItems: BeforeAfterItem[] }) {
  const router = useRouter();
  const { openModal } = useModalContext();
  const { promotions } = usePromotions();
  const site = useSite();
  const ppfMedia = getSiteMedia(site.media).services.ppf;
  const [selectedZones, setSelectedZones] = useState<string[]>([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [bonus, setBonus] = useState<string | undefined>();
  const promos = promotions.filter((p) => p.services.includes('all') || p.services.includes('ppf'));

  const handleSelectionChange = useCallback(
    (zones: string[], price: number, bonusText?: string) => {
      setSelectedZones(zones);
      setTotalPrice(price);
      setBonus(bonusText);
    },
    []
  );

  const handleBooking = () => {
    openModal({
      serviceType: 'ppf',
      serviceName: 'Бронирование плёнкой',
      selectedZones,
      totalPrice,
      bonus,
      source: 'ppf_page',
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
                Бронирование плёнкой в Омске
              </h1>
              <p className="mb-8 max-w-xl text-base leading-relaxed text-text-secondary sm:text-lg">
                Надёжная защита кузова от сколов, царапин и реагентов. Сохраним ваш автомобиль в идеальном состоянии.
              </p>
              <div className="flex flex-wrap gap-3 sm:gap-4">
                <Button
                  size="large"
                  onClick={() =>
                    document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' })
                  }
                >
                  Рассчитать стоимость
                </Button>
                <Button variant="outline" size="large" onClick={() => router.push('/gallery')}>
                  Смотреть работы
                </Button>
              </div>
            </div>

            {ppfMedia.video && (
              <VkVideoPlayer
                src={ppfMedia.video}
                className="card-base overflow-hidden"
                loading="eager"
                title="Бронирование плёнкой"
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
            <SectionHeading eyebrow="Преимущества" title="Почему стоит бронировать" />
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
      {(ppfMedia.video || ppfMedia.extraImage?.src) && (
      <section className="py-16 sm:py-20">
        <div className="container-custom">
          <Reveal className="mb-10 sm:mb-12">
            <SectionHeading
              eyebrow="Видео"
              title="Бронирование в действии"
              description="Посмотрите, как работает самовосстановление плёнки"
            />
          </Reveal>

          <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
            {ppfMedia.video && (
              <Reveal>
                <div className="card-base relative overflow-hidden">
                  <VkVideoPlayer src={ppfMedia.video} title="Самовосстановление царапин" />
                  <div className="pointer-events-none absolute bottom-4 left-4 z-20 rounded-lg bg-black/50 px-3 py-1.5 backdrop-blur-sm">
                    <span className="text-xs text-white">Самовосстановление царапин</span>
                  </div>
                </div>
              </Reveal>
            )}

            {ppfMedia.extraImage?.src && (
              <Reveal delay={0.08}>
                <div className="card-base relative aspect-video overflow-hidden bg-black">
                  <Image
                    src={ppfMedia.extraImage.src}
                    alt={ppfMedia.extraImage.alt || 'Гидрофобный эффект'}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 448px"
                  />
                  <div className="absolute bottom-4 left-4 z-20 rounded-lg bg-black/50 px-3 py-1.5 backdrop-blur-sm">
                    <span className="text-xs text-white">{ppfMedia.extraImage.alt || 'Гидрофобный эффект'}</span>
                  </div>
                </div>
              </Reveal>
            )}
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
              title="Виды защитных плёнок"
              description="Используем только полиуретановые плёнки премиум-сегмента. Гибридные и бюджетные аналоги не применяем — у них короткий срок службы и слабая защита."
            />
          </Reveal>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {films.map((film, index) => (
              <Reveal key={film.brand} delay={index * 0.06} className="h-full">
                <div className="card-base card-interactive h-full p-5">
                  <h3 className="mb-1 text-lg font-bold text-accent">{film.brand}</h3>
                  <p className="mb-3 text-xs text-text-secondary/60">{film.type}</p>
                  <ul className="space-y-1.5">
                    {film.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-xs text-text-secondary">
                        <Icon name="FaCheckCircle" className="mt-0.5 shrink-0 text-[10px] text-accent" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Калькулятор */}
      <section id="calculator" className="scroll-mt-28 py-16 sm:py-20">
        <div className="container-custom">
          <Reveal className="mb-10 sm:mb-12">
            <SectionHeading
              eyebrow="Калькулятор"
              title="Рассчитайте стоимость бронирования"
              description="Выберите зоны на схеме автомобиля, и мы мгновенно рассчитаем цену"
            />
          </Reveal>
          <Reveal delay={0.08}>
            <CarProtectionCalculator onSelectionChange={handleSelectionChange} />
          </Reveal>
        </div>
      </section>

      {/* Этапы */}
      <section className="section-surface bg-bg-secondary py-16 sm:py-20">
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

      {/* FAQ */}
      <section className="py-16 sm:py-20">
        <div className="container-custom max-w-3xl">
          <Reveal className="mb-10 sm:mb-12">
            <SectionHeading eyebrow="Вопросы и ответы" title="Часто спрашивают" />
          </Reveal>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <Reveal key={faq.question} delay={index * 0.04}>
                <div className="card-base p-5 sm:p-6">
                  <h3 className="mb-2 font-semibold text-accent">{faq.question}</h3>
                  <p className="text-sm leading-relaxed text-text-secondary">{faq.answer}</p>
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
              description={
                selectedZones.length > 0
                  ? `Вы выбрали ${selectedZones.length} зон на сумму ${totalPrice.toLocaleString()} ₽`
                  : 'Оставьте заявку, и мы поможем подобрать оптимальную защиту'
              }
            />
            {bonus && <p className="mt-2 text-sm text-accent">🎁 {bonus}</p>}
            <div className="mt-7 flex justify-center">
              <Button size="large" onClick={handleBooking}>
                {selectedZones.length > 0 ? 'Оформить заказ' : 'Записаться онлайн'}
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
