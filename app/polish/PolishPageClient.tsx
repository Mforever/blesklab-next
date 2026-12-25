// app/polish/PolishPageClient.tsx
'use client';

import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import { useModalContext } from '@/contexts/ModalContext';
import { useSite } from '@/contexts/SiteContext';
import { usePromotions } from '@/contexts/PromotionsContext';
import BeforeAfterSlider from '@/components/ui/BeforeAfterSlider';
import PromoBanner from '@/components/promo/PromoBanner';
import VkVideoPlayer from '@/components/ui/VkVideoPlayer';
import PhotoEstimateForm from '@/components/forms/PhotoEstimateForm';
import AntiRainBlock from '@/components/services/AntiRainBlock';
import type { BeforeAfterItem } from '@/lib/content/schemas';
import { getSiteMedia } from '@/lib/content/site-media';

const benefits = [
  {
    icon: 'FaBrush',
    title: 'Глубокая очистка',
    description: 'Удаляем до 95% загрязнений, битум, металлические вкрапления. Возвращаем первоначальный цвет и гладкость.',
  },
  {
    icon: 'FaMagic',
    title: 'Удаление царапин и голограмм',
    description: 'Убираем паутину, голограммы и мелкие дефекты ЛКП. Работаем в щадящем режиме — сохраняем лак, а не стираем его.',
  },
  {
    icon: 'FaGem',
    title: 'Глубокий блеск',
    description: 'После полировки автомобиль сияет как новый. Для продления эффекта рекомендуем покрыть кузов воском или керамикой.',
  },
  {
    icon: 'FaShieldAlt',
    title: 'Подготовка к защите',
    description: 'Полировка — обязательный этап перед нанесением керамики или воска. Создаём идеально ровную поверхность для защитного слоя.',
  },
];

const steps = [
  { number: '01', title: 'Мойка и подготовка', description: 'Бесконтактная мойка, удаление битума, обезжиривание' },
  { number: '02', title: 'Диагностика ЛКП', description: 'Измеряем толщину лака, определяем глубину царапин' },
  { number: '03', title: 'Абразивная полировка', description: 'Удаляем дефекты пастами Koch Chemie и Farecla' },
  { number: '04', title: 'Финишная полировка', description: 'Выравниваем поверхность для глубины цвета и блеска' },
  { number: '05', title: 'Контроль качества', description: 'Проверяем результат под разными углами освещения' },
];

const faqs = [
  {
    question: 'Сколько держится эффект после полировки?',
    answer: 'Без защиты — 3–6 месяцев. С воском — до 6 месяцев. С керамикой — до 2–5 лет. Рекомендуем всегда наносить защитный слой после полировки.',
  },
  {
    question: 'Не повредит ли полировка краску?',
    answer: 'Нет, мы используем щадящие абразивные пасты и эксцентриковые машинки RUPES. Снимается минимальный слой лака — мы сохраняем ЛКП, а не стираем его.',
  },
  {
    question: 'Как часто можно полировать?',
    answer: 'Не чаще 1–2 раз в год. При щадящей полировке заводского лака хватает на весь срок службы автомобиля.',
  },
  {
    question: 'Стоит ли добавлять керамику после полировки?',
    answer: 'Да! Полировка восстанавливает блеск, керамика сохраняет его на годы. Вместе — максимальный эффект. Без защиты блеск уходит через 3–6 месяцев.',
  },
  {
    question: 'Как понять, отполируется ли царапина?',
    answer: 'Намочите царапину водой — если становится почти невидимой, полировка поможет. Если царапина цепляется ногтем — потребуется более глубокая обработка.',
  },
];

export default function PolishPageClient({ beforeAfterItems }: { beforeAfterItems: BeforeAfterItem[] }) {
  const router = useRouter();
  const { openModal } = useModalContext();
  const site = useSite();
  const { promotions } = usePromotions();
  const polishPrices = site.prices.polish;
  const polishVideo = getSiteMedia(site.media).services.polish.video;
  const promos = promotions.filter((p) => p.services.includes('all') || p.services.includes('polish'));

  const prices = [
    ...polishPrices.classes.map((cls) => ({
      car: cls.name,
      price: `от ${cls.price.toLocaleString('ru-RU')} ₽`,
      examples: cls.examples,
    })),
    ...polishPrices.additional.map((add) => ({
      car: add.name,
      price: `${add.price.toLocaleString('ru-RU')} ₽`,
      description: add.description,
    })),
  ];

  const handleBooking = () => {
    openModal({ serviceType: 'polish', serviceName: 'Полировку кузова', source: 'polish_page' });
  };

  const handlePolishAndCeramic = () => {
    openModal({ serviceType: 'ceramic', serviceName: 'Полировку + Керамику', source: 'polish_page' });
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
                Полировка кузова в Омске
              </h1>
              <p className="mb-8 max-w-xl text-base leading-relaxed text-text-secondary sm:text-lg">
                Вернём блеск и глубину цвета вашему автомобилю. Удалим царапины, паутину и голограммы.
              </p>
              <div className="flex flex-wrap gap-3 sm:gap-4">
                <Button size="large" onClick={handleBooking}>Записаться</Button>
                <Button variant="outline" size="large" onClick={() => router.push('/gallery')}>Смотреть работы</Button>
              </div>
            </div>
            {polishVideo && (
              <VkVideoPlayer
                src={polishVideo}
                className="card-base overflow-hidden"
                loading="eager"
                title="Полировка кузова — процесс"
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
            <SectionHeading eyebrow="Преимущества" title="Что вы получаете" />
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

      {/* До/После */}
      <section className="py-16 sm:py-20">
        <div className="container-custom">
          <Reveal className="mb-8 sm:mb-10">
            <SectionHeading
              eyebrow="Результат"
              title="До / После"
              description="Посмотрите на реальные примеры наших работ"
            />
          </Reveal>
          {beforeAfterItems.length > 0 && <BeforeAfterSlider items={beforeAfterItems} />}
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

      {/* Полировка + Керамика */}
      <section className="py-16 sm:py-20">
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
                  <p className="text-lg font-bold text-accent">≈ 22 000 – 45 000 ₽</p>
                </div>
              </div>
            </Reveal>
          </div>
          <Reveal className="text-center">
            <Button size="large" onClick={handlePolishAndCeramic}>
              Хочу полировку + керамику
            </Button>
          </Reveal>
        </div>
      </section>

      {/* Защитите уязвимые зоны */}
      <section className="section-surface bg-bg-secondary py-16 sm:py-20">
        <div className="container-custom max-w-4xl">
          <Reveal>
            <div className="rounded-2xl border border-accent/15 bg-accent/5 p-6 text-center md:p-8">
              <div className="icon-tile mx-auto mb-4 h-12 w-12">
                <Icon name="FaShieldAlt" className="text-xl" />
              </div>
              <h3 className="mb-3 text-xl font-bold md:text-2xl">Защитите уязвимые зоны</h3>
              <p className="mx-auto mb-6 max-w-2xl text-sm leading-relaxed text-text-secondary">
                Фары, капот и зеркала страдают от камней и реагентов больше всего. Бронирование этих зон продлит жизнь вашему авто и сэкономит бюджет.
              </p>
              <div className="mb-6 grid gap-4 text-left sm:grid-cols-3">
                <div className="card-base p-4 text-center">
                  <Icon name="FaCar" className="mx-auto mb-2 text-xl text-accent" />
                  <p className="text-sm font-semibold">Замена фары</p>
                  <p className="text-xs text-text-secondary">от 30 000 ₽</p>
                </div>
                <div className="card-base p-4 text-center">
                  <Icon name="FaGem" className="mx-auto mb-2 text-xl text-accent" />
                  <p className="text-sm font-semibold">Полировка фар</p>
                  <p className="text-xs text-text-secondary">от 2 000 ₽ (6–12 мес)</p>
                </div>
                <div className="rounded-2xl border border-accent bg-accent/20 p-4 text-center">
                  <Icon name="FaShieldAlt" className="mx-auto mb-2 text-xl text-accent" />
                  <p className="text-sm font-semibold">Бронирование фар</p>
                  <p className="text-xs text-text-secondary">от 6 000 ₽ (5–7 лет)</p>
                </div>
              </div>
              <Button onClick={() => router.push('/ppf')} className="mx-auto">
                <span>Рассчитать защиту зон</span>
                <Icon name="FaArrowRight" className="text-sm" />
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Прайс-лист */}
      <section className="py-16 sm:py-20">
        <div className="container-custom">
          <Reveal className="mb-10 sm:mb-12">
            <SectionHeading eyebrow="Цены" title="Стоимость полировки" />
          </Reveal>
          <div className="mx-auto max-w-3xl">
            <Reveal>
              <div className="card-base overflow-hidden">
                {prices.map((item, index) => (
                  <div
                    key={index}
                    className={`flex items-center justify-between gap-4 p-4 ${index < prices.length - 1 ? 'border-b border-white/10' : ''}`}
                  >
                    <div>
                      <span className="font-medium text-text-primary">{item.car}</span>
                      {'examples' in item && item.examples && (
                        <div className="mt-0.5 text-xs text-text-secondary/60">{item.examples}</div>
                      )}
                      {'description' in item && item.description && (
                        <div className="mt-0.5 text-xs text-text-secondary/60">{item.description}</div>
                      )}
                    </div>
                    <span className="shrink-0 font-semibold text-accent">{item.price}</span>
                  </div>
                ))}
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="mt-8 rounded-2xl border border-accent/15 bg-accent/5 p-5">
                <h3 className="mb-4 text-center font-semibold">Полировка отдельных элементов</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  {polishPrices.elements.map((el) => (
                    <div key={el.name} className="card-base p-3 text-center">
                      <p className="text-sm font-medium">{el.name}</p>
                      <p className="text-xs text-text-secondary">{el.description}</p>
                      <p className="mt-2 font-bold text-accent">{el.price.toLocaleString()} ₽</p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
            <AntiRainBlock source="polish_page" className="mt-8" />
          </div>
        </div>
      </section>

      {/* Оценка по фото */}
      <section id="photo-estimate" className="section-surface bg-bg-secondary scroll-mt-28 py-16 sm:py-20">
        <div className="container-custom max-w-2xl">
          <Reveal className="mb-8">
            <SectionHeading
              eyebrow="Быстрая оценка"
              title="Оценим полировку по фото"
              description="Пришлите фото царапин и состояния ЛКП — мастер посмотрит и перезвонит с ориентировочной стоимостью."
            />
          </Reveal>
          <Reveal delay={0.08}>
            <PhotoEstimateForm
              serviceName="Полировку кузова"
              source="polish_page"
              title="Фото повреждений"
              description="1–4 фото при хорошем освещении. Если сомневаетесь, подойдёт ли полировка, — приложите общий план и крупный кадр."
            />
          </Reveal>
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
              <Reveal key={faq.question} delay={index * 0.05}>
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
              title="Готовы записаться?"
              description="Оставьте заявку, и мы перезвоним в течение 15 минут"
            />
            <div className="mt-7 flex justify-center">
              <Button size="large" onClick={handleBooking}>
                Записаться онлайн
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
