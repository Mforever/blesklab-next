// components/forms/ModalForm.tsx
'use client';

import { useState, useEffect, useRef, type FormEvent, type ChangeEvent } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import Icon from '@/components/ui/Icon';
import PhotoField from '@/components/forms/PhotoField';
import { useMax } from '@/hooks/useMax';
import { useYandexGoal } from '@/hooks/useYandexGoal';
import { usePhotoAttachments } from '@/hooks/usePhotoAttachments';
import type { ModalCeramicInfo } from '@/hooks/useModal';
import { useSite } from '@/contexts/SiteContext';
import { usePromotions } from '@/contexts/PromotionsContext';
import { normalizePhoneInput } from '@/lib/phone';

interface ModalFormProps {
  isOpen: boolean;
  onClose: () => void;
  serviceType?: 'polish' | 'ceramic' | 'ppf' | 'general';
  serviceName?: string;
  packageName?: string;
  selectedZones?: string[];
  totalPrice?: number;
  bonus?: string;
  ceramic?: ModalCeramicInfo;
  source?: string;
}

const SERVICE_LABELS: Record<string, string> = {
  polish: 'Полировка кузова',
  ceramic: 'Керамическое покрытие',
  ppf: 'Бронирование плёнкой',
};

const EMPTY_FORM = { name: '', phone: '+7', car: '', message: '', website: '', consent: false };

export default function ModalForm({
  isOpen,
  onClose,
  serviceType = 'general',
  serviceName = 'услугу',
  packageName,
  selectedZones = [],
  totalPrice = 0,
  bonus,
  ceramic,
  source,
}: ModalFormProps) {
  const site = useSite();
  const { sendOrder } = useMax();
  const { sendGoal } = useYandexGoal();
  const { promotions, getPromoForService, promoFromUrl } = usePromotions();

  const [formData, setFormData] = useState(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'success' | 'error' | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const { photos, processing: photosProcessing, error: photoError, addFiles, removePhoto, clearPhotos } =
    usePhotoAttachments();

  // Сброс формы при закрытии
  useEffect(() => {
    if (!isOpen) {
      const timer = setTimeout(() => {
        setFormData(EMPTY_FORM);
        setPhoneError(null);
        setSubmitStatus(null);
        setIsSubmitting(false);
        clearPhotos();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen, clearPhotos]);

  // Фокус на первом поле при открытии
  useEffect(() => {
    if (!isOpen) return;
    const frame = requestAnimationFrame(() => nameInputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [isOpen]);

  // Блокировка скролла
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Escape
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const handlePhoneChange = (e: ChangeEvent<HTMLInputElement>) => {
    const formatted = normalizePhoneInput(e.target.value);
    setFormData((prev) => ({ ...prev, phone: formatted }));

    const digitsOnly = formatted.replace(/\D/g, '');
    if (digitsOnly.length === 11) {
      setPhoneError(null);
    } else if (digitsOnly.length > 1) {
      setPhoneError('Введите номер полностью');
    } else {
      setPhoneError(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const digitsOnly = formData.phone.replace(/\D/g, '');
    if (digitsOnly.length !== 11) {
      setPhoneError('Введите номер телефона полностью');
      return;
    }
    if (!formData.consent) {
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus(null);

    const displayName =
      serviceType !== 'general'
        ? SERVICE_LABELS[serviceType] || serviceName
        : serviceName;

    const effectiveServiceName =
      serviceName === 'услугу' && SERVICE_LABELS[serviceType]
        ? SERVICE_LABELS[serviceType]
        : displayName;

    const promoService =
      serviceType === 'polish' || serviceType === 'ceramic' || serviceType === 'ppf'
        ? serviceType
        : null;
    const sourcePromo =
      source && source.startsWith('promo_')
        ? promotions.find((p) => p.slug === source.slice('promo_'.length)) || null
        : null;
    const codePromo = promoFromUrl
      ? promotions.find(
        (p) => p.slug === promoFromUrl || (p.promoCode && p.promoCode.toLowerCase() === promoFromUrl.toLowerCase())
      ) || null
      : null;
    const servicePromo = promoService ? getPromoForService(promoService) : null;
    const promo = sourcePromo || codePromo || servicePromo || (promoService ? null : promotions[0] || null);

    const success = await sendOrder(
      {
        name: formData.name.trim(),
        phone: formData.phone,
        car: formData.car.trim() || undefined,
        service: effectiveServiceName,
        message: formData.message.trim() || undefined,
        source: source || 'site',
        selectedZones: selectedZones.length > 0 ? selectedZones.join(', ') : undefined,
        totalPrice: totalPrice > 0 ? totalPrice : undefined,
        packageName: packageName || undefined,
        bonus: bonus || undefined,
        ceramicClass: ceramic?.className,
        ceramicType: ceramic?.typeName,
        ceramicPrice: ceramic?.price,
        promotion: promo?.title || undefined,
        promoCode: promoFromUrl || promo?.promoCode || undefined,
        consent: formData.consent,
        honeypot: formData.website || undefined,
      },
      photos.map((photo) => photo.file)
    );

    if (success) {
      sendGoal('form_submit', {
        service_type: serviceType,
        service_name: effectiveServiceName,
        total_price: totalPrice,
        order_price: totalPrice,
        currency: 'RUB',
        promo: promo?.slug || 'none',
      });
      setSubmitStatus('success');
      clearPhotos();
    } else {
      setSubmitStatus('error');
    }

    setIsSubmitting(false);
  };

  const getTitle = () => {
    switch (serviceType) {
      case 'polish': return 'Запись на полировку';
      case 'ceramic': return 'Запись на керамику';
      case 'ppf': return 'Запись на бронирование';
      default: return `Запись на ${serviceName}`;
    }
  };

  const isPhoneValid = formData.phone.replace(/\D/g, '').length === 11;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="order-modal-title"
              className="bg-bg-element rounded-2xl w-full max-w-md pointer-events-auto shadow-2xl border border-white/5 overflow-hidden max-h-[95vh] overflow-y-auto"
            >
              {/* Заголовок */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
                <h2 id="order-modal-title" className="text-lg font-semibold">{getTitle()}</h2>
                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-lg hover:bg-white/5 text-text-secondary hover:text-accent transition-colors flex items-center justify-center"
                  aria-label="Закрыть"
                  type="button"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <line x1="2" y1="2" x2="14" y2="14" />
                    <line x1="14" y1="2" x2="2" y2="14" />
                  </svg>
                </button>
              </div>

              {/* Выбранные опции */}
              {(selectedZones.length > 0 || packageName || ceramic?.price || bonus) && (
                <div className="px-6 pt-4">
                  <div className="bg-accent/5 rounded-lg p-3 border border-accent/10 space-y-1 text-sm">
                    {packageName && (
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-text-secondary">Пакет:</span>
                        <span className="text-accent font-medium text-right">{packageName}</span>
                      </div>
                    )}
                    {selectedZones.length > 0 && (
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-text-secondary">Выбрано зон:</span>
                        <span className="text-accent font-medium">{selectedZones.length}</span>
                      </div>
                    )}
                    {ceramic?.price ? (
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-text-secondary">Керамика:</span>
                        <span className="text-accent font-medium text-right">
                          {[ceramic.className, ceramic.typeName].filter(Boolean).join(', ')} — {ceramic.price.toLocaleString('ru-RU')} ₽
                        </span>
                      </div>
                    ) : null}
                    {totalPrice > 0 && (
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-text-secondary">Сумма:</span>
                        <span className="text-accent font-medium">{totalPrice.toLocaleString('ru-RU')} ₽</span>
                      </div>
                    )}
                    {bonus && <p className="text-accent text-xs">🎁 {bonus}</p>}
                  </div>
                </div>
              )}

              {submitStatus === 'success' ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="status"
                  className="p-6 text-center space-y-5"
                >
                  <div className="w-16 h-16 rounded-full bg-green-400/10 text-green-400 flex items-center justify-center mx-auto">
                    <Icon name="FaCheckCircle" className="w-8 h-8" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-semibold">Заявка отправлена!</h3>
                    <p className="text-text-secondary text-sm">
                      Продолжим в Telegram… Там удобнее обсудить детали и при необходимости прислать фото.
                    </p>
                  </div>
                  <div className="space-y-2.5">
                    <a
                      href={site.telegram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 px-4 bg-accent hover:bg-accent-hover text-bg-primary font-medium rounded-xl transition-all text-sm inline-flex items-center justify-center gap-2"
                    >
                      <Icon name="FaTelegram" className="w-4 h-4" />
                      Продолжить в Telegram
                    </a>
                    <button
                      type="button"
                      onClick={onClose}
                      className="w-full py-3 px-4 border border-white/15 hover:border-accent hover:text-accent text-text-secondary font-medium rounded-xl transition-all text-sm"
                    >
                      Закрыть
                    </button>
                  </div>
                  <p className="text-xs text-text-secondary/50">
                    Или просто дождитесь звонка — мастер свяжется с вами.
                  </p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
                  {/* Honeypot для ботов */}
                  <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
                    <label htmlFor="order-website">Сайт</label>
                    <input
                      id="order-website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.website}
                      onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    />
                  </div>

                  {/* Имя */}
                  <div>
                    <label htmlFor="order-name" className="sr-only">Ваше имя</label>
                    <input
                      ref={nameInputRef}
                      id="order-name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Ваше имя *"
                      required
                      maxLength={100}
                      autoComplete="name"
                      className="w-full px-4 py-3 bg-bg-secondary rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 text-text-primary placeholder-text-secondary/50 text-sm transition-all"
                    />
                  </div>

                  {/* Телефон */}
                  <div>
                    <label htmlFor="order-phone" className="sr-only">Телефон</label>
                    <input
                      id="order-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={formData.phone}
                      onChange={handlePhoneChange}
                      placeholder="+7 (___) ___-__-__"
                      className={`w-full px-4 py-3 bg-bg-secondary rounded-xl focus:outline-none focus:ring-2 text-text-primary text-base tracking-wider transition-all ${formData.phone.length > 2 && phoneError
                          ? 'ring-1 ring-red-500/30 focus:ring-red-500/50'
                          : isPhoneValid
                            ? 'ring-1 ring-green-500/30 focus:ring-green-500/50'
                            : 'focus:ring-accent/50'
                        }`}
                    />
                    {phoneError && formData.phone.length > 2 && (
                      <p className="text-red-400/80 text-xs mt-1" role="alert">{phoneError}</p>
                    )}
                  </div>

                  {/* Авто */}
                  <div>
                    <label htmlFor="order-car" className="sr-only">Марка и модель авто</label>
                    <input
                      id="order-car"
                      type="text"
                      value={formData.car}
                      onChange={(e) => setFormData({ ...formData, car: e.target.value })}
                      placeholder="Марка и модель авто"
                      maxLength={120}
                      className="w-full px-4 py-3 bg-bg-secondary rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 text-text-primary placeholder-text-secondary/50 text-sm transition-all"
                    />
                  </div>

                  {/* Сообщение */}
                  <div>
                    <label htmlFor="order-message" className="sr-only">Комментарий</label>
                    <textarea
                      id="order-message"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Ваш вопрос (необязательно)"
                      maxLength={2000}
                      rows={2}
                      className="w-full px-4 py-3 bg-bg-secondary rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 text-text-primary placeholder-text-secondary/50 text-sm resize-none transition-all"
                    />
                  </div>

                  {/* Фото повреждения */}
                  <PhotoField
                    id="order-photos"
                    photos={photos}
                    processing={photosProcessing}
                    error={photoError}
                    onAdd={addFiles}
                    onRemove={removePhoto}
                    label="Фото повреждения (необязательно)"
                    hint="До 4 фото, сжимаем автоматически"
                  />

                  {/* Согласие на обработку персональных данных */}
                  <div className="flex items-start gap-2.5">
                    <input
                      id="order-consent"
                      type="checkbox"
                      checked={formData.consent}
                      onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
                      className="mt-0.5 w-4 h-4 shrink-0 rounded bg-bg-secondary border border-white/20 accent-[var(--color-accent)] cursor-pointer"
                    />
                    <label htmlFor="order-consent" className="text-[11px] leading-snug text-text-secondary cursor-pointer">
                      Согласен на обработку персональных данных и связь по заявке.{' '}
                      <Link
                        href="/privacy"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-accent/80 hover:text-accent underline underline-offset-2"
                      >
                        Политика конфиденциальности
                      </Link>
                    </label>
                  </div>

                  {/* Кнопка */}
                  <button
                    type="submit"
                    disabled={
                      isSubmitting ||
                      photosProcessing ||
                      !formData.name.trim() ||
                      !isPhoneValid ||
                      !formData.consent
                    }
                    className="w-full py-3 bg-accent hover:bg-accent-hover text-bg-primary font-medium rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed text-sm"
                  >
                    {isSubmitting ? 'Отправка...' : 'Отправить'}
                  </button>

                  {submitStatus === 'error' && (
                    <motion.div
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      role="alert"
                      className="text-red-400 text-xs text-center p-2 bg-red-400/10 rounded-xl"
                    >
                      Ошибка отправки. Попробуйте ещё раз или позвоните нам: {site.phoneDisplay}
                    </motion.div>
                  )}
                </form>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
