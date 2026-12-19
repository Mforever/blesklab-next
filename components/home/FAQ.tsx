// components/home/FAQ.tsx
'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import { useModalContext } from '@/contexts/ModalContext';

const faqs = [
  {
    id: 1,
    question: 'Сколько времени занимает полировка?',
    answer:
      'Полная полировка кузова занимает 1–2 дня в зависимости от состояния ЛКП и размера автомобиля. Предпродажная подготовка — 4–6 часов.',
  },
  {
    id: 2,
    question: 'Нужна ли предварительная запись?',
    answer:
      'Да, мы работаем строго по записи. Это гарантирует, что вашему автомобилю будет уделено достаточно времени и внимания.',
  },
  {
    id: 3,
    question: 'Как часто можно полировать автомобиль?',
    answer:
      'Рекомендуется не чаще 1–2 раз в год. При щадящей полировке заводского слоя лака хватает на весь срок службы автомобиля.',
  },
  {
    id: 4,
    question: 'Сколько держится керамическое покрытие?',
    answer:
      'Базовое покрытие — до 2 лет. С ежегодным обслуживанием — до 5 лет. Реальный срок зависит от условий эксплуатации и ухода.',
  },
  {
    id: 5,
    question: 'Защищает ли керамика от сколов?',
    answer:
      'От мелких царапин и потёртостей — да. Но от серьёзных сколов камнями защитит только бронирование полиуретановой плёнкой (PPF).',
  },
  {
    id: 6,
    question: 'Сколько служит защитная плёнка?',
    answer:
      'Качественная полиуретановая плёнка служит 5–7 лет. Она не желтеет, не трескается и сохраняет свойства самовосстановления.',
  },
  {
    id: 7,
    question: 'Когда можно мыть автомобиль после нанесения керамики?',
    answer:
      'Первые 10–12 часов после нанесения — полная кристаллизация состава, мыть нельзя. В первую неделю — только сухая уборка без воды. После 7 дней — разрешена бесконтактная мойка.',
  },
];

export default function FAQ() {
  const [openId, setOpenId] = useState<number | null>(null);
  const { openModal } = useModalContext();

  const toggle = (id: number) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <section className="section-surface bg-bg-primary py-16 sm:py-20">
      <div className="container-custom max-w-3xl">
        <Reveal className="mb-12">
          <div className="text-center">
            <span className="mb-4 inline-block text-sm font-medium uppercase tracking-[0.2em] text-accent">
              Вопросы и ответы
            </span>
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">Часто спрашивают</h2>
            <p className="text-text-secondary">
              Собрали ответы на самые популярные вопросы клиентов
            </p>
          </div>
        </Reveal>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openId === faq.id;

            return (
              <Reveal key={faq.id} delay={index * 0.035} y={12}>
                <div
                  className={`overflow-hidden rounded-xl border bg-bg-element transition-all duration-300 ${
                    isOpen ? 'border-accent/30 shadow-[0_12px_35px_rgba(0,0,0,0.25)]' : 'border-white/5 hover:border-accent/20'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggle(faq.id)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-white/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/70"
                    aria-expanded={isOpen}
                  >
                    <span className={`pr-4 text-sm font-medium transition-colors ${isOpen ? 'text-accent' : ''}`}>
                      {faq.question}
                    </span>
                    <Icon
                      name={isOpen ? 'FaChevronUp' : 'FaChevronDown'}
                      className={`w-4 h-4 shrink-0 text-accent transition-transform duration-300 ${isOpen ? 'rotate-180' : ''
                        }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-white/5 px-6 pb-5 pt-4 text-sm leading-relaxed text-text-secondary">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="mt-8 text-center" delay={0.1}>
          <button
            type="button"
            onClick={() => openModal({ serviceType: 'general', serviceName: 'консультацию' })}
            className="group inline-flex items-center gap-2 rounded-md text-sm text-text-secondary transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
          >
            Остались вопросы? Задайте их нам
            <Icon name="FaArrowRight" className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
          </button>
        </Reveal>
      </div>
    </section>
  );
}