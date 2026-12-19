'use client';

import { useRef, type ChangeEvent } from 'react';
import Icon from '@/components/ui/Icon';
import type { PhotoAttachment } from '@/hooks/usePhotoAttachments';

interface PhotoFieldProps {
  id: string;
  photos: PhotoAttachment[];
  processing?: boolean;
  error?: string;
  maxPhotos?: number;
  onAdd: (files: FileList | File[] | null) => void | Promise<void>;
  onRemove: (id: string) => void;
  label?: string;
  hint?: string;
}

export default function PhotoField({
  id,
  photos,
  processing = false,
  error,
  maxPhotos = 4,
  onAdd,
  onRemove,
  label = 'Фото повреждения',
  hint = 'До 4 фото. Сжимаем автоматически.',
}: PhotoFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : null;
    e.target.value = '';
    if (files && files.length > 0) void onAdd(files);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-text-secondary">
          {label}
        </label>
        <span className="text-[11px] text-text-secondary/50">
          {photos.length}/{maxPhotos}
        </span>
      </div>

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        onChange={handleChange}
      />

      {photos.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border border-white/10 bg-bg-secondary"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.previewUrl}
                alt={photo.file.name}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => onRemove(photo.id)}
                className="absolute right-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white transition-colors hover:bg-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                aria-label="Удалить фото"
              >
                <Icon name="FaTimes" className="w-2.5 h-2.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={processing || photos.length >= maxPhotos}
          onClick={() => inputRef.current?.click()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-white/20 px-3 py-2 text-xs text-text-secondary transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span className="text-base leading-none">+</span>
          {processing ? 'Обработка...' : 'Добавить фото'}
        </button>
        {hint && <span className="text-[11px] text-text-secondary/50">{hint}</span>}
      </div>

      {error && (
        <p className="text-error/80 text-xs" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
