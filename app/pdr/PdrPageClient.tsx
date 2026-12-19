// app/pdr/PdrPageClient.tsx
'use client';

import Icon from '@/components/ui/Icon';
import Button from '@/components/ui/Button';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import BeforeAfterSlider from '@/components/ui/BeforeAfterSlider';
import PromoBanner from '@/components/promo/PromoBanner';
import PhotoEstimateForm from '@/components/forms/PhotoEstimateForm';
import { useModalContext } from '@/contexts/ModalContext';
import { useSite } from '@/contexts/SiteContext';
import { usePromotions } from '@/contexts/PromotionsContext';
import type { BeforeAfterItem } from '@/lib/content/schemas';

const suitable = [
  {
    icon: 'FaCar',
    title: 'Парковочные вмятины',
    description: 'Следы от дверей соседних машин, тележек и неосторожных контактов на ровных деталях кузова.',
  },
  {
    icon: 'FaBolt',
    title: 'Вмятины от града',
    description: 'Множественные мелкие вмятины на капоте, крыше, крыльях и крышке багажника.',
  },
  {
    icon: 'FaHandPointer',
    title: 'Вмятины от ударов',
    description: 'Удары мячом, ветками, упавшими предметами — если лак не треснул и металл не растянут.',
  },
];

const notSuitable = [
  'Треснул или отслоился лак в месте вмятины',
  'Острые заломы с растянутым металлом',
  'Сквозная коррозия или следы старого кустарного ремонта',
  'Повреждения на кромках и сложных составных элементах — решается после осмотра',
];

const steps = [
  { number: '01', title: 'Осмотр и оценка', description: 'Определяем размер вмятины, доступ к обратной стороне детали и состояние лака' },
  { number: '02', title: 'Подготовка', description: 'Очищаем поверхность, при необходимости демонтируем обшивку для доступа к металлу' },
  { number: '03', title: 'Выравнивание', description: 'Постепенно вытягиваем металл крючками и рычагами PDR, контролируя отражение света' },
  { number: '04', title: 'Финиш', description: 'Убираем следы инструмента локальной полировкой и проверяем результат под разными углами' },
];

const faqs = [
  {
    question: 'Чем PDR отличается от обычного кузовного ремонта?',
    answer:
      'При PDR мы не красим и не шпатлюем деталь. Металл возвращается в исходную форму с обратной стороны, а заводское лакокрасочное покрытие остаётся нетронутым. Это быстрее, дешевле и сохраняет стоимость автомобиля при продаже.',
  },
  {
    question: 'Всегда ли можно убрать вмятину без покраски?',
    answer:
      'В большинстве случаев — да, если лак цел, а металл не растянут и не имеет острых заломов. Точный вывод можно сделать только после осмотра. Если PDR не поможет, честно скажем об этом и предложим другой вариант ремонта.',
  },
  {
    question: 'Сколько времени занимает ремонт?',
    answer:
      'Одна вмятина — обычно от 30 минут до 2 часов. Град или несколько вмятин могут потребовать больше времени. Часто автомобиль можно забрать в тот же день.',
  },
  {
    question: 'Останется ли след после ремонта?',
    answer:
      'При правильной технологии место ремонта не видно: мы контролируем отражение света и при необходимости выполняем локальную полировку. Заводской лак сохраняется, поэтому риск появления коррозии минимален.',
  },
  {
    question: 'Можно ли оценить стоимость по фото?',
    answer:
      'Да. Пришлите 1–4 фото повреждения при хорошем освещении, указав марку авто. Мастер посмотрит и перезвонит с ориентировочной стоимостью. Точная цена — после осмотра.',
  },
];

const technology = [
  { icon: 'FaShieldAlt', title: 'Заводское ЛКП', text: 'Не красим и не шпатлюем — заводской лак остаётся нетронутым.' },
  { icon: 'FaClock', title: 'Быстро', text: 'Часто ремонт занимает от 30 минут до пары часов, без сушки и покраски.' },
  { icon: 'FaGem', title: 'Сохраняет цену', text: 'Автомобиль с заводской краской ценится выше при продаже.' },
];

export default function PdrPageClient({ beforeAfterItems }: { beforeAfterItems: BeforeAfterItem[] }) {
  const { openModal } = useModalContext();
  const site = useSite();
  const { promotions } = usePromotions();
  const pdrPrices = site.prices.pdr;
  const promos = promotions.filter((p) => p.services.includes('all') || p.services.includes('pdr'));

  const handleBooking = () => {
    openModal({
      serviceType: 'general',
      serviceName: 'Беспокрасочное удаление вмятин (PDR)',
      source: 'pdr_page',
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
                Беспокрасочное удаление вмятин в Омске
              </h1>
              <p className="mb-8 max-w-xl text-base leading-relaxed text-text-secondary sm:text-lg">
                PDR (Paintless Dent Repair) — убираем вмятины без покраски и шпатлёвки. Сохраняем заводской лак и внешний вид автомобиля.
              </p>
              <div className="flex flex-wrap gap-3 sm:gap-4">
                <Button size="large" href="#pdr-estimate">
                  Оценить по фото
                </Button>
                <Button variant="outline" size="large" onClick={handleBooking}>
                  Записаться
                </Button>
              </div>
            </div>

            <div className="card-base flex aspect-video items-center justify-center overflow-hidden border-white/10 bg-gradient-to-br from-bg-element via-bg-secondary to-black shadow-2xl shadow-black/40">
              <div className="px-6 text-center">
                <div className="icon-tile mx-auto mb-4 h-16 w-16 rounded-2xl">
                  <Icon name="FaMagic" className="text-2xl" />
                </div>
                <p className="mb-2 text-2xl font-bold">PDR</p>
                <p className="mx-auto max-w-xs text-sm text-text-secondary">
                  Металл возвращается в форму — лак остаётся заводским
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {promos.length > 0 && (
        <section className="py-4 sm:py-6">
          <PromoBanner promotions={promos} />
        </section>
      )}

      {/* Что такое PDR */}
      <section className="section-surface bg-bg-secondary py-16 sm:py-20">
        <div className="container-custom max-w-4xl">
          <Reveal className="mb-10 sm:mb-12">
            <SectionHeading eyebrow="Технология" title="Что такое PDR" />
          </Reveal>
          <div className="grid gap-4 md:grid-cols-3 md:gap-5">
            {technology.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.07} className="h-full">
                <div className="group card-base card-interactive h-full p-5 sm:p-6">
                  <div className="icon-tile mb-4">
                    <Icon name={item.icon} className="text-lg" />
                  </div>
                  <h3 className="mb-2 font-semibold transition-colors group-hover:text-accent">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-text-secondary">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Когда подходит / когда нет */}
      <section className="py-16 sm:py-20">
        <div className="container-custom">
          <Reveal className="mb-10 sm:mb-12">
            <SectionHeading eyebrow="Показания" title="Когда подходит PDR" />
          </Reveal>
          <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
            {suitable.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.07} className="h-full">
                <div className="group card-base card-interactive h-full p-5 text-center sm:p-6">
                  <div className="icon-tile mx-auto mb-4">
                    <Icon name={item.icon} className="text-lg" />
                  </div>
                  <h3 className="mb-2 font-semibold transition-colors group-hover:text-accent">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-text-secondary">{item.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="mx-auto max-w-3xl">
            <div className="card-base border-yellow-500/20 p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <Icon name="FaExclamationTriangle" className="mt-0.5 shrink-0 text-xl text-yellow-500" />
                <div>
                  <h3 className="mb-3 font-semibold">Когда без покраски не обойтись</h3>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {notSuitable.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-text-secondary">
                        <span className="mt-0.5 text-yellow-500/80">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </Reveal>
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
      <section className={`py-16 sm:py-20 ${beforeAfterItems.length > 0 ? '' : 'section-surface bg-bg-secondary'}`}>
        <div className="container-custom">
          <Reveal className="mb-10 sm:mb-12">
            <SectionHeading eyebrow="Процесс" title="Как проходит ремонт" />
          </Reveal>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
      <section className={`py-16 sm:py-20 ${beforeAfterItems.length > 0 ? 'section-surface bg-bg-secondary' : ''}`}>
        <div className="container-custom">
          <Reveal className="mb-10 sm:mb-12">
            <SectionHeading eyebrow="Цены" title={pdrPrices.title} />
          </Reveal>
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {pdrPrices.items.map((item, index) => (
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
          {pdrPrices.note && (
            <p className="mx-auto mt-6 max-w-2xl text-center text-xs text-text-secondary/60">{pdrPrices.note}</p>
          )}
        </div>
      </section>

      {/* Оценка по фото */}
      <section id="pdr-estimate" className={`scroll-mt-28 py-16 sm:py-20 ${beforeAfterItems.length > 0 ? '' : 'section-surface bg-bg-secondary'}`}>
        <div className="container-custom max-w-2xl">
          <Reveal className="mb-8">
            <SectionHeading
              eyebrow="Быстрая оценка"
              title="Оценим ремонт по фото"
              description="Пришлите фото вмятины — мастер посмотрит и перезвонит с ориентировочной стоимостью и временем работ."
            />
          </Reveal>
          <Reveal delay={0.08}>
            <PhotoEstimateForm
              serviceName="Беспокрасочное удаление вмятин (PDR)"
              source="pdr_page"
              title="Фото вмятины"
              description="1–4 фото при хорошем освещении. Видео или дополнительные вопросы можно отправить в Telegram."
            />
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className={`py-16 sm:py-20 ${beforeAfterItems.length > 0 ? 'section-surface bg-bg-secondary' : ''}`}>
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
      <section className={`py-16 sm:py-20 ${beforeAfterItems.length > 0 ? '' : 'section-surface bg-bg-secondary'}`}>
        <div className="container-custom text-center">
          <Reveal>
            <SectionHeading
              title="Есть вмятина на кузове?"
              description="Оставьте заявку или пришлите фото — перезвоним, проконсультируем и запишем на удобное время"
            />
            <div className="mt-7 flex flex-wrap justify-center gap-3 sm:gap-4">
              <Button size="large" href="#pdr-estimate">
                Оценить по фото
              </Button>
              <Button variant="outline" size="large" onClick={handleBooking}>
                Записаться
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
