// app/scratch-repair/ScratchRepairPageClient.tsx
'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Button from '@/components/ui/Button';
import Icon from '@/components/ui/Icon';
import BeforeAfterSlider from '@/components/ui/BeforeAfterSlider';
import PromoBanner from '@/components/promo/PromoBanner';
import VkVideoPlayer from '@/components/ui/VkVideoPlayer';
import PhotoEstimateForm from '@/components/forms/PhotoEstimateForm';
import { useModalContext } from '@/contexts/ModalContext';
import { usePromotions } from '@/contexts/PromotionsContext';
import type { BeforeAfterItem } from '@/lib/content/schemas';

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

const prices = [
  { name: 'Мелкий скол', price: '1 500 ₽', description: 'До 5 мм, без ржавчины' },
  { name: 'Средний скол', price: '2 500 ₽', description: '5–10 мм, с обработкой ржавчины' },
  { name: 'Крупный скол', price: 'от 3 500 ₽', description: '10–20 мм, многослойное заполнение' },
  { name: 'Царапина (за элемент)', price: 'от 2 000 ₽', description: 'Глубокая царапина, без перекраски' },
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
  const promos = promotions.filter((p) => p.services.includes('all') || p.services.includes('scratch_repair'));

  const handleBooking = () => {
    openModal({
      serviceType: 'general',
      serviceName: 'Реставрацию сколов и царапин',
      source: 'scratch_repair_page',
    });
  };

  return (
    <div className="bg-bg-primary overflow-x-hidden pt-32">
      {/* Hero */}
      <section className="relative py-16 overflow-hidden">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-block text-accent font-medium text-sm uppercase tracking-[0.2em] mb-4">
                Услуга
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
                Реставрация сколов и царапин в Омске
              </h1>
              <p className="text-text-secondary text-lg mb-8">
                Устраняем повреждения ЛКП без перекраски детали. Сохраняем заводской лак, возвращаем идеальный вид за 1–2 часа.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button size="large" onClick={handleBooking}>
                  Записаться
                </Button>
                <Button variant="outline" size="large" onClick={() => router.push('/gallery')}>
                  Смотреть работы
                </Button>
              </div>
            </div>

            <VkVideoPlayer
              src="https://vkvideo.ru/video_ext.php?oid=-99576867&id=456239036&hash=02a25e6b45df8abe&hd=4"
              className="rounded-2xl shadow-2xl"
              loading="eager"
              title="Реставрация сколов и царапин"
            />
          </div>
        </div>
      </section>

      {promos.length > 0 && (
        <section className="py-6">
          <PromoBanner promotions={promos} />
        </section>
      )}

      {/* Проблема */}
      <section className="py-16 bg-bg-secondary">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Что будет, если не реставрировать</h2>
            <p className="text-text-secondary max-w-2xl mx-auto">
              Повреждения ЛКП со временем приводят к коррозии и дорогому ремонту
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {problems.map((problem, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-bg-element rounded-xl p-6 text-center border border-white/5"
              >
                <Icon name={problem.icon} className="text-yellow-500 text-2xl mb-3 mx-auto" />
                <h3 className="font-semibold mb-2">{problem.title}</h3>
                <p className="text-text-secondary text-sm">{problem.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Что мы делаем */}
      <section className="py-16">
        <div className="container-custom">
          <div className="text-center mb-12">
            <span className="inline-block text-accent font-medium text-sm uppercase tracking-[0.2em] mb-4">Возможности</span>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Что мы реставрируем</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {repairTypes.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-bg-element rounded-xl p-6 border border-white/5 hover:border-accent/20 transition-all"
              >
                <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mb-4">
                  <Icon name={item.icon} className="text-accent text-xl" />
                </div>
                <h3 className="font-semibold mb-2">{item.title}</h3>
                <p className="text-text-secondary text-sm">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* До/После */}
      <section className="py-16 bg-bg-secondary">
        <div className="container-custom">
          <div className="text-center mb-8 sm:mb-10">
            <span className="inline-block text-accent font-medium text-sm uppercase tracking-[0.2em] mb-4">Результат</span>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">До / После</h2>
            <p className="text-text-secondary text-sm">Передвигайте ползунок, чтобы увидеть разницу</p>
          </div>
          {beforeAfterItems.length > 0 && <BeforeAfterSlider items={beforeAfterItems} />}
        </div>
      </section>

      {/* Процесс */}
      <section className="py-16">
        <div className="container-custom">
          <div className="text-center mb-12">
            <span className="inline-block text-accent font-medium text-sm uppercase tracking-[0.2em] mb-4">Процесс</span>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Как мы работаем</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-bg-element rounded-xl p-5 text-center border border-white/5"
              >
                <div className="text-3xl font-bold text-accent/30 mb-2">{step.number}</div>
                <h3 className="font-semibold mb-2 text-sm">{step.title}</h3>
                <p className="text-text-secondary text-xs">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Цены */}
      <section className="py-16 bg-bg-secondary">
        <div className="container-custom">
          <div className="text-center mb-12">
            <span className="inline-block text-accent font-medium text-sm uppercase tracking-[0.2em] mb-4">Цены</span>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Стоимость реставрации</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {prices.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="bg-bg-element rounded-xl p-5 text-center border border-white/5"
              >
                <h3 className="text-sm font-semibold mb-1">{item.name}</h3>
                <p className="text-text-secondary/50 text-[10px] mb-3">{item.description}</p>
                <p className="text-accent font-bold text-xl">{item.price}</p>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-6 text-text-secondary/60 text-xs">
            * Точная стоимость после диагностики. Подбор краски по VIN-коду включён.
          </div>
        </div>
      </section>

      {/* Оценка по фото */}
      <section id="photo-estimate" className="py-16 scroll-mt-28">
        <div className="container-custom max-w-2xl">
          <div className="text-center mb-8">
            <span className="inline-block text-accent font-medium text-sm uppercase tracking-[0.2em] mb-4">Быстрая оценка</span>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Оценим ремонт по фото</h2>
            <p className="text-text-secondary max-w-2xl mx-auto">
              Пришлите фото скола или царапины — мастер посмотрит и перезвонит с ориентировочной стоимостью.
            </p>
          </div>
          <PhotoEstimateForm
            serviceName="Реставрацию сколов и царапин"
            source="scratch_repair_page"
            title="Фото повреждения"
            description="1–4 фото при хорошем освещении. Сделайте общий кадр детали и крупный план повреждения."
          />
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16">
        <div className="container-custom max-w-3xl">
          <div className="text-center mb-12">
            <span className="inline-block text-accent font-medium text-sm uppercase tracking-[0.2em] mb-4">Вопросы и ответы</span>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Часто спрашивают</h2>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="bg-bg-element rounded-xl p-5 border border-white/5"
              >
                <h3 className="font-semibold mb-2 text-accent">{faq.question}</h3>
                <p className="text-text-secondary text-sm">{faq.answer}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-bg-secondary">
        <div className="container-custom text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">Готовы вернуть авто идеальный вид?</h2>
          <p className="text-text-secondary text-sm mb-8">
            Оставьте заявку — перезвоним, проконсультируем и запишем на удобное время
          </p>
          <button
            onClick={handleBooking}
            className="px-8 py-3 bg-accent hover:bg-accent-hover text-bg-primary rounded-xl transition-all font-medium hover:scale-105"
          >
            Записаться на реставрацию
          </button>
        </div>
      </section>
    </div>
  );
}