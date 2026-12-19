// components/home/Advantages.tsx
import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';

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
          <div className="text-center">
            <span className="mb-3 inline-block text-xs font-medium uppercase tracking-[0.15em] text-accent sm:text-sm sm:tracking-[0.2em]">
              Наш подход
            </span>
            <h2 className="text-2xl font-bold sm:text-3xl md:text-4xl">Почему мы</h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {advantages.map((adv, index) => (
            <Reveal key={adv.title} delay={index * 0.07} className="h-full">
              <div className="group h-full rounded-2xl border border-white/5 bg-bg-element/80 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-accent/30 hover:bg-bg-element hover:shadow-[0_16px_40px_rgba(0,0,0,0.3),0_0_24px_rgba(145,203,125,0.08)] sm:p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent/10 bg-accent/10 text-accent transition-colors duration-300 group-hover:bg-accent/20">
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
