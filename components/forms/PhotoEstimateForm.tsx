// components/forms/PhotoEstimateForm.tsx
'use client';

import { useId, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Icon from '@/components/ui/Icon';
import PhotoField from '@/components/forms/PhotoField';
import { useMax } from '@/hooks/useMax';
import { usePhotoAttachments } from '@/hooks/usePhotoAttachments';
import { useSite } from '@/contexts/SiteContext';
import { useYandexGoal } from '@/hooks/useYandexGoal';
import { isPhoneComplete, normalizePhoneInput } from '@/lib/phone';

interface PhotoEstimateFormProps {
  serviceName: string;
  source: string;
  title?: string;
  description?: string;
  className?: string;
}

const EMPTY_FORM = {
  name: '',
  phone: '+7',
  car: '',
  message: '',
  website: '',
  consent: false,
};

export default function PhotoEstimateForm({
  serviceName,
  source,
  title = 'Оценить по фото',
  description = 'Пришлите фото повреждения — мастер посмотрит и перезвонит с ориентировочной стоимостью.',
  className = '',
}: PhotoEstimateFormProps) {
  const idPrefix = useId();
  const site = useSite();
  const { sendOrder } = useMax();
  const { sendGoal } = useYandexGoal();
  const { photos, processing, error: photoError, addFiles, removePhoto, clearPhotos } = usePhotoAttachments();

  const [formData, setFormData] = useState(EMPTY_FORM);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'success' | 'error' | null>(null);

  const handlePhoneChange = (value: string) => {
    const formatted = normalizePhoneInput(value);
    setFormData((prev) => ({ ...prev, phone: formatted }));
    const digitsOnly = formatted.replace(/\D/g, '');
    if (digitsOnly.length === 11) setPhoneError(null);
    else if (digitsOnly.length > 1) setPhoneError('Введите номер полностью');
    else setPhoneError(null);
  };

  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setPhoneError(null);
    setSubmitStatus(null);
    clearPhotos();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isPhoneComplete(formData.phone)) {
      setPhoneError('Введите номер телефона полностью');
      return;
    }
    if (!formData.consent) return;

    setIsSubmitting(true);
    setSubmitStatus(null);

    const success = await sendOrder(
      {
        name: formData.name.trim(),
        phone: formData.phone,
        car: formData.car.trim() || undefined,
        service: serviceName,
        message: formData.message.trim() || undefined,
        source,
        consent: formData.consent,
        honeypot: formData.website || undefined,
      },
      photos.map((photo) => photo.file)
    );

    if (success) {
      sendGoal('form_submit', {
        service_type: 'general',
        service_name: serviceName,
        promo: 'none',
      });
      setSubmitStatus('success');
      clearPhotos();
    } else {
      setSubmitStatus('error');
    }

    setIsSubmitting(false);
  };

  const phoneValid = isPhoneComplete(formData.phone);
  const inputClass =
    'w-full px-4 py-3 bg-bg-secondary rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 text-text-primary placeholder-text-secondary/50 text-sm transition-all';

  if (submitStatus === 'success') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className={`bg-bg-element rounded-2xl border border-white/10 p-6 sm:p-8 text-center space-y-5 ${className}`}
      >
        <div className="w-16 h-16 rounded-full bg-green-400/10 text-green-400 flex items-center justify-center mx-auto">
          <Icon name="FaCheckCircle" className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-semibold">Заявка отправлена!</h3>
          <p className="text-text-secondary text-sm max-w-md mx-auto">
            Продолжим в Telegram… Мастер изучит фото и свяжется с вами, чтобы уточнить детали и стоимость.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
          <a
            href={site.telegram}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 py-3 px-5 bg-accent hover:bg-accent-hover text-bg-primary font-medium rounded-xl transition-all text-sm inline-flex items-center justify-center gap-2"
          >
            <Icon name="FaTelegram" className="w-4 h-4" />
            Продолжить в Telegram
          </a>
          <button
            type="button"
            onClick={resetForm}
            className="flex-1 py-3 px-5 border border-white/15 hover:border-accent hover:text-accent text-text-secondary font-medium rounded-xl transition-all text-sm"
          >
            Отправить ещё заявку
          </button>
        </div>
        <p className="text-xs text-text-secondary/50">
          Или просто дождитесь звонка — мастер свяжется с вами.
        </p>
      </motion.div>
    );
  }

  return (
    <div className={`bg-bg-element rounded-2xl border border-white/10 p-5 sm:p-6 ${className}`}>
      <div className="mb-4">
        <h3 className="text-lg sm:text-xl font-bold">{title}</h3>
        <p className="text-text-secondary text-sm mt-1">{description}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Honeypot для ботов */}
        <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
          <label htmlFor={`${idPrefix}-website`}>Сайт</label>
          <input
            id={`${idPrefix}-website`}
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={formData.website}
            onChange={(e) => setFormData({ ...formData, website: e.target.value })}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${idPrefix}-name`} className="sr-only">
              Ваше имя
            </label>
            <input
              id={`${idPrefix}-name`}
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ваше имя *"
              required
              maxLength={100}
              autoComplete="name"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor={`${idPrefix}-phone`} className="sr-only">
              Телефон
            </label>
            <input
              id={`${idPrefix}-phone`}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={formData.phone}
              onChange={(e) => handlePhoneChange(e.target.value)}
              placeholder="+7 (___) ___-__-__"
              className={`w-full px-4 py-3 bg-bg-secondary rounded-xl focus:outline-none focus:ring-2 text-text-primary text-base tracking-wider transition-all ${
                formData.phone.length > 2 && phoneError
                  ? 'ring-1 ring-red-500/30 focus:ring-red-500/50'
                  : phoneValid
                    ? 'ring-1 ring-green-500/30 focus:ring-green-500/50'
                    : 'focus:ring-accent/50'
              }`}
            />
            {phoneError && formData.phone.length > 2 && (
              <p className="text-red-400/80 text-xs mt-1" role="alert">
                {phoneError}
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor={`${idPrefix}-car`} className="sr-only">
            Марка и модель авто
          </label>
          <input
            id={`${idPrefix}-car`}
            type="text"
            value={formData.car}
            onChange={(e) => setFormData({ ...formData, car: e.target.value })}
            placeholder="Марка и модель авто"
            maxLength={120}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor={`${idPrefix}-message`} className="sr-only">
            Описание повреждения
          </label>
          <textarea
            id={`${idPrefix}-message`}
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            placeholder="Опишите повреждение: где находится, размер, когда появилось (необязательно)"
            maxLength={2000}
            rows={3}
            className={`${inputClass} resize-none`}
          />
        </div>

        <PhotoField
          id={`${idPrefix}-photos`}
          photos={photos}
          processing={processing}
          error={photoError}
          onAdd={addFiles}
          onRemove={removePhoto}
          label="Фото повреждения"
          hint="До 4 фото. Видео можно отправить в Telegram."
        />

        <div className="flex items-start gap-2.5">
          <input
            id={`${idPrefix}-consent`}
            type="checkbox"
            checked={formData.consent}
            onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
            className="mt-0.5 w-4 h-4 shrink-0 rounded bg-bg-secondary border border-white/20 accent-[var(--color-accent)] cursor-pointer"
          />
          <label
            htmlFor={`${idPrefix}-consent`}
            className="text-[11px] leading-snug text-text-secondary cursor-pointer"
          >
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

        {submitStatus === 'error' && (
          <div
            role="alert"
            className="text-red-400 text-xs text-center p-2 bg-red-400/10 rounded-xl"
          >
            Не удалось отправить заявку. Попробуйте ещё раз или позвоните нам: {site.phoneDisplay}
          </div>
        )}

        <button
          type="submit"
          disabled={
            isSubmitting ||
            processing ||
            !formData.name.trim() ||
            !phoneValid ||
            !formData.consent
          }
          className="w-full py-3 bg-accent hover:bg-accent-hover text-bg-primary font-medium rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed text-sm"
        >
          {isSubmitting ? 'Отправка...' : 'Отправить заявку'}
        </button>
      </form>
    </div>
  );
}
