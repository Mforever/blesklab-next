// app/scratch-repair/ScratchRepairPageClient.tsx
'use client';

import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import BeforeAfterSlider from '@/components/ui/BeforeAfterSlider';
import PromoBanner from '@/components/promo/PromoBanner';
import VkVideoPlayer from '@/components/ui/VkVideoPlayer';
import PhotoEstimateForm from '@/components/forms/PhotoEstimateForm';
import { useModalContext } from '@/contexts/ModalContext';
import { usePromotions } from '@/contexts/PromotionsContext';
import { useSite } from '@/contexts/SiteContext';
import type { BeforeAfterItem } from '@/lib/content/schemas';
import { getSiteMedia } from '@/lib/content/site-media';

const problems = [
  {
    icon: 'FaExclamationTriangle',
    title: 'Сколы на капоте',
    description: 'Каждый камень с дороги оставляет след. Со временем сколы ржавеют, и ремонт становится дороже.',
  },
  {
    icon: 'FaExclamationTriangle',
    title: 'Царапины на дверях',
    description: 'Парковка в городе, ветки, ключи — царапины появляются быстрее, чем кажется.',
  },
  {
    icon: 'FaExclamationTriangle',
    title: 'Потёртости на бампере',
    description: 'Контакты с бордюрами и другими авто оставляют следы, которые портят вид.',
  },
];

const repairTypes = [
  {
    icon: 'FaCircle',
    title: 'Сколы от камней',
    description: 'Точечная реставрация сколов на капоте, крыльях, бампере. Подбираем краску по коду, возвращаем заводской вид.',
  },
  {
    icon: 'FaBolt',
    title: 'Царапины до грунта',
    description: 'Устраняем глубокие царапины, которые цепляются ногтем. Без перекраски детали целиком.',
  },
  {
    icon: 'FaBrush',
    title: 'Потёртости и паутина',
    description: 'Убираем мелкие царапины, потёртости от ручек, следы от веток. Возвращаем блеск.',
  },
];

const steps = [
  { number: '01', title: 'Диагностика', description: 'Оцениваем глубину повреждения, подбираем метод' },
  { number: '02', title: 'Подготовка', description: 'Очистка, обезжиривание, маскировка соседних зон' },
  { number: '03', title: 'Реставрация', description: 'Заполнение скола краской по коду, выравнивание' },
  { number: '04', title: 'Полировка', description: 'Выравнивание поверхности, удаление переходов' },
  { number: '05', title: 'Защита', description: 'Нанесение защитного слоя для долговечности' },
];

const faqs = [
  {
    question: 'Сколько держится реставрация скола?',
    answer:
      'При правильной технологии и защите — весь срок службы автомобиля. Мы заполняем скол краской по коду и покрываем лаком, после чего место ремонта неотличимо от заводского покрытия.',
  },
  {
    question: 'Не будет ли заметно место ремонта?',
    answer:
      'При локальной реставрации переход практически незаметен. Мы подбираем краску по VIN-коду и используем технику послойного заполнения с последующей полировкой. На расстоянии 30 см дефект не виден.',
  },
  {
    question: 'Когда нужна перекраска, а когда реставрация?',
    answer:
      'Реставрация подходит для сколов и царапин до 20 мм. Если повреждение больше, затронут грунт или есть ржавчина по площади — рекомендуем локальную покраску элемента. На диагностике подскажем оптимальный вариант.',
  },
  {
    question: 'Можно ли отремонтировать скол без покраски всего элемента?',
    answer:
      'Да, именно это мы и делаем. Реставрируем только повреждённую зону, не трогая остальную поверхность. Это сохраняет заводской лак и стоит в 3–5 раз дешевле перекраски.',
  },
  {
    question: 'Сколько времени занимает ремонт?',
    answer:
      'Один скол — 1–2 часа. Комплекс из 5–10 сколов — 3–4 часа. Царапина на элементе — 1.5–2 часа. Автомобиль можно забрать в тот же день.',
  },
];

export default function ScratchRepairPageClient({ beforeAfterItems }: { beforeAfterItems: BeforeAfterItem[] }) {
  const router = useRouter();
  const { openModal } = useModalContext();
  const { promotions } = usePromotions();
  const site = useSite();
  const scratchPrices = site.prices.scratch_repair;
  const scratchVideo = getSiteMedia(site.media).services.scratch_repair.video;
  const promos = promotions.filter((p) => p.services.includes('all') || p.services.includes('scratch_repair'));

  const handleBooking = () => {
    openModal({
      serviceType: 'general',
      serviceName: 'Реставрацию сколов и царапин',
      source: 'scratch_repair_page',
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
                Реставрация сколов и царапин в Омске
              </h1>
              <p className="mb-8 max-w-xl text-base leading-relaxed text-text-secondary sm:text-lg">
                Устраняем повреждения ЛКП без перекраски детали. Сохраняем заводской лак, возвращаем идеальный вид за 1–2 часа.
              </p>
              <div className="flex flex-wrap gap-3 sm:gap-4">
                <Button size="large" onClick={handleBooking}>
                  Записаться
                </Button>
                <Button variant="outline" size="large" onClick={() => router.push('/gallery')}>
                  Смотреть работы
                </Button>
              </div>
            </div>

            {scratchVideo && (
              <VkVideoPlayer
                src={scratchVideo}
                className="card-base overflow-hidden"
                loading="eager"
                title="Реставрация сколов и царапин"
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

      {/* Проблема */}
      <section className="section-surface bg-bg-secondary py-16 sm:py-20">
        <div className="container-custom">
          <Reveal className="mb-10 sm:mb-12">
            <SectionHeading
              title="Что будет, если не реставрировать"
              description="Повреждения ЛКП со временем приводят к коррозии и дорогому ремонту"
            />
          </Reveal>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
            {problems.map((problem, index) => (
              <Reveal key={problem.title} delay={index * 0.07} className="h-full">
                <div className="card-base h-full p-5 text-center sm:p-6">
                  <Icon name={problem.icon} className="mx-auto mb-3 text-2xl text-accent" />
                  <h3 className="mb-2 font-semibold">{problem.title}</h3>
                  <p className="text-sm leading-relaxed text-text-secondary">{problem.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Что мы делаем */}
      <section className="py-16 sm:py-20">
        <div className="container-custom">
          <Reveal className="mb-10 sm:mb-12">
            <SectionHeading eyebrow="Возможности" title="Что мы реставрируем" />
          </Reveal>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
            {repairTypes.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.07} className="h-full">
                <div className="group card-base card-interactive h-full p-5 sm:p-6">
                  <div className="icon-tile mb-4">
                    <Icon name={item.icon} className="text-lg" />
                  </div>
                  <h3 className="mb-2 font-semibold transition-colors group-hover:text-accent">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-text-secondary">{item.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* До/После */}
      {beforeAfterItems.length > 0 && (
        <section className="section-surface bg-bg-secondary py-16 sm:py-20">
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

      {/* Цены */}
      <section className="section-surface bg-bg-secondary py-16 sm:py-20">
        <div className="container-custom">
          <Reveal className="mb-10 sm:mb-12">
            <SectionHeading eyebrow="Цены" title={scratchPrices.title} />
          </Reveal>
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {scratchPrices.items.map((item, index) => (
              <Reveal key={item.id} delay={index * 0.05} className="h-full">
                <div className="card-base card-interactive h-full p-5 text-center">
                  <h3 className="mb-1 text-sm font-semibold">{item.name}</h3>
                  <p className="mb-3 min-h-[2rem] text-xs text-text-secondary/60">{item.description}</p>
                  <p className="text-xl font-bold text-accent">
                    от {item.priceFrom.toLocaleString('ru-RU')} ₽
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
          {scratchPrices.note && (
            <div className="mx-auto mt-6 max-w-2xl text-center text-xs text-text-secondary/60">
              {scratchPrices.note}
            </div>
          )}
        </div>
      </section>

      {/* Оценка по фото */}
      <section id="photo-estimate" className="scroll-mt-28 py-16 sm:py-20">
        <div className="container-custom max-w-2xl">
          <Reveal className="mb-8">
            <SectionHeading
              eyebrow="Быстрая оценка"
              title="Оценим ремонт по фото"
              description="Пришлите фото скола или царапины — мастер посмотрит и перезвонит с ориентировочной стоимостью."
            />
          </Reveal>
          <Reveal delay={0.08}>
            <PhotoEstimateForm
              serviceName="Реставрацию сколов и царапин"
              source="scratch_repair_page"
              title="Фото повреждения"
              description="1–4 фото при хорошем освещении. Сделайте общий кадр детали и крупный план повреждения."
            />
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="section-surface bg-bg-secondary py-16 sm:py-20">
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
      <section className="py-16 sm:py-20">
        <div className="container-custom text-center">
          <Reveal>
            <SectionHeading
              title="Готовы вернуть авто идеальный вид?"
              description="Оставьте заявку — перезвоним, проконсультируем и запишем на удобное время"
            />
            <div className="mt-7 flex justify-center">
              <Button size="large" onClick={handleBooking}>
                Записаться на реставрацию
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
