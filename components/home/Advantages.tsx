// components/home/Advantages.tsx
import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';

const advantages = [
  {
    icon: 'FaMedal',
    title: 'Работаем с 2016 года',
    description:
      'Начинали с обучения у лучших мастеров России. Постоянно повышаем квалификацию, тестируем новые технологии.',
  },
  {
    icon: 'FaClock',
    title: 'Соблюдаем сроки',
    description: 'Сдаём автомобиль точно в оговоренное время, без задержек и переносов.',
  },
  {
    icon: 'FaMagic',
    title: 'Профессиональное оборудование',
    description:
      'Эксцентриковые машинки RUPES, пасты Koch Chemie и Farecla — только то, чем пользуемся сами.',
  },
  {
    icon: 'FaShieldAlt',
    title: 'Гарантия, качество',
    description: 'Отвечаем за результат. Если что-то не устроит — исправим за свой счёт.',
  },
];

export default function Advantages() {
  return (
    <section className="section-surface bg-bg-primary py-16 sm:py-20">
      <div className="container-custom">
        <Reveal className="mb-10 sm:mb-12">
          <SectionHeading eyebrow="Наш подход" title="Почему мы" />
        </Reveal>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {advantages.map((adv, index) => (
            <Reveal key={adv.title} delay={index * 0.07} className="h-full">
              <div className="group card-base card-interactive h-full p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div className="icon-tile">
                    <Icon name={adv.icon} className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-semibold tracking-[0.2em] text-white/20 transition-colors group-hover:text-accent/40">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mb-2 text-sm font-semibold transition-colors group-hover:text-accent">
                  {adv.title}
                </h3>
                <p className="text-xs leading-relaxed text-text-secondary">{adv.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
