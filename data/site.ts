// Единый источник контактных данных и реквизитов сайта.
// Используется в шапке, подвале, контактах, JSON-LD, политике и т.д.

export const SITE = {
  name: 'Лаборатория блеска',
  legalName: 'ИП Руденко Дмитрий Сергеевич',
  inn: '550608187157',
  url: 'https://blesklab.ru',
  email: 'mforever040@gmail.com',
  phoneDisplay: '+7 (962) 055-58-58',
  phoneHref: 'tel:+79620555858',
  phoneRaw: '+79620555858',
  addressFull: 'Омск, ул. Индустриальная, 5Б',
  addressStreet: 'ул. Индустриальная, 5Б',
  addressCity: 'Омск',
  hours: 'Ежедневно 10:00 – 20:00',
  hoursShort: 'Ежедневно 10:00–20:00',
  telegram: 'https://t.me/rudenko_ds',
  telegramHandle: '@rudenko_ds',
  coords: { lat: 54.9624, lng: 73.4361 },
  yandexMapOrgId: '224582731097',
  socials: [
    { name: 'Telegram', icon: 'FaTelegram', url: 'https://t.me/rudenko_ds' },
    { name: 'VK Видео', icon: 'FaVk', url: 'https://vkvideo.ru/@labofgloss' },
    { name: 'Instagram', icon: 'FaInstagram', url: 'https://instagram.com/labofgloss' },
  ],
} as const;
