'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { slugify } from '@/lib/content/schemas';
import { uploadImageFile } from '@/lib/admin/client';

export const inputClass =
  'w-full px-3 py-2 bg-bg-secondary rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-accent/50 text-sm text-text-primary placeholder-text-secondary/40';
export const btnPrimary =
  'inline-flex items-center justify-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover text-bg-primary rounded-lg text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed';
export const btnSecondary =
  'inline-flex items-center justify-center gap-2 px-4 py-2 border border-white/15 hover:border-accent hover:text-accent text-text-secondary rounded-lg text-sm font-medium transition-all disabled:opacity-50';
export const btnDanger =
  'inline-flex items-center justify-center gap-2 px-4 py-2 border border-red-500/40 text-red-400 hover:bg-red-500/10 rounded-lg text-sm font-medium transition-all disabled:opacity-50';
export const labelClass = 'block text-xs font-medium text-text-secondary mb-1.5';

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold">{title}</h1>
        {subtitle && <p className="text-text-secondary text-sm mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-bg-element rounded-xl border border-white/10 p-4 sm:p-5 ${className}`}>
      {children}
    </div>
  );
}

export function Notice({
  type,
  children,
}: {
  type: 'success' | 'error' | 'info';
  children: ReactNode;
}) {
  const styles =
    type === 'success'
      ? 'bg-green-500/10 text-green-400 border-green-500/20'
      : type === 'error'
        ? 'bg-red-500/10 text-red-400 border-red-500/20 whitespace-pre-line'
        : 'bg-accent/10 text-accent border-accent/20';
  return (
    <div role={type === 'error' ? 'alert' : 'status'} className={`text-xs border rounded-lg p-3 ${styles}`}>
      {children}
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      {children}
      {hint && <p className="text-[11px] text-text-secondary/50 mt-1">{hint}</p>}
    </div>
  );
}

export function SlugInput({
  value,
  onChange,
  source,
}: {
  value: string;
  onChange: (value: string) => void;
  source: string;
}) {
  return (
    <div>
      <label className={labelClass}>Slug (URL)</label>
      <div className="flex gap-2">
        <input
          className={inputClass}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="nazvanie-stati"
        />
        <button
          type="button"
          className={btnSecondary}
          onClick={() => onChange(slugify(source))}
          title="Сгенерировать из названия"
        >
          Из названия
        </button>
      </div>
      <p className="text-[11px] text-text-secondary/50 mt-1">Латиница, цифры и дефис. Должен быть уникальным.</p>
    </div>
  );
}

function useUpload(folder: string) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingCallback = useRef<((src: string) => void) | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [previewSrc, setPreviewSrc] = useState('');

  const revokePreview = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  const clearPreview = () => {
    revokePreview();
    setPreviewSrc('');
  };

  const openFileDialog = () => inputRef.current?.click();

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const result = await uploadImageFile(file, folder);
      // Локальное превью: файл попадёт на сервер только после деплоя,
      // поэтому показываем выбранное изображение сразу из памяти браузера.
      revokePreview();
      const localUrl = URL.createObjectURL(file);
      previewUrlRef.current = localUrl;
      setPreviewSrc(localUrl);
      pendingCallback.current?.(result.src);
    } catch (e) {
      setError((e as Error).message || 'Ошибка загрузки');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
      className="hidden"
      onChange={(e) => handleFile(e.target.files?.[0])}
    />
  );

  const uploadButton = (onUploaded: (src: string) => void) => {
    pendingCallback.current = onUploaded;
    return (
      <button type="button" className={btnSecondary} onClick={openFileDialog} disabled={uploading}>
        {uploading ? 'Загрузка...' : 'Загрузить файл'}
      </button>
    );
  };

  return { uploadButton, fileInput, error, previewSrc, clearPreview };
}

export function ImageRefField({
  label,
  value,
  onChange,
  folder,
  hint,
}: {
  label: string;
  value: { src: string; alt: string };
  onChange: (value: { src: string; alt: string }) => void;
  folder: string;
  hint?: string;
}) {
  const { uploadButton, fileInput, error, previewSrc, clearPreview } = useUpload(folder);
  const [failedSrc, setFailedSrc] = useState('');
  const displaySrc = value.src ? previewSrc || value.src : '';
  const failed = !!displaySrc && failedSrc === displaySrc;

  return (
    <div className="space-y-2">
      <label className={labelClass}>{label}</label>
      {displaySrc && (
        <div className="relative w-full max-w-xs aspect-video rounded-lg overflow-hidden bg-bg-secondary border border-white/10">
          {failed ? (
            <div className="w-full h-full flex items-center justify-center px-3 text-center text-[11px] text-text-secondary">
              Изображение пока недоступно на сервере. Оно появится после сохранения и деплоя.
            </div>
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={displaySrc}
              src={displaySrc}
              alt={value.alt || label}
              className="w-full h-full object-cover"
              onError={() => setFailedSrc(displaySrc)}
            />
          )}
        </div>
      )}
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          className={inputClass}
          value={value.src}
          onChange={(e) => {
            clearPreview();
            onChange({ ...value, src: e.target.value });
          }}
          placeholder="/images/... или https://..."
        />
        {uploadButton((src) => onChange({ ...value, src }))}
      </div>
      <input
        className={inputClass}
        value={value.alt}
        onChange={(e) => onChange({ ...value, alt: e.target.value })}
        placeholder="Alt-текст (описание изображения)"
      />
      {fileInput}
      {hint && <p className="text-[11px] text-text-secondary/50">{hint}</p>}
      {error && <p className="text-[11px] text-red-400">{error}</p>}
    </div>
  );
}

export function ImageUrlField({
  label,
  value,
  onChange,
  folder,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  folder: string;
  hint?: string;
}) {
  const { uploadButton, fileInput, error, previewSrc, clearPreview } = useUpload(folder);
  const [failedSrc, setFailedSrc] = useState('');
  const displaySrc = value ? previewSrc || value : '';
  const failed = !!displaySrc && failedSrc === displaySrc;

  return (
    <div className="space-y-2">
      <label className={labelClass}>{label}</label>
      {displaySrc && (
        <div className="relative w-full max-w-[220px] aspect-video rounded-lg overflow-hidden bg-bg-secondary border border-white/10">
          {failed ? (
            <div className="w-full h-full flex items-center justify-center px-3 text-center text-[11px] text-text-secondary">
              Изображение пока недоступно на сервере. Оно появится после сохранения и деплоя.
            </div>
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={displaySrc}
              src={displaySrc}
              alt={label}
              className="w-full h-full object-cover"
              onError={() => setFailedSrc(displaySrc)}
            />
          )}
        </div>
      )}
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          className={inputClass}
          value={value}
          onChange={(e) => {
            clearPreview();
            onChange(e.target.value);
          }}
          placeholder="/images/... или https://..."
        />
        {uploadButton((src) => onChange(src))}
      </div>
      {fileInput}
      {hint && <p className="text-[11px] text-text-secondary/50">{hint}</p>}
      {error && <p className="text-[11px] text-red-400">{error}</p>}
    </div>
  );
}
