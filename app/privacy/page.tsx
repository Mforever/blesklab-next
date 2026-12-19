// app/privacy/page.tsx
import type { Metadata } from 'next';
import SectionHeading from '@/components/ui/SectionHeading';
import { getSiteSettings } from '@/lib/content/repository';

export const metadata: Metadata = {
  title: 'Политика конфиденциальности',
  description:
    'Политика обработки персональных данных ИП Руденко Д.С. Соблюдение 152-ФЗ «О персональных данных».',
  robots: {
    index: false,
    follow: true,
  },
  alternates: {
    canonical: 'https://blesklab.ru/privacy',
  },
};

export default function PrivacyPage() {
  const site = getSiteSettings();

  return (
    <div className="page-shell">
      <div className="container-custom mx-auto max-w-4xl">
        <SectionHeading
          as="h1"
          size="page"
          title="Политика конфиденциальности"
          description="Дата последнего обновления: 31 мая 2026 г."
          className="mb-10 sm:mb-12"
        />

        <div className="space-y-4 sm:space-y-6">
          <section className="card-base p-6 sm:p-8">
            <h2 className="mb-4 text-xl font-bold text-accent sm:text-2xl">
              1. Общие положения
            </h2>
            <p className="mb-4 text-sm leading-relaxed text-text-secondary sm:text-base">
              Настоящая политика обработки персональных данных составлена в соответствии с
              требованиями Федерального закона от 27.07.2006 №152-ФЗ «О персональных данных» и
              определяет порядок обработки персональных данных и меры по обеспечению безопасности
              персональных данных, предпринимаемые ИП Руденко Д.С. (далее — Оператор).
            </p>
            <p className="text-sm leading-relaxed text-text-secondary sm:text-base">
              Оператор ставит своей важнейшей целью и условием осуществления своей деятельности
              соблюдение прав и свобод человека и гражданина при обработке его персональных данных,
              в том числе защиты прав на неприкосновенность частной жизни, личную и семейную тайну.
            </p>
          </section>

          <section className="card-base p-6 sm:p-8">
            <h2 className="mb-4 text-xl font-bold text-accent sm:text-2xl">
              2. Какие данные мы собираем
            </h2>
            <ul className="list-disc space-y-2 pl-6 text-sm text-text-secondary sm:text-base">
              <li>Имя, фамилия, отчество</li>
              <li>Номер контактного телефона</li>
              <li>Адрес электронной почты</li>
              <li>Марка и модель автомобиля</li>
              <li>IP-адрес и данные о местоположении</li>
              <li>Файлы cookie</li>
            </ul>
          </section>

          <section className="card-base p-6 sm:p-8">
            <h2 className="mb-4 text-xl font-bold text-accent sm:text-2xl">
              3. Цели обработки данных
            </h2>
            <ul className="list-disc space-y-2 pl-6 text-sm text-text-secondary sm:text-base">
              <li>Заключение и исполнение договоров</li>
              <li>Обратная связь с клиентами</li>
              <li>Предоставление консультаций</li>
              <li>Анализ посещаемости сайта</li>
              <li>Повышение качества услуг</li>
            </ul>
          </section>

          <section className="card-base p-6 sm:p-8">
            <h2 className="mb-4 text-xl font-bold text-accent sm:text-2xl">
              4. Контакты
            </h2>
            <div className="space-y-2 text-sm text-text-secondary sm:text-base">
              <p>
                <strong className="text-text-primary">Индивидуальный предприниматель:</strong> {site.legalName}
              </p>
              <p>
                <strong className="text-text-primary">Адрес:</strong> {site.addressFull}
              </p>
              <p>
                <strong className="text-text-primary">Телефон:</strong>{' '}
                <a href={`tel:${site.phoneRaw}`} className="rounded text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70">
                  {site.phoneDisplay}
                </a>
              </p>
              <p>
                <strong className="text-text-primary">Email:</strong>{' '}
                <a href={`mailto:${site.email}`} className="rounded text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70">
                  {site.email}
                </a>
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
