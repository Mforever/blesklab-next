'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { MAX_PHOTO_ATTACHMENTS, prepareImageForUpload } from '@/lib/client-image';

export interface PhotoAttachment {
  id: string;
  file: File;
  previewUrl: string;
}

export function usePhotoAttachments(maxPhotos = MAX_PHOTO_ATTACHMENTS) {
  const [photos, setPhotos] = useState<PhotoAttachment[]>([]);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const photosRef = useRef<PhotoAttachment[]>([]);

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  useEffect(() => {
    return () => {
      photosRef.current.forEach((photo) => URL.revokeObjectURL(photo.previewUrl));
    };
  }, []);

  const addFiles = useCallback(
    async (input: FileList | File[] | null) => {
      if (!input) return;
      const files = Array.from(input);
      if (files.length === 0) return;

      setError('');
      const available = maxPhotos - photosRef.current.length;
      if (available <= 0) {
        setError(`Можно прикрепить не более ${maxPhotos} фото`);
        return;
      }

      const accepted = files.slice(0, available);
      if (files.length > available) {
        setError(`Можно прикрепить не более ${maxPhotos} фото — лишние не добавлены`);
      }

      setProcessing(true);
      try {
        const prepared: PhotoAttachment[] = [];
        for (const file of accepted) {
          try {
            const compressed = await prepareImageForUpload(file);
            prepared.push({
              id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
              file: compressed,
              previewUrl: URL.createObjectURL(compressed),
            });
          } catch (e) {
            setError((e as Error).message || 'Не удалось обработать фото');
          }
        }
        if (prepared.length > 0) {
          setPhotos((prev) => [...prev, ...prepared].slice(0, maxPhotos));
        }
      } finally {
        setProcessing(false);
      }
    },
    [maxPhotos]
  );

  const removePhoto = useCallback((id: string) => {
    setPhotos((prev) => {
      const target = prev.find((photo) => photo.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((photo) => photo.id !== id);
    });
    setError('');
  }, []);

  const clearPhotos = useCallback(() => {
    setPhotos((prev) => {
      prev.forEach((photo) => URL.revokeObjectURL(photo.previewUrl));
      return [];
    });
    setError('');
  }, []);

  return { photos, processing, error, addFiles, removePhoto, clearPhotos };
}
