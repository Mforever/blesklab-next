'use client';

import { useEffect, useState } from 'react';
import {
  Field,
  ImageRefField,
  ImageUrlField,
  Notice,
  PageHeader,
  Panel,
  btnDanger,
  btnPrimary,
  btnSecondary,
  inputClass,
  labelClass,
} from '@/components/admin/ui';
import { getSiteSettingsAdmin, saveSiteSettingsAdmin } from '@/lib/admin/client';
import { getSiteMedia, SERVICE_MEDIA_KEYS } from '@/lib/content/site-media';
import type {
  CeramicPrice,
  HydrophobicPrice,
  PdrPrice,
  PolishPrice,
  PpfPrice,
  ScratchRepairPrice,
  ServiceMedia,
  ServiceMediaKey,
  SiteMedia,
  SiteSettings,
} from '@/lib/content/schemas';

type Tab = 'contacts' | 'socials' | 'media' | 'polish' | 'ceramic' | 'hydrophobic' | 'ppf' | 'pdr' | 'scratch_repair';

const TABS: { id: Tab; label: string }[] = [
  { id: 'contacts', label: 'Контакты и реквизиты' },
  { id: 'socials', label: 'Соцсети и Instagram' },
  { id: 'media', label: 'Медиа' },
  { id: 'polish', label: 'Цены: полировка' },
  { id: 'ceramic', label: 'Цены: керамика' },
  { id: 'hydrophobic', label: 'Цены: антидождь' },
  { id: 'ppf', label: 'Цены: бронирование PPF' },
  { id: 'pdr', label: 'Цены: PDR' },
  { id: 'scratch_repair', label: 'Цены: реставрация' },
];

const SERVICE_MEDIA_TITLES: Record<ServiceMediaKey, string> = {
  polish: 'Полировка кузова',
  ceramic: 'Керамическое покрытие',
  ppf: 'Бронирование плёнкой',
  scratch_repair: 'Реставрация сколов и царапин',
  pdr: 'PDR — удаление вмятин',
};

export default function AdminSettingsPage() {
  const [site, setSite] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [tab, setTab] = useState<Tab>('contacts');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const settings = await getSiteSettingsAdmin();
        if (active) setSite(settings);
      } catch (e) {
        if (active) setError((e as Error).message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const patch = (partial: Partial<SiteSettings>) => {
    setSite((prev) => (prev ? { ...prev, ...partial } : prev));
  };

  const patchPolish = (updater: (p: PolishPrice) => PolishPrice) => {
    setSite((prev) => (prev ? { ...prev, prices: { ...prev.prices, polish: updater(prev.prices.polish) } } : prev));
  };
  const patchCeramic = (updater: (p: CeramicPrice) => CeramicPrice) => {
    setSite((prev) => (prev ? { ...prev, prices: { ...prev.prices, ceramic: updater(prev.prices.ceramic) } } : prev));
  };
  const patchHydrophobic = (updater: (p: HydrophobicPrice) => HydrophobicPrice) => {
    setSite((prev) =>
      prev
        ? { ...prev, prices: { ...prev.prices, hydrophobic: updater(prev.prices.hydrophobic) } }
        : prev
    );
  };
  const patchPpf = (updater: (p: PpfPrice) => PpfPrice) => {
    setSite((prev) => (prev ? { ...prev, prices: { ...prev.prices, ppf: updater(prev.prices.ppf) } } : prev));
  };
  const patchPdr = (updater: (p: PdrPrice) => PdrPrice) => {
    setSite((prev) => (prev ? { ...prev, prices: { ...prev.prices, pdr: updater(prev.prices.pdr) } } : prev));
  };
  const patchScratchRepair = (updater: (p: ScratchRepairPrice) => ScratchRepairPrice) => {
    setSite((prev) =>
      prev
        ? { ...prev, prices: { ...prev.prices, scratch_repair: updater(prev.prices.scratch_repair) } }
        : prev
    );
  };

  const patchMedia = (updater: (m: SiteMedia) => SiteMedia) => {
    setSite((prev) => (prev ? { ...prev, media: updater(getSiteMedia(prev.media)) } : prev));
  };

  const patchServiceMedia = (key: ServiceMediaKey, updater: (m: ServiceMedia) => ServiceMedia) => {
    patchMedia((m) => ({
      ...m,
      services: { ...m.services, [key]: updater(m.services[key]) },
    }));
  };

  const handleSave = async () => {
    if (!site || saving) return;
    setError('');
    setNotice('');
    setSaving(true);
    try {
      const result = await saveSiteSettingsAdmin(site);
      setSite(result.settings);
      setNotice(`Настройки сохранены. ${result.deploy.message}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-text-secondary text-sm">Загрузка...</p>;
  }

  if (!site) {
    return <Notice type="error">{error || 'Не удалось загрузить настройки'}</Notice>;
  }

  const ppfCategories = Object.entries(site.prices.ppf.categories || {});
  const media = getSiteMedia(site.media);

  return (
    <div>
      <PageHeader
        title="Настройки сайта"
        subtitle="Контакты, соцсети, реквизиты и цены услуг"
        actions={
          <button type="button" className={btnPrimary} onClick={() => void handleSave()} disabled={saving}>
            {saving ? 'Сохранение...' : 'Сохранить настройки'}
          </button>
        }
      />

      <div className="space-y-4">
        {error && <Notice type="error">{error}</Notice>}
        {notice && <Notice type="success">{notice}</Notice>}

        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm transition-colors ${tab === t.id
                ? 'bg-accent text-bg-primary font-medium'
                : 'bg-bg-element text-text-secondary hover:text-accent border border-white/10'
                }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'contacts' && (
          <div className="space-y-4">
            <Panel className="space-y-4">
              <h2 className="font-semibold">Основное</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Название студии">
                  <input className={inputClass} value={site.name} onChange={(e) => patch({ name: e.target.value })} />
                </Field>
                <Field label="Юридическое лицо">
                  <input className={inputClass} value={site.legalName} onChange={(e) => patch({ legalName: e.target.value })} />
                </Field>
                <Field label="ИНН">
                  <input className={inputClass} value={site.inn} onChange={(e) => patch({ inn: e.target.value })} />
                </Field>
                <Field label="Адрес сайта (URL)">
                  <input className={inputClass} value={site.url} onChange={(e) => patch({ url: e.target.value })} />
                </Field>
                <Field label="Email">
                  <input className={inputClass} value={site.email} onChange={(e) => patch({ email: e.target.value })} />
                </Field>
              </div>
            </Panel>

            <Panel className="space-y-4">
              <h2 className="font-semibold">Телефон, адрес и часы работы</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Телефон для отображения">
                  <input className={inputClass} value={site.phoneDisplay} onChange={(e) => patch({ phoneDisplay: e.target.value })} />
                </Field>
                <Field label="Телефон для ссылки tel:" hint="Например +79620555858">
                  <input className={inputClass} value={site.phoneRaw} onChange={(e) => patch({ phoneRaw: e.target.value })} />
                </Field>
                <Field label="Полный адрес">
                  <input className={inputClass} value={site.addressFull} onChange={(e) => patch({ addressFull: e.target.value })} />
                </Field>
                <Field label="Улица и дом">
                  <input className={inputClass} value={site.addressStreet} onChange={(e) => patch({ addressStreet: e.target.value })} />
                </Field>
                <Field label="Город">
                  <input className={inputClass} value={site.addressCity} onChange={(e) => patch({ addressCity: e.target.value })} />
                </Field>
                <Field label="Часы работы (полные)">
                  <input className={inputClass} value={site.hours} onChange={(e) => patch({ hours: e.target.value })} />
                </Field>
                <Field label="Часы работы (кратко)">
                  <input className={inputClass} value={site.hoursShort} onChange={(e) => patch({ hoursShort: e.target.value })} />
                </Field>
              </div>
            </Panel>

            <Panel className="space-y-4">
              <h2 className="font-semibold">Карта и внешние площадки</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Широта (lat)">
                  <input
                    type="number"
                    step="any"
                    className={inputClass}
                    value={site.coords.lat}
                    onChange={(e) => patch({ coords: { ...site.coords, lat: Number(e.target.value) || 0 } })}
                  />
                </Field>
                <Field label="Долгота (lng)">
                  <input
                    type="number"
                    step="any"
                    className={inputClass}
                    value={site.coords.lng}
                    onChange={(e) => patch({ coords: { ...site.coords, lng: Number(e.target.value) || 0 } })}
                  />
                </Field>
                <Field label="ID организации в Яндекс.Картах">
                  <input
                    className={inputClass}
                    value={site.yandexMapOrgId}
                    onChange={(e) => patch({ yandexMapOrgId: e.target.value })}
                  />
                </Field>
                <Field label="Ссылка на отзывы Яндекс.Карт">
                  <input
                    className={inputClass}
                    value={site.yandexReviewsUrl || ''}
                    onChange={(e) => patch({ yandexReviewsUrl: e.target.value })}
                  />
                </Field>
                <Field label="Ссылка на отзывы 2ГИС">
                  <input
                    className={inputClass}
                    value={site.twogisUrl || ''}
                    onChange={(e) => patch({ twogisUrl: e.target.value })}
                  />
                </Field>
              </div>
            </Panel>
          </div>
        )}

        {tab === 'socials' && (
          <div className="space-y-4">
            <Panel className="space-y-4">
              <h2 className="font-semibold">Основные ссылки</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Telegram (ссылка)">
                  <input className={inputClass} value={site.telegram} onChange={(e) => patch({ telegram: e.target.value })} />
                </Field>
                <Field label="Telegram (ник)">
                  <input className={inputClass} value={site.telegramHandle} onChange={(e) => patch({ telegramHandle: e.target.value })} />
                </Field>
                <Field label="Instagram (ссылка)" hint="Используется в контактах, футере и рекламных материалах">
                  <input className={inputClass} value={site.instagram} onChange={(e) => patch({ instagram: e.target.value })} />
                </Field>
                <Field label="Instagram (ник)">
                  <input className={inputClass} value={site.instagramHandle} onChange={(e) => patch({ instagramHandle: e.target.value })} />
                </Field>
                <Field label="VK Видео (ссылка)">
                  <input className={inputClass} value={site.vkVideo} onChange={(e) => patch({ vkVideo: e.target.value })} />
                </Field>
              </div>
            </Panel>

            <Panel className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Иконки соцсетей (футер и контакты)</h2>
                <button
                  type="button"
                  className={btnSecondary}
                  onClick={() =>
                    patch({
                      socials: [...site.socials, { name: 'Новая соцсеть', icon: 'FaLink', url: 'https://' }],
                    })
                  }
                >
                  + Добавить соцсеть
                </button>
              </div>
              <p className="text-[11px] text-text-secondary/50">
                Иконка — имя из react-icons (например FaTelegram, FaInstagram, FaVk, FaWhatsapp, FaLink).
              </p>
              {site.socials.map((social, index) => (
                <div key={index} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_2fr_auto] gap-2 items-end bg-bg-secondary p-3 rounded-xl border border-white/10">
                  <div>
                    <label className={labelClass}>Название</label>
                    <input
                      className={inputClass}
                      value={social.name}
                      onChange={(e) =>
                        patch({ socials: site.socials.map((s, i) => (i === index ? { ...s, name: e.target.value } : s)) })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Иконка</label>
                    <input
                      className={inputClass}
                      value={social.icon}
                      onChange={(e) =>
                        patch({ socials: site.socials.map((s, i) => (i === index ? { ...s, icon: e.target.value } : s)) })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Ссылка</label>
                    <input
                      className={inputClass}
                      value={social.url}
                      onChange={(e) =>
                        patch({ socials: site.socials.map((s, i) => (i === index ? { ...s, url: e.target.value } : s)) })
                      }
                    />
                  </div>
                  <button
                    type="button"
                    className={btnDanger}
                    onClick={() => patch({ socials: site.socials.filter((_, i) => i !== index) })}
                  >
                    Удалить
                  </button>
                </div>
              ))}
            </Panel>
          </div>
        )}

        {tab === 'media' && (
          <div className="space-y-4">
            <Panel className="space-y-4">
              <h2 className="font-semibold">Hero (главный экран)</h2>
              <ImageRefField
                label="Фоновое изображение Hero"
                value={media.hero.image}
                onChange={(image) => patchMedia((m) => ({ ...m, hero: { ...m.hero, image } }))}
                folder="site"
                preset="hero"
                hint="Формат 16:9. При загрузке автоматически обрезается под 1920×1080 и сохраняется в WebP."
              />
              <Field
                label="Ссылка на VK-видео (необязательно)"
                hint="Если задана — на фоне Hero вместо фото проигрывается видео (автозапуск, зацикливание, без звука)."
              >
                <input
                  className={inputClass}
                  value={media.hero.video}
                  onChange={(e) => patchMedia((m) => ({ ...m, hero: { ...m.hero, video: e.target.value } }))}
                  placeholder="https://vkvideo.ru/video_ext.php?oid=...&id=...&hash=..."
                />
              </Field>
            </Panel>

            <Panel className="space-y-4">
              <h2 className="font-semibold">Превью для соцсетей (Open Graph)</h2>
              <ImageUrlField
                label="OG-изображение"
                value={media.ogImage}
                onChange={(ogImage) => patchMedia((m) => ({ ...m, ogImage }))}
                folder="site"
                preset="og"
                hint="Формат 1200×630. Используется в анонсах в соцсетях, мессенджерах и на странице «Советы»."
              />
            </Panel>

            <Panel className="space-y-4">
              <h2 className="font-semibold">Услуги: обложки на главной и видео на страницах</h2>
              <p className="text-[11px] text-text-secondary/50">
                Обложки автоматически приводятся к формату 16:10 (1200×750, WebP). Видео — ссылка на VK Видео
                (video_ext.php); пустое поле скрывает плеер на странице услуги.
              </p>
              {SERVICE_MEDIA_KEYS.map((key) => {
                const svc = media.services[key];
                return (
                  <div key={key} className="space-y-4 bg-bg-secondary p-3 sm:p-4 rounded-xl border border-white/10">
                    <h3 className="font-semibold text-sm">{SERVICE_MEDIA_TITLES[key]}</h3>
                    <ImageRefField
                      label="Обложка услуги на главной"
                      value={svc.image}
                      onChange={(image) => patchServiceMedia(key, (m) => ({ ...m, image }))}
                      folder="site"
                      preset="service"
                    />
                    <Field label="Ссылка на VK-видео для страницы услуги">
                      <input
                        className={inputClass}
                        value={svc.video}
                        onChange={(e) => patchServiceMedia(key, (m) => ({ ...m, video: e.target.value }))}
                        placeholder="https://vkvideo.ru/video_ext.php?oid=...&id=...&hash=..."
                      />
                    </Field>
                    {(key === 'ceramic' || key === 'ppf') && (
                      <ImageRefField
                        label="Доп. фото в блоке «Видео» на странице услуги"
                        value={svc.extraImage ?? { src: '', alt: '' }}
                        onChange={(extraImage) =>
                          patchServiceMedia(key, (m) => ({
                            ...m,
                            extraImage: extraImage.src.trim() ? extraImage : undefined,
                          }))
                        }
                        folder="site"
                        preset="service"
                      />
                    )}
                  </div>
                );
              })}
            </Panel>
          </div>
        )}

        {tab === 'polish' && (
          <div className="space-y-4">
            <Panel className="space-y-4">
              <Field label="Заголовок раздела цен">
                <input
                  className={inputClass}
                  value={site.prices.polish.title}
                  onChange={(e) => patchPolish((p) => ({ ...p, title: e.target.value }))}
                />
              </Field>
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Классы автомобилей</h2>
                <button
                  type="button"
                  className={btnSecondary}
                  onClick={() =>
                    patchPolish((p) => ({
                      ...p,
                      classes: [...p.classes, { id: `class-${p.classes.length + 1}`, name: '', examples: '', price: 0 }],
                    }))
                  }
                >
                  + Добавить класс
                </button>
              </div>
              {site.prices.polish.classes.map((cls, index) => (
                <div key={index} className="grid grid-cols-1 sm:grid-cols-[1fr_1.5fr_110px_auto] gap-2 items-end bg-bg-secondary p-3 rounded-xl border border-white/10">
                  <div>
                    <label className={labelClass}>ID</label>
                    <input
                      className={inputClass}
                      value={cls.id}
                      onChange={(e) =>
                        patchPolish((p) => ({
                          ...p,
                          classes: p.classes.map((c, i) => (i === index ? { ...c, id: e.target.value } : c)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Название</label>
                    <input
                      className={inputClass}
                      value={cls.name}
                      onChange={(e) =>
                        patchPolish((p) => ({
                          ...p,
                          classes: p.classes.map((c, i) => (i === index ? { ...c, name: e.target.value } : c)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Цена, ₽</label>
                    <input
                      type="number"
                      min={0}
                      className={inputClass}
                      value={cls.price}
                      onChange={(e) =>
                        patchPolish((p) => ({
                          ...p,
                          classes: p.classes.map((c, i) => (i === index ? { ...c, price: Number(e.target.value) || 0 } : c)),
                        }))
                      }
                    />
                  </div>
                  <button
                    type="button"
                    className={btnDanger}
                    onClick={() => patchPolish((p) => ({ ...p, classes: p.classes.filter((_, i) => i !== index) }))}
                  >
                    Убрать
                  </button>
                  <div className="sm:col-span-4">
                    <label className={labelClass}>Примеры автомобилей</label>
                    <input
                      className={inputClass}
                      value={cls.examples}
                      onChange={(e) =>
                        patchPolish((p) => ({
                          ...p,
                          classes: p.classes.map((c, i) => (i === index ? { ...c, examples: e.target.value } : c)),
                        }))
                      }
                    />
                  </div>
                </div>
              ))}
            </Panel>

            <Panel className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Дополнительные услуги</h2>
                <button
                  type="button"
                  className={btnSecondary}
                  onClick={() =>
                    patchPolish((p) => ({
                      ...p,
                      additional: [...p.additional, { name: '', price: 0, description: '' }],
                    }))
                  }
                >
                  + Добавить услугу
                </button>
              </div>
              {site.prices.polish.additional.map((item, index) => (
                <div key={index} className="grid grid-cols-1 sm:grid-cols-[1.2fr_1.5fr_110px_auto] gap-2 items-end bg-bg-secondary p-3 rounded-xl border border-white/10">
                  <div>
                    <label className={labelClass}>Название</label>
                    <input
                      className={inputClass}
                      value={item.name}
                      onChange={(e) =>
                        patchPolish((p) => ({
                          ...p,
                          additional: p.additional.map((a, i) => (i === index ? { ...a, name: e.target.value } : a)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Описание</label>
                    <input
                      className={inputClass}
                      value={item.description}
                      onChange={(e) =>
                        patchPolish((p) => ({
                          ...p,
                          additional: p.additional.map((a, i) => (i === index ? { ...a, description: e.target.value } : a)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Цена, ₽</label>
                    <input
                      type="number"
                      min={0}
                      className={inputClass}
                      value={item.price}
                      onChange={(e) =>
                        patchPolish((p) => ({
                          ...p,
                          additional: p.additional.map((a, i) => (i === index ? { ...a, price: Number(e.target.value) || 0 } : a)),
                        }))
                      }
                    />
                  </div>
                  <button
                    type="button"
                    className={btnDanger}
                    onClick={() => patchPolish((p) => ({ ...p, additional: p.additional.filter((_, i) => i !== index) }))}
                  >
                    Убрать
                  </button>
                </div>
              ))}
            </Panel>

            <Panel className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Полировка отдельных элементов</h2>
                <button
                  type="button"
                  className={btnSecondary}
                  onClick={() =>
                    patchPolish((p) => ({
                      ...p,
                      elements: [...p.elements, { name: '', description: '', price: 0 }],
                    }))
                  }
                >
                  + Добавить элемент
                </button>
              </div>
              {site.prices.polish.elements.map((item, index) => (
                <div key={index} className="grid grid-cols-1 sm:grid-cols-[1fr_1.5fr_110px_auto] gap-2 items-end bg-bg-secondary p-3 rounded-xl border border-white/10">
                  <div>
                    <label className={labelClass}>Название</label>
                    <input
                      className={inputClass}
                      value={item.name}
                      onChange={(e) =>
                        patchPolish((p) => ({
                          ...p,
                          elements: p.elements.map((a, i) => (i === index ? { ...a, name: e.target.value } : a)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Описание</label>
                    <input
                      className={inputClass}
                      value={item.description}
                      onChange={(e) =>
                        patchPolish((p) => ({
                          ...p,
                          elements: p.elements.map((a, i) => (i === index ? { ...a, description: e.target.value } : a)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Цена, ₽</label>
                    <input
                      type="number"
                      min={0}
                      className={inputClass}
                      value={item.price}
                      onChange={(e) =>
                        patchPolish((p) => ({
                          ...p,
                          elements: p.elements.map((a, i) => (i === index ? { ...a, price: Number(e.target.value) || 0 } : a)),
                        }))
                      }
                    />
                  </div>
                  <button
                    type="button"
                    className={btnDanger}
                    onClick={() => patchPolish((p) => ({ ...p, elements: p.elements.filter((_, i) => i !== index) }))}
                  >
                    Убрать
                  </button>
                </div>
              ))}
            </Panel>
          </div>
        )}

        {tab === 'ceramic' && (
          <div className="space-y-4">
            <Panel className="space-y-4">
              <Field label="Заголовок раздела цен">
                <input
                  className={inputClass}
                  value={site.prices.ceramic.title}
                  onChange={(e) => patchCeramic((p) => ({ ...p, title: e.target.value }))}
                />
              </Field>
              <Field label="Примечание о скидке">
                <input
                  className={inputClass}
                  value={site.prices.ceramic.discountNote}
                  onChange={(e) => patchCeramic((p) => ({ ...p, discountNote: e.target.value }))}
                />
              </Field>
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Классы автомобилей и цены</h2>
                <button
                  type="button"
                  className={btnSecondary}
                  onClick={() =>
                    patchCeramic((p) => ({
                      ...p,
                      classes: [...p.classes, { id: `class-${p.classes.length + 1}`, name: '', examples: '', base: 0, premium: 0 }],
                    }))
                  }
                >
                  + Добавить класс
                </button>
              </div>
              {site.prices.ceramic.classes.map((cls, index) => (
                <div key={index} className="grid grid-cols-1 sm:grid-cols-[1fr_1.4fr_110px_110px_auto] gap-2 items-end bg-bg-secondary p-3 rounded-xl border border-white/10">
                  <div>
                    <label className={labelClass}>ID</label>
                    <input
                      className={inputClass}
                      value={cls.id}
                      onChange={(e) =>
                        patchCeramic((p) => ({
                          ...p,
                          classes: p.classes.map((c, i) => (i === index ? { ...c, id: e.target.value } : c)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Название</label>
                    <input
                      className={inputClass}
                      value={cls.name}
                      onChange={(e) =>
                        patchCeramic((p) => ({
                          ...p,
                          classes: p.classes.map((c, i) => (i === index ? { ...c, name: e.target.value } : c)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>База, ₽</label>
                    <input
                      type="number"
                      min={0}
                      className={inputClass}
                      value={cls.base}
                      onChange={(e) =>
                        patchCeramic((p) => ({
                          ...p,
                          classes: p.classes.map((c, i) => (i === index ? { ...c, base: Number(e.target.value) || 0 } : c)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Премиум, ₽</label>
                    <input
                      type="number"
                      min={0}
                      className={inputClass}
                      value={cls.premium}
                      onChange={(e) =>
                        patchCeramic((p) => ({
                          ...p,
                          classes: p.classes.map((c, i) => (i === index ? { ...c, premium: Number(e.target.value) || 0 } : c)),
                        }))
                      }
                    />
                  </div>
                  <button
                    type="button"
                    className={btnDanger}
                    onClick={() => patchCeramic((p) => ({ ...p, classes: p.classes.filter((_, i) => i !== index) }))}
                  >
                    Убрать
                  </button>
                  <div className="sm:col-span-5">
                    <label className={labelClass}>Примеры автомобилей</label>
                    <input
                      className={inputClass}
                      value={cls.examples}
                      onChange={(e) =>
                        patchCeramic((p) => ({
                          ...p,
                          classes: p.classes.map((c, i) => (i === index ? { ...c, examples: e.target.value } : c)),
                        }))
                      }
                    />
                  </div>
                </div>
              ))}
            </Panel>

            <Panel className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Типы покрытий</h2>
                <button
                  type="button"
                  className={btnSecondary}
                  onClick={() =>
                    patchCeramic((p) => ({
                      ...p,
                      types: [...p.types, { id: `type-${p.types.length + 1}`, name: '', description: '' }],
                    }))
                  }
                >
                  + Добавить тип
                </button>
              </div>
              <p className="text-[11px] text-text-secondary/50">
                Для калькулятора используются id <span className="text-accent">base</span> и <span className="text-accent">premium</span>.
              </p>
              {site.prices.ceramic.types.map((type, index) => (
                <div key={index} className="grid grid-cols-1 sm:grid-cols-[100px_1fr_1.5fr_auto] gap-2 items-end bg-bg-secondary p-3 rounded-xl border border-white/10">
                  <div>
                    <label className={labelClass}>ID</label>
                    <input
                      className={inputClass}
                      value={type.id}
                      onChange={(e) =>
                        patchCeramic((p) => ({
                          ...p,
                          types: p.types.map((t, i) => (i === index ? { ...t, id: e.target.value } : t)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Название</label>
                    <input
                      className={inputClass}
                      value={type.name}
                      onChange={(e) =>
                        patchCeramic((p) => ({
                          ...p,
                          types: p.types.map((t, i) => (i === index ? { ...t, name: e.target.value } : t)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Описание</label>
                    <input
                      className={inputClass}
                      value={type.description}
                      onChange={(e) =>
                        patchCeramic((p) => ({
                          ...p,
                          types: p.types.map((t, i) => (i === index ? { ...t, description: e.target.value } : t)),
                        }))
                      }
                    />
                  </div>
                  <button
                    type="button"
                    className={btnDanger}
                    onClick={() => patchCeramic((p) => ({ ...p, types: p.types.filter((_, i) => i !== index) }))}
                  >
                    Убрать
                  </button>
                </div>
              ))}
            </Panel>
          </div>
        )}

        {tab === 'hydrophobic' && (
          <div className="space-y-4">
            <Panel className="space-y-4">
              <Field label="Заголовок раздела цен">
                <input
                  className={inputClass}
                  value={site.prices.hydrophobic.title}
                  onChange={(e) => patchHydrophobic((p) => ({ ...p, title: e.target.value }))}
                />
              </Field>
              <Field label="Примечание под ценами">
                <textarea
                  className={inputClass}
                  rows={2}
                  value={site.prices.hydrophobic.note}
                  onChange={(e) => patchHydrophobic((p) => ({ ...p, note: e.target.value }))}
                />
              </Field>
            </Panel>

            <Panel className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Позиции и цены</h2>
                <button
                  type="button"
                  className={btnSecondary}
                  onClick={() =>
                    patchHydrophobic((p) => ({
                      ...p,
                      items: [
                        ...p.items,
                        { id: `item-${p.items.length + 1}`, name: '', description: '', price: 0 },
                      ],
                    }))
                  }
                >
                  + Добавить позицию
                </button>
              </div>
              {site.prices.hydrophobic.items.map((item, index) => (
                <div
                  key={index}
                  className="grid grid-cols-1 sm:grid-cols-[100px_1.2fr_1.5fr_110px_auto] gap-2 items-end bg-bg-secondary p-3 rounded-xl border border-white/10"
                >
                  <div>
                    <label className={labelClass}>ID</label>
                    <input
                      className={inputClass}
                      value={item.id}
                      onChange={(e) =>
                        patchHydrophobic((p) => ({
                          ...p,
                          items: p.items.map((x, i) => (i === index ? { ...x, id: e.target.value } : x)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Название</label>
                    <input
                      className={inputClass}
                      value={item.name}
                      onChange={(e) =>
                        patchHydrophobic((p) => ({
                          ...p,
                          items: p.items.map((x, i) => (i === index ? { ...x, name: e.target.value } : x)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Описание</label>
                    <input
                      className={inputClass}
                      value={item.description}
                      onChange={(e) =>
                        patchHydrophobic((p) => ({
                          ...p,
                          items: p.items.map((x, i) =>
                            i === index ? { ...x, description: e.target.value } : x
                          ),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Цена, ₽</label>
                    <input
                      type="number"
                      min={0}
                      className={inputClass}
                      value={item.price}
                      onChange={(e) =>
                        patchHydrophobic((p) => ({
                          ...p,
                          items: p.items.map((x, i) =>
                            i === index ? { ...x, price: Number(e.target.value) || 0 } : x
                          ),
                        }))
                      }
                    />
                  </div>
                  <button
                    type="button"
                    className={btnDanger}
                    onClick={() =>
                      patchHydrophobic((p) => ({ ...p, items: p.items.filter((_, i) => i !== index) }))
                    }
                  >
                    Убрать
                  </button>
                </div>
              ))}
            </Panel>
          </div>
        )}

        {tab === 'ppf' && (
          <div className="space-y-4">
            <Panel className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Заголовок раздела цен">
                  <input
                    className={inputClass}
                    value={site.prices.ppf.title}
                    onChange={(e) => patchPpf((p) => ({ ...p, title: e.target.value }))}
                  />
                </Field>
                <Field label="Примечание">
                  <input
                    className={inputClass}
                    value={site.prices.ppf.note}
                    onChange={(e) => patchPpf((p) => ({ ...p, note: e.target.value }))}
                  />
                </Field>
              </div>
            </Panel>

            <Panel className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Категории зон</h2>
                <button
                  type="button"
                  className={btnSecondary}
                  onClick={() => {
                    const key = `category_${ppfCategories.length + 1}`;
                    patchPpf((p) => ({ ...p, categories: { ...p.categories, [key]: 'Новая категория' } }));
                  }}
                >
                  + Добавить категорию
                </button>
              </div>
              {ppfCategories.map(([key, label]) => (
                <div key={key} className="grid grid-cols-1 sm:grid-cols-[140px_1fr_auto] gap-2 items-end bg-bg-secondary p-3 rounded-xl border border-white/10">
                  <div>
                    <label className={labelClass}>Ключ</label>
                    <input className={inputClass} value={key} disabled />
                  </div>
                  <div>
                    <label className={labelClass}>Название категории</label>
                    <input
                      className={inputClass}
                      value={label}
                      onChange={(e) =>
                        patchPpf((p) => ({ ...p, categories: { ...p.categories, [key]: e.target.value } }))
                      }
                    />
                  </div>
                  <button
                    type="button"
                    className={btnDanger}
                    onClick={() => {
                      setSite((prev) => {
                        if (!prev) return prev;
                        const categories = { ...prev.prices.ppf.categories };
                        delete categories[key];
                        return {
                          ...prev,
                          prices: { ...prev.prices, ppf: { ...prev.prices.ppf, categories } },
                        };
                      });
                    }}
                  >
                    Удалить
                  </button>
                </div>
              ))}
            </Panel>

            <Panel className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Зоны и цены</h2>
                <button
                  type="button"
                  className={btnSecondary}
                  onClick={() =>
                    patchPpf((p) => ({
                      ...p,
                      zones: [
                        ...p.zones,
                        {
                          id: `zone-${p.zones.length + 1}`,
                          name: '',
                          price: 0,
                          category: Object.keys(p.categories)[0] || 'general',
                        },
                      ],
                    }))
                  }
                >
                  + Добавить зону
                </button>
              </div>
              {site.prices.ppf.zones.map((zone, index) => (
                <div key={index} className="grid grid-cols-1 sm:grid-cols-[100px_1.4fr_110px_1fr_auto] gap-2 items-end bg-bg-secondary p-3 rounded-xl border border-white/10">
                  <div>
                    <label className={labelClass}>ID</label>
                    <input
                      className={inputClass}
                      value={zone.id}
                      onChange={(e) =>
                        patchPpf((p) => ({
                          ...p,
                          zones: p.zones.map((z, i) => (i === index ? { ...z, id: e.target.value } : z)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Название</label>
                    <input
                      className={inputClass}
                      value={zone.name}
                      onChange={(e) =>
                        patchPpf((p) => ({
                          ...p,
                          zones: p.zones.map((z, i) => (i === index ? { ...z, name: e.target.value } : z)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Цена, ₽</label>
                    <input
                      type="number"
                      min={0}
                      className={inputClass}
                      value={zone.price}
                      onChange={(e) =>
                        patchPpf((p) => ({
                          ...p,
                          zones: p.zones.map((z, i) => (i === index ? { ...z, price: Number(e.target.value) || 0 } : z)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Категория</label>
                    <select
                      className={inputClass}
                      value={zone.category}
                      onChange={(e) =>
                        patchPpf((p) => ({
                          ...p,
                          zones: p.zones.map((z, i) => (i === index ? { ...z, category: e.target.value } : z)),
                        }))
                      }
                    >
                      {Object.entries(site.prices.ppf.categories).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    className={btnDanger}
                    onClick={() => patchPpf((p) => ({ ...p, zones: p.zones.filter((_, i) => i !== index) }))}
                  >
                    Убрать
                  </button>
                </div>
              ))}
            </Panel>

            <Panel className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Скидки за количество зон</h2>
                <button
                  type="button"
                  className={btnSecondary}
                  onClick={() =>
                    patchPpf((p) => ({
                      ...p,
                      discounts: [...p.discounts, { zones: 1, percent: 0, label: '' }],
                    }))
                  }
                >
                  + Добавить скидку
                </button>
              </div>
              {site.prices.ppf.discounts.map((discount, index) => (
                <div key={index} className="grid grid-cols-1 sm:grid-cols-[110px_110px_1fr_auto] gap-2 items-end bg-bg-secondary p-3 rounded-xl border border-white/10">
                  <div>
                    <label className={labelClass}>Зон от</label>
                    <input
                      type="number"
                      min={1}
                      className={inputClass}
                      value={discount.zones}
                      onChange={(e) =>
                        patchPpf((p) => ({
                          ...p,
                          discounts: p.discounts.map((d, i) =>
                            i === index ? { ...d, zones: Number(e.target.value) || 1 } : d
                          ),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Скидка, %</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      className={inputClass}
                      value={discount.percent}
                      onChange={(e) =>
                        patchPpf((p) => ({
                          ...p,
                          discounts: p.discounts.map((d, i) =>
                            i === index ? { ...d, percent: Number(e.target.value) || 0 } : d
                          ),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Подпись</label>
                    <input
                      className={inputClass}
                      value={discount.label}
                      onChange={(e) =>
                        patchPpf((p) => ({
                          ...p,
                          discounts: p.discounts.map((d, i) =>
                            i === index ? { ...d, label: e.target.value } : d
                          ),
                        }))
                      }
                    />
                  </div>
                  <button
                    type="button"
                    className={btnDanger}
                    onClick={() => patchPpf((p) => ({ ...p, discounts: p.discounts.filter((_, i) => i !== index) }))}
                  >
                    Убрать
                  </button>
                </div>
              ))}
            </Panel>

            <Panel className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Готовые пакеты</h2>
                <button
                  type="button"
                  className={btnSecondary}
                  onClick={() =>
                    patchPpf((p) => ({
                      ...p,
                      packages: [
                        ...p.packages,
                        {
                          id: `package-${p.packages.length + 1}`,
                          name: '',
                          description: '',
                          zones: [],
                          price: 0,
                          discount: 0,
                          popular: false,
                          bonus: '',
                        },
                      ],
                    }))
                  }
                >
                  + Добавить пакет
                </button>
              </div>
              {site.prices.ppf.packages.map((pkg, index) => (
                <div key={index} className="space-y-3 bg-bg-secondary p-3 sm:p-4 rounded-xl border border-white/10">
                  <div className="grid grid-cols-1 sm:grid-cols-[110px_1fr_110px_100px_auto] gap-2 items-end">
                    <div>
                      <label className={labelClass}>ID</label>
                      <input
                        className={inputClass}
                        value={pkg.id}
                        onChange={(e) =>
                          patchPpf((p) => ({
                            ...p,
                            packages: p.packages.map((x, i) => (i === index ? { ...x, id: e.target.value } : x)),
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Название</label>
                      <input
                        className={inputClass}
                        value={pkg.name}
                        onChange={(e) =>
                          patchPpf((p) => ({
                            ...p,
                            packages: p.packages.map((x, i) => (i === index ? { ...x, name: e.target.value } : x)),
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Цена, ₽</label>
                      <input
                        type="number"
                        min={0}
                        className={inputClass}
                        value={pkg.price}
                        onChange={(e) =>
                          patchPpf((p) => ({
                            ...p,
                            packages: p.packages.map((x, i) =>
                              i === index ? { ...x, price: Number(e.target.value) || 0 } : x
                            ),
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Скидка, %</label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        className={inputClass}
                        value={pkg.discount}
                        onChange={(e) =>
                          patchPpf((p) => ({
                            ...p,
                            packages: p.packages.map((x, i) =>
                              i === index ? { ...x, discount: Number(e.target.value) || 0 } : x
                            ),
                          }))
                        }
                      />
                    </div>
                    <button
                      type="button"
                      className={btnDanger}
                      onClick={() => patchPpf((p) => ({ ...p, packages: p.packages.filter((_, i) => i !== index) }))}
                    >
                      Убрать
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className={labelClass}>Описание</label>
                      <input
                        className={inputClass}
                        value={pkg.description}
                        onChange={(e) =>
                          patchPpf((p) => ({
                            ...p,
                            packages: p.packages.map((x, i) =>
                              i === index ? { ...x, description: e.target.value } : x
                            ),
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Бонус (подпись)</label>
                      <input
                        className={inputClass}
                        value={pkg.bonus || ''}
                        onChange={(e) =>
                          patchPpf((p) => ({
                            ...p,
                            packages: p.packages.map((x, i) =>
                              i === index ? { ...x, bonus: e.target.value } : x
                            ),
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Зоны в пакете</label>
                    <div className="flex flex-wrap gap-2">
                      {site.prices.ppf.zones.map((zone) => {
                        const checked = pkg.zones.includes(zone.id);
                        return (
                          <label
                            key={zone.id}
                            className={`flex items-center gap-1.5 text-xs px-2 py-1 rounded-lg border cursor-pointer ${checked
                              ? 'border-accent/50 bg-accent/10 text-accent'
                              : 'border-white/10 text-text-secondary'
                              }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                patchPpf((p) => ({
                                  ...p,
                                  packages: p.packages.map((x, i) => {
                                    if (i !== index) return x;
                                    const zones = checked
                                      ? x.zones.filter((z) => z !== zone.id)
                                      : [...x.zones, zone.id];
                                    return { ...x, zones };
                                  }),
                                }))
                              }
                              className="w-3 h-3 accent-[var(--color-accent)]"
                            />
                            {zone.name || zone.id}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!pkg.popular}
                      onChange={(e) =>
                        patchPpf((p) => ({
                          ...p,
                          packages: p.packages.map((x, i) =>
                            i === index ? { ...x, popular: e.target.checked } : x
                          ),
                        }))
                      }
                      className="w-4 h-4 accent-[var(--color-accent)]"
                    />
                    <span>Пометка «Рекомендуем»</span>
                  </label>
                </div>
              ))}
            </Panel>
          </div>
        )}

        {tab === 'pdr' && (
          <div className="space-y-4">
            <Panel className="space-y-4">
              <Field label="Заголовок раздела цен">
                <input
                  className={inputClass}
                  value={site.prices.pdr.title}
                  onChange={(e) => patchPdr((p) => ({ ...p, title: e.target.value }))}
                />
              </Field>
              <Field label="Примечание под ценами">
                <textarea
                  className={inputClass}
                  rows={2}
                  value={site.prices.pdr.note}
                  onChange={(e) => patchPdr((p) => ({ ...p, note: e.target.value }))}
                />
              </Field>
            </Panel>

            <Panel className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Позиции и цены «от»</h2>
                <button
                  type="button"
                  className={btnSecondary}
                  onClick={() =>
                    patchPdr((p) => ({
                      ...p,
                      items: [
                        ...p.items,
                        { id: `item-${p.items.length + 1}`, name: '', description: '', priceFrom: 0 },
                      ],
                    }))
                  }
                >
                  + Добавить позицию
                </button>
              </div>
              {site.prices.pdr.items.map((item, index) => (
                <div
                  key={index}
                  className="grid grid-cols-1 sm:grid-cols-[100px_1.2fr_1.5fr_110px_auto] gap-2 items-end bg-bg-secondary p-3 rounded-xl border border-white/10"
                >
                  <div>
                    <label className={labelClass}>ID</label>
                    <input
                      className={inputClass}
                      value={item.id}
                      onChange={(e) =>
                        patchPdr((p) => ({
                          ...p,
                          items: p.items.map((x, i) => (i === index ? { ...x, id: e.target.value } : x)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Название</label>
                    <input
                      className={inputClass}
                      value={item.name}
                      onChange={(e) =>
                        patchPdr((p) => ({
                          ...p,
                          items: p.items.map((x, i) => (i === index ? { ...x, name: e.target.value } : x)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Описание</label>
                    <input
                      className={inputClass}
                      value={item.description}
                      onChange={(e) =>
                        patchPdr((p) => ({
                          ...p,
                          items: p.items.map((x, i) =>
                            i === index ? { ...x, description: e.target.value } : x
                          ),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Цена от, ₽</label>
                    <input
                      type="number"
                      min={0}
                      className={inputClass}
                      value={item.priceFrom}
                      onChange={(e) =>
                        patchPdr((p) => ({
                          ...p,
                          items: p.items.map((x, i) =>
                            i === index ? { ...x, priceFrom: Number(e.target.value) || 0 } : x
                          ),
                        }))
                      }
                    />
                  </div>
                  <button
                    type="button"
                    className={btnDanger}
                    onClick={() => patchPdr((p) => ({ ...p, items: p.items.filter((_, i) => i !== index) }))}
                  >
                    Убрать
                  </button>
                </div>
              ))}
            </Panel>
          </div>
        )}

        {tab === 'scratch_repair' && (
          <div className="space-y-4">
            <Panel className="space-y-4">
              <Field label="Заголовок раздела цен">
                <input
                  className={inputClass}
                  value={site.prices.scratch_repair.title}
                  onChange={(e) => patchScratchRepair((p) => ({ ...p, title: e.target.value }))}
                />
              </Field>
              <Field label="Примечание под ценами">
                <textarea
                  className={inputClass}
                  rows={2}
                  value={site.prices.scratch_repair.note}
                  onChange={(e) => patchScratchRepair((p) => ({ ...p, note: e.target.value }))}
                />
              </Field>
            </Panel>

            <Panel className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Позиции и цены «от»</h2>
                <button
                  type="button"
                  className={btnSecondary}
                  onClick={() =>
                    patchScratchRepair((p) => ({
                      ...p,
                      items: [
                        ...p.items,
                        { id: `item-${p.items.length + 1}`, name: '', description: '', priceFrom: 0 },
                      ],
                    }))
                  }
                >
                  + Добавить позицию
                </button>
              </div>
              {site.prices.scratch_repair.items.map((item, index) => (
                <div
                  key={index}
                  className="grid grid-cols-1 sm:grid-cols-[100px_1.2fr_1.5fr_110px_auto] gap-2 items-end bg-bg-secondary p-3 rounded-xl border border-white/10"
                >
                  <div>
                    <label className={labelClass}>ID</label>
                    <input
                      className={inputClass}
                      value={item.id}
                      onChange={(e) =>
                        patchScratchRepair((p) => ({
                          ...p,
                          items: p.items.map((x, i) => (i === index ? { ...x, id: e.target.value } : x)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Название</label>
                    <input
                      className={inputClass}
                      value={item.name}
                      onChange={(e) =>
                        patchScratchRepair((p) => ({
                          ...p,
                          items: p.items.map((x, i) => (i === index ? { ...x, name: e.target.value } : x)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Описание</label>
                    <input
                      className={inputClass}
                      value={item.description}
                      onChange={(e) =>
                        patchScratchRepair((p) => ({
                          ...p,
                          items: p.items.map((x, i) =>
                            i === index ? { ...x, description: e.target.value } : x
                          ),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Цена от, ₽</label>
                    <input
                      type="number"
                      min={0}
                      className={inputClass}
                      value={item.priceFrom}
                      onChange={(e) =>
                        patchScratchRepair((p) => ({
                          ...p,
                          items: p.items.map((x, i) =>
                            i === index ? { ...x, priceFrom: Number(e.target.value) || 0 } : x
                          ),
                        }))
                      }
                    />
                  </div>
                  <button
                    type="button"
                    className={btnDanger}
                    onClick={() =>
                      patchScratchRepair((p) => ({ ...p, items: p.items.filter((_, i) => i !== index) }))
                    }
                  >
                    Убрать
                  </button>
                </div>
              ))}
            </Panel>
          </div>
        )}

        <div className="flex justify-end">
          <button type="button" className={btnPrimary} onClick={() => void handleSave()} disabled={saving}>
            {saving ? 'Сохранение...' : 'Сохранить настройки'}
          </button>
        </div>
      </div>
    </div>
  );
}
