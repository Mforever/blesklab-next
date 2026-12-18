// app/pdr/PdrPageClient.tsx
'use client';

import { motion } from 'framer-motion';
import Icon from '@/components/ui/Icon';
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
                Беспокрасочное удаление вмятин в Омске
              </h1>
              <p className="text-text-secondary text-lg mb-8">
                PDR (Paintless Dent Repair) — убираем вмятины без покраски и шпатлёвки. Сохраняем заводской лак и внешний вид автомобиля.
              </p>
              <div className="flex flex-wrap gap-4">
                <a
                  href="#pdr-estimate"
                  className="inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-all duration-300 px-8 py-4 text-lg bg-accent hover:bg-accent-hover text-bg-primary hover:scale-105 hover:shadow-lg hover:shadow-accent/25"
                >
                  Оценить по фото
                </a>
                <button
                  type="button"
                  onClick={handleBooking}
                  className="inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-all duration-300 px-8 py-4 text-lg border-2 border-accent text-accent hover:bg-accent hover:text-bg-primary"
                >
                  Записаться
                </button>
              </div>
            </div>

            <div className="relative rounded-2xl overflow-hidden shadow-2xl aspect-video bg-gradient-to-br from-bg-element via-bg-secondary to-black border border-white/10 flex items-center justify-center">
              <div className="text-center px-6">
                <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                  <Icon name="FaMagic" className="text-accent text-3xl" />
                </div>
                <p className="text-2xl font-bold mb-2">PDR</p>
                <p className="text-text-secondary text-sm max-w-xs mx-auto">
                  Металл возвращается в форму — лак остаётся заводским
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {promos.length > 0 && (
        <section className="py-6">
          <PromoBanner promotions={promos} />
        </section>
      )}

      {/* Что такое PDR */}
      <section className="py-16 bg-bg-secondary">
        <div className="container-custom max-w-4xl">
          <div className="text-center mb-10">
            <span className="inline-block text-accent font-medium text-sm uppercase tracking-[0.2em] mb-4">Технология</span>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Что такое PDR</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { icon: 'FaShieldAlt', title: 'Заводское ЛКП', text: 'Не красим и не шпатлюем — заводской лак остаётся нетронутым.' },
              { icon: 'FaClock', title: 'Быстро', text: 'Часто ремонт занимает от 30 минут до пары часов, без сушки и покраски.' },
              { icon: 'FaGem', title: 'Сохраняет цену', text: 'Автомобиль с заводской краской ценится выше при продаже.' },
            ].map((item, index) => (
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
                <p className="text-text-secondary text-sm">{item.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Когда подходит / когда нет */}
      <section className="py-16">
        <div className="container-custom">
          <div className="text-center mb-12">
            <span className="inline-block text-accent font-medium text-sm uppercase tracking-[0.2em] mb-4">Показания</span>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Когда подходит PDR</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
            {suitable.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-bg-element rounded-xl p-6 text-center border border-white/5"
              >
                <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icon name={item.icon} className="text-accent text-xl" />
                </div>
                <h3 className="font-semibold mb-2">{item.title}</h3>
                <p className="text-text-secondary text-sm">{item.description}</p>
              </motion.div>
            ))}
          </div>
          <div className="max-w-3xl mx-auto bg-bg-element rounded-2xl p-6 border border-yellow-500/20">
            <div className="flex items-start gap-3">
              <Icon name="FaExclamationTriangle" className="text-yellow-500 text-xl mt-0.5 shrink-0" />
              <div>
                <h3 className="font-semibold mb-3">Когда без покраски не обойтись</h3>
                <ul className="grid sm:grid-cols-2 gap-2">
                  {notSuitable.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-text-secondary">
                      <span className="text-yellow-500/80 mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* До/После */}
      {beforeAfterItems.length > 0 && (
        <section className="py-16 bg-bg-secondary">
          <div className="container-custom">
            <div className="text-center mb-8 sm:mb-10">
              <span className="inline-block text-accent font-medium text-sm uppercase tracking-[0.2em] mb-4">Результат</span>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">До / После</h2>
              <p className="text-text-secondary text-sm">Передвигайте ползунок, чтобы увидеть разницу</p>
            </div>
            <BeforeAfterSlider items={beforeAfterItems} />
          </div>
        </section>
      )}

      {/* Процесс */}
      <section className={`py-16 ${beforeAfterItems.length > 0 ? '' : 'bg-bg-secondary'}`}>
        <div className="container-custom">
          <div className="text-center mb-12">
            <span className="inline-block text-accent font-medium text-sm uppercase tracking-[0.2em] mb-4">Процесс</span>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Как проходит ремонт</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
      <section className={`py-16 ${beforeAfterItems.length > 0 ? 'bg-bg-secondary' : ''}`}>
        <div className="container-custom">
          <div className="text-center mb-12">
            <span className="inline-block text-accent font-medium text-sm uppercase tracking-[0.2em] mb-4">Цены</span>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">{pdrPrices.title}</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {pdrPrices.items.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="bg-bg-element rounded-xl p-5 text-center border border-white/5"
              >
                <h3 className="text-sm font-semibold mb-1">{item.name}</h3>
                <p className="text-text-secondary/50 text-[11px] mb-3 min-h-[32px]">{item.description}</p>
                <p className="text-accent font-bold text-xl">
                  от {item.priceFrom.toLocaleString('ru-RU')} ₽
                </p>
              </motion.div>
            ))}
          </div>
          {pdrPrices.note && (
            <p className="text-center mt-6 text-text-secondary/60 text-xs max-w-2xl mx-auto">{pdrPrices.note}</p>
          )}
        </div>
      </section>

      {/* Оценка по фото */}
      <section id="pdr-estimate" className="py-16 scroll-mt-28">
        <div className="container-custom max-w-2xl">
          <div className="text-center mb-8">
            <span className="inline-block text-accent font-medium text-sm uppercase tracking-[0.2em] mb-4">Быстрая оценка</span>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Оценим ремонт по фото</h2>
            <p className="text-text-secondary max-w-2xl mx-auto">
              Пришлите фото вмятины — мастер посмотрит и перезвонит с ориентировочной стоимостью и временем работ.
            </p>
          </div>
          <PhotoEstimateForm
            serviceName="Беспокрасочное удаление вмятин (PDR)"
            source="pdr_page"
            title="Фото вмятины"
            description="1–4 фото при хорошем освещении. Видео или дополнительные вопросы можно отправить в Telegram."
          />
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-bg-secondary">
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
      <section className="py-16">
        <div className="container-custom text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">Есть вмятина на кузове?</h2>
          <p className="text-text-secondary text-sm mb-8">
            Оставьте заявку или пришлите фото — перезвоним, проконсультируем и запишем на удобное время
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <a
              href="#pdr-estimate"
              className="px-8 py-3 bg-accent hover:bg-accent-hover text-bg-primary rounded-xl transition-all font-medium hover:scale-105"
            >
              Оценить по фото
            </a>
            <button
              type="button"
              onClick={handleBooking}
              className="px-8 py-3 border border-accent text-accent hover:bg-accent hover:text-bg-primary rounded-xl transition-all font-medium"
            >
              Записаться
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
