'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Field,
  ImageRefField,
  Notice,
  PageHeader,
  Panel,
  SlugInput,
  btnDanger,
  btnPrimary,
  btnSecondary,
  inputClass,
  labelClass,
} from '@/components/admin/ui';
import { deleteCollectionItem, getSiteSettingsAdmin, listCollection, saveCollectionItem } from '@/lib/admin/client';
import { buildPromoAdText, buildUtmUrl, formatPromoDiscount } from '@/lib/content/promotions';
import {
  isPromotionActive,
  type PromotionRecord,
  type SiteSettings,
} from '@/lib/content/schemas';

const SERVICE_OPTIONS: { id: PromotionRecord['services'][number]; label: string }[] = [
  { id: 'all', label: 'Все услуги' },
  { id: 'polish', label: 'Полировка кузова' },
  { id: 'ceramic', label: 'Керамическое покрытие' },
  { id: 'ppf', label: 'Бронирование плёнкой' },
  { id: 'scratch_repair', label: 'Реставрация сколов и царапин' },
  { id: 'pdr', label: 'Беспокрасочное удаление вмятин (PDR)' },
];

const DISCOUNT_OPTIONS: { id: PromotionRecord['discountType']; label: string }[] = [
  { id: 'none', label: 'Без скидки (информационная акция / подарок)' },
  { id: 'percent', label: 'Скидка в процентах' },
  { id: 'fixed', label: 'Скидка в рублях' },
  { id: 'gift', label: 'Подарок' },
  { id: 'bundle', label: 'Спеццена комплекса' },
];

function emptyPromotion(): PromotionRecord {
  const now = new Date().toISOString();
  return {
    id: '',
    slug: '',
    title: '',
    shortText: '',
    description: '',
    badge: '',
    image: undefined,
    discountType: 'none',
    discountValue: 0,
    promoCode: '',
    services: ['all'],
    startsAt: '',
    endsAt: '',
    showInTopBar: true,
    showOnHome: true,
    ctaLabel: 'Записаться по акции',
    priority: 0,
    status: 'draft',
    seoTitle: '',
    seoDescription: '',
    createdAt: now,
    updatedAt: now,
  };
}

function CopyBox({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-[11px] text-text-secondary">{label}</span>
        <button type="button" onClick={() => void copy()} className="text-[11px] text-accent hover:underline">
          {copied ? 'Скопировано ✓' : 'Копировать'}
        </button>
      </div>
      <div className="bg-bg-primary rounded-lg border border-white/10 p-2.5 text-xs text-text-secondary whitespace-pre-wrap break-words">
        {value || '—'}
      </div>
    </div>
  );
}

export default function AdminPromotionEditorPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id || 'new';
  const isNew = id === 'new';

  const [promo, setPromo] = useState<PromotionRecord | null>(null);
  const [site, setSite] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [utmSource, setUtmSource] = useState('yandex');
  const [utmMedium, setUtmMedium] = useState('cpc');
  const [utmCampaign, setUtmCampaign] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [items, settings] = await Promise.all([
          isNew ? Promise.resolve([]) : listCollection<PromotionRecord>('promotions'),
          getSiteSettingsAdmin().catch(() => null),
        ]);
        if (!active) return;
        setSite(settings);
        if (isNew) {
          setPromo(emptyPromotion());
          return;
        }
        const found = items.find((item) => item.id === id);
        if (!found) {
          setError('Акция не найдена');
        } else {
          setPromo({
            ...emptyPromotion(),
            ...found,
            image: found.image?.src ? found.image : undefined,
            startsAt: found.startsAt || '',
            endsAt: found.endsAt || '',
          });
        }
      } catch (e) {
        if (active) setError((e as Error).message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id, isNew]);

  const update = <K extends keyof PromotionRecord>(key: K, value: PromotionRecord[K]) => {
    setPromo((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const toggleService = (service: PromotionRecord['services'][number]) => {
    setPromo((prev) => {
      if (!prev) return prev;
      if (service === 'all') {
        return { ...prev, services: prev.services.includes('all') ? ['polish'] : ['all'] };
      }
      const withoutAll = prev.services.filter((s) => s !== 'all');
      const has = withoutAll.includes(service);
      const next = has ? withoutAll.filter((s) => s !== service) : [...withoutAll, service];
      return { ...prev, services: next.length ? next : ['all'] };
    });
  };

  const handleSave = async () => {
    if (!promo || saving) return;
    setError('');
    setNotice('');

    if (!promo.title.trim()) return setError('Укажите название акции');
    if (!promo.slug.trim()) return setError('Укажите slug');
    if (!promo.shortText.trim()) return setError('Укажите короткий текст для баннеров');
    if (promo.services.length === 0) return setError('Выберите хотя бы одну услугу');
    if ((promo.discountType === 'percent' || promo.discountType === 'fixed') && !(promo.discountValue > 0)) {
      return setError('Укажите размер скидки больше нуля');
    }
    if (promo.discountType === 'percent' && promo.discountValue > 100) {
      return setError('Скидка в процентах не может быть больше 100');
    }
    if (promo.startsAt && promo.endsAt && promo.startsAt > promo.endsAt) {
      return setError('Дата окончания не может быть раньше даты начала');
    }

    setSaving(true);
    try {
      const payload: PromotionRecord = {
        ...promo,
        title: promo.title.trim(),
        shortText: promo.shortText.trim(),
        discountValue: Number(promo.discountValue) || 0,
        priority: Number(promo.priority) || 0,
        image: promo.image?.src?.trim()
          ? { src: promo.image.src.trim(), alt: promo.image.alt || promo.title }
          : undefined,
      };
      const result = await saveCollectionItem<PromotionRecord>('promotions', payload);
      setPromo({ ...result.item, image: result.item.image?.src ? result.item.image : undefined });
      setNotice(
        `Сохранено. ${result.deploy.message}${
          isPromotionActive(result.item) ? ' Акция активна на сайте.' : ' Сейчас акция не активна (черновик, архив или даты вне периода).'
        }`
      );
      if (isNew) {
        router.replace(`/admin/promotions/${result.item.id}`);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!promo || isNew) return;
    if (!window.confirm(`Удалить акцию «${promo.title}»?`)) return;
    setDeleting(true);
    setError('');
    try {
      await deleteCollectionItem('promotions', promo.id);
      router.replace('/admin/promotions');
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
      setDeleting(false);
    }
  };

  const adMaterials = useMemo(() => {
    if (!promo || !site) return null;
    try {
      return buildPromoAdText({ ...promo, slug: promo.slug || 'promo' }, site);
    } catch {
      return null;
    }
  }, [promo, site]);

  const customUtm = useMemo(() => {
    if (!promo || !site) return '';
    try {
      const base = `${site.url.replace(/\/$/, '')}/promo/${promo.slug || 'promo'}`;
      return buildUtmUrl(base, promo, utmSource.trim() || 'yandex', utmMedium.trim() || 'cpc', utmCampaign.trim() || undefined);
    } catch {
      return '';
    }
  }, [promo, site, utmSource, utmMedium, utmCampaign]);

  if (loading) {
    return <p className="text-text-secondary text-sm">Загрузка...</p>;
  }

  if (!promo) {
    return (
      <div className="space-y-4">
        <Notice type="error">{error || 'Акция не найдена'}</Notice>
        <Link href="/admin/promotions" className={btnSecondary}>
          ← К списку акций
        </Link>
      </div>
    );
  }

  const activeNow = isPromotionActive(promo);
  const discountPreview = formatPromoDiscount(promo);

  return (
    <div>
      <PageHeader
        title={isNew ? 'Новая акция' : 'Редактирование акции'}
        subtitle={isNew ? 'Настройте условия, показы на сайте и рекламные материалы' : `/promo/${promo.slug}`}
        actions={
          <>
            <Link href="/admin/promotions" className={btnSecondary}>
              ← К списку
            </Link>
            {!isNew && activeNow && (
              <a
                href={`/promo/${promo.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className={btnSecondary}
              >
                Открыть на сайте ↗
              </a>
            )}
            {!isNew && (
              <button type="button" className={btnDanger} onClick={() => void handleDelete()} disabled={deleting}>
                {deleting ? 'Удаление...' : 'Удалить'}
              </button>
            )}
            <button type="button" className={btnPrimary} onClick={() => void handleSave()} disabled={saving}>
              {saving ? 'Сохранение...' : 'Сохранить'}
            </button>
          </>
        }
      />

      <div className="space-y-4">
        {error && <Notice type="error">{error}</Notice>}
        {notice && <Notice type="success">{notice}</Notice>}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4 min-w-0">
            <Panel className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold">Основное</h2>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full ${activeNow
                    ? 'bg-green-500/15 text-green-400'
                    : 'bg-white/10 text-text-secondary'
                    }`}
                >
                  {activeNow ? 'активна на сайте' : 'не активна'}
                </span>
              </div>
              <Field label="Название акции *">
                <input
                  className={inputClass}
                  value={promo.title}
                  onChange={(e) => update('title', e.target.value)}
                  placeholder="Весенняя скидка на керамику"
                />
              </Field>
              <SlugInput value={promo.slug} onChange={(v) => update('slug', v)} source={promo.title} />
              <Field label="Короткий текст (для баннеров и карточек) *">
                <textarea
                  className={inputClass}
                  rows={2}
                  value={promo.shortText}
                  onChange={(e) => update('shortText', e.target.value)}
                  placeholder="Скидка 15% на керамическое покрытие до конца месяца"
                />
              </Field>
              <Field label="Подробное описание (на странице акции)">
                <textarea
                  className={inputClass}
                  rows={6}
                  value={promo.description}
                  onChange={(e) => update('description', e.target.value)}
                />
              </Field>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Бейдж (короткая метка)">
                  <input
                    className={inputClass}
                    value={promo.badge || ''}
                    onChange={(e) => update('badge', e.target.value)}
                    placeholder="Выгода 15%"
                  />
                </Field>
                <Field label="Текст кнопки (CTA)">
                  <input
                    className={inputClass}
                    value={promo.ctaLabel}
                    onChange={(e) => update('ctaLabel', e.target.value)}
                  />
                </Field>
              </div>
            </Panel>

            <Panel className="space-y-4">
              <h2 className="font-semibold">Скидка, промокод и условия</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Тип выгоды">
                  <select
                    className={inputClass}
                    value={promo.discountType}
                    onChange={(e) => update('discountType', e.target.value as PromotionRecord['discountType'])}
                  >
                    {DISCOUNT_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field
                  label={promo.discountType === 'percent' ? 'Скидка, %' : 'Сумма скидки, ₽'}
                  hint={
                    promo.discountType === 'fixed' || promo.discountType === 'percent'
                      ? 'Учитывается в калькуляторе и применяется в заявке'
                      : 'Для подарка/комплекса сумма не задаётся'
                  }
                >
                  <input
                    type="number"
                    min={0}
                    max={promo.discountType === 'percent' ? 100 : 1_000_000}
                    className={inputClass}
                    value={promo.discountValue}
                    disabled={promo.discountType !== 'percent' && promo.discountType !== 'fixed'}
                    onChange={(e) => update('discountValue', Number(e.target.value) || 0)}
                  />
                </Field>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Промокод (необязательно)" hint="Передаётся в заявке и UTM (utm_content)">
                  <input
                    className={inputClass}
                    value={promo.promoCode || ''}
                    onChange={(e) => update('promoCode', e.target.value.toUpperCase())}
                    placeholder="SPRING15"
                  />
                </Field>
                <Field label="Приоритет" hint="Большее число показывается первым">
                  <input
                    type="number"
                    className={inputClass}
                    value={promo.priority}
                    onChange={(e) => update('priority', Number(e.target.value) || 0)}
                  />
                </Field>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Дата начала (необязательно)">
                  <input
                    type="date"
                    className={inputClass}
                    value={promo.startsAt || ''}
                    onChange={(e) => update('startsAt', e.target.value)}
                  />
                </Field>
                <Field label="Дата окончания (необязательно)">
                  <input
                    type="date"
                    className={inputClass}
                    value={promo.endsAt || ''}
                    onChange={(e) => update('endsAt', e.target.value)}
                  />
                </Field>
              </div>
              {discountPreview && (
                <p className="text-xs text-accent">Предпросмотр выгоды на сайте: {discountPreview}</p>
              )}
            </Panel>

            <Panel className="space-y-3">
              <h2 className="font-semibold">Услуги, к которым применяется акция *</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SERVICE_OPTIONS.map((service) => (
                  <label
                    key={service.id}
                    className="flex items-center gap-2 text-sm cursor-pointer bg-bg-secondary rounded-lg px-3 py-2.5 border border-white/5"
                  >
                    <input
                      type="checkbox"
                      checked={promo.services.includes(service.id)}
                      onChange={() => toggleService(service.id)}
                      className="w-4 h-4 rounded border-white/20 accent-[var(--color-accent)]"
                    />
                    <span>{service.label}</span>
                  </label>
                ))}
              </div>
              <p className="text-[11px] text-text-secondary/50">
                Акция появится на страницах выбранных услуг, в калькуляторе PPF и будет предложена в форме заявки.
              </p>
            </Panel>

            <Panel>
              <h2 className="font-semibold mb-4">Рекламные материалы: Яндекс Директ, соцсети, UTM</h2>
              {!site || !adMaterials ? (
                <p className="text-text-secondary text-xs">
                  Не удалось загрузить настройки сайта для генерации рекламных текстов.
                </p>
              ) : (
                <div className="space-y-3">
                  <CopyBox label="Заголовок объявления (до 56 символов)" value={adMaterials.title} />
                  <CopyBox label="Текст объявления (до 81 символа)" value={adMaterials.text} />
                  <CopyBox label="Ссылка с UTM для Яндекс Директа" value={adMaterials.url} />
                  <CopyBox label="Быстрые ссылки и UTM для соцсетей" value={adMaterials.quickLinks} />
                  <CopyBox label="Готовый пост для Instagram / VK" value={adMaterials.socialPost} />
                  <div className="pt-3 border-t border-white/10">
                    <p className="text-xs font-medium mb-2">Генератор UTM-ссылок</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-2">
                      <div>
                        <label className={labelClass}>utm_source</label>
                        <input
                          className={inputClass}
                          value={utmSource}
                          onChange={(e) => setUtmSource(e.target.value)}
                          placeholder="yandex / instagram / vk"
                        />
                      </div>
                      <div>
                        <label className={labelClass}>utm_medium</label>
                        <input
                          className={inputClass}
                          value={utmMedium}
                          onChange={(e) => setUtmMedium(e.target.value)}
                          placeholder="cpc / social"
                        />
                      </div>
                      <div>
                        <label className={labelClass}>utm_campaign</label>
                        <input
                          className={inputClass}
                          value={utmCampaign}
                          onChange={(e) => setUtmCampaign(e.target.value)}
                          placeholder={`promo_${promo.slug || 'slug'}`}
                        />
                      </div>
                    </div>
                    <CopyBox label="Ссылка для объявления / поста" value={customUtm} />
                    {promo.promoCode && (
                      <p className="text-[11px] text-text-secondary/50 mt-2">
                        Промокод <span className="text-accent">{promo.promoCode}</span> автоматически добавляется как utm_content.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </Panel>
          </div>

          <div className="space-y-4 min-w-0">
            <Panel className="space-y-4">
              <Field label="Статус публикации">
                <select
                  className={inputClass}
                  value={promo.status}
                  onChange={(e) => update('status', e.target.value as PromotionRecord['status'])}
                >
                  <option value="draft">Черновик</option>
                  <option value="published">Опубликована</option>
                  <option value="archived">В архиве</option>
                </select>
              </Field>
              <p className="text-[11px] text-text-secondary/50">
                Акция показывается на сайте, только если статус «Опубликована» и текущая дата входит в период проведения (если даты указаны).
              </p>
              <div className="space-y-2.5 pt-1">
                <label className="flex items-start gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={promo.showInTopBar}
                    onChange={(e) => update('showInTopBar', e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded border-white/20 accent-[var(--color-accent)]"
                  />
                  <span>
                    Показывать в верхней плашке сайта
                    <span className="block text-[11px] text-text-secondary/50">Самая приоритетная акция с этой галочкой</span>
                  </span>
                </label>
                <label className="flex items-start gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={promo.showOnHome}
                    onChange={(e) => update('showOnHome', e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded border-white/20 accent-[var(--color-accent)]"
                  />
                  <span>
                    Показывать блок акций на главной странице
                    <span className="block text-[11px] text-text-secondary/50">И на странице /promo</span>
                  </span>
                </label>
              </div>
            </Panel>

            <Panel>
              <ImageRefField
                label="Изображение акции (необязательно)"
                value={promo.image || { src: '', alt: '' }}
                onChange={(v) => update('image', v.src.trim() ? v : undefined)}
                folder="promotions"
                hint="Используется на странице акции, в карточке и соцсетях."
              />
            </Panel>

            <Panel className="space-y-4">
              <h2 className="font-semibold">SEO</h2>
              <Field label="SEO Title">
                <input
                  className={inputClass}
                  value={promo.seoTitle || ''}
                  onChange={(e) => update('seoTitle', e.target.value)}
                  placeholder={promo.title || 'Название акции'}
                />
              </Field>
              <Field label="SEO Description">
                <textarea
                  className={inputClass}
                  rows={3}
                  value={promo.seoDescription || ''}
                  onChange={(e) => update('seoDescription', e.target.value)}
                  placeholder={promo.shortText || 'Короткое описание'}
                />
              </Field>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}
