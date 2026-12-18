// Подготовка фото на стороне клиента: уменьшаем размер и пережимаем в JPEG,
// чтобы фотографии с телефона быстро отправлялись в заявку и в MAX.

export const MAX_PHOTO_ATTACHMENTS = 4;
const MAX_SOURCE_BYTES = 25 * 1024 * 1024;
const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 0.82;

function canvasToJpeg(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Не удалось обработать изображение'));
      },
      'image/jpeg',
      JPEG_QUALITY
    );
  });
}

function drawToCanvas(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number
): HTMLCanvasElement {
  const scale = Math.min(1, MAX_DIMENSION / Math.max(sourceWidth, sourceHeight));
  const width = Math.max(1, Math.round(sourceWidth * scale));
  const height = Math.max(1, Math.round(sourceHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Не удалось подготовить фото');

  ctx.fillStyle = '#111111';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(source, 0, 0, width, height);
  return canvas;
}

function loadViaImageElement(file: File): Promise<{ image: HTMLImageElement; release: () => void }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => resolve({ image, release: () => URL.revokeObjectURL(url) });
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Не удалось открыть изображение. Попробуйте JPG или PNG.'));
    };
    image.src = url;
  });
}

export async function prepareImageForUpload(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Можно прикрепить только изображение');
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error('Файл слишком большой — максимум 25 МБ');
  }

  let canvas: HTMLCanvasElement;

  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      try {
        if (!bitmap.width || !bitmap.height) {
          throw new Error('Пустое изображение');
        }
        canvas = drawToCanvas(bitmap, bitmap.width, bitmap.height);
      } finally {
        bitmap.close();
      }
    } catch {
      const loaded = await loadViaImageElement(file);
      try {
        if (!loaded.image.naturalWidth || !loaded.image.naturalHeight) {
          throw new Error('Не удалось открыть изображение. Попробуйте JPG или PNG.');
        }
        canvas = drawToCanvas(loaded.image, loaded.image.naturalWidth, loaded.image.naturalHeight);
      } finally {
        loaded.release();
      }
    }
  } else {
    const loaded = await loadViaImageElement(file);
    try {
      if (!loaded.image.naturalWidth || !loaded.image.naturalHeight) {
        throw new Error('Не удалось открыть изображение. Попробуйте JPG или PNG.');
      }
      canvas = drawToCanvas(loaded.image, loaded.image.naturalWidth, loaded.image.naturalHeight);
    } finally {
      loaded.release();
    }
  }

  const blob = await canvasToJpeg(canvas);
  const stamp = Date.now().toString(36);
  const random = Math.random().toString(36).slice(2, 6);
  return new File([blob], `photo-${stamp}-${random}.jpg`, {
    type: 'image/jpeg',
    lastModified: Date.now(),
  });
}
