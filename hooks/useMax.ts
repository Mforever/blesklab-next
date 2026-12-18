'use client';

import { useCallback } from 'react';

export interface SendOrderParams {
  name: string;
  phone: string;
  car?: string;
  service?: string;
  message?: string;
  source?: string;
  selectedZones?: string;
  totalPrice?: number;
  packageName?: string;
  bonus?: string;
  ceramicClass?: string;
  ceramicType?: string;
  ceramicPrice?: number;
  promotion?: string;
  promoCode?: string;
  consent: boolean;
  honeypot?: string;
}

export interface SendReviewParams {
  name: string;
  carModel: string;
  service: string;
  rating: number;
  text: string;
  honeypot?: string;
}

// Заявки и отзывы отправляются на собственные API-роуты Next.js.
// Токен бота хранится только на сервере (MAX_BOT_TOKEN) и в браузер не попадает.
async function postRequest(
  url: string,
  body: BodyInit,
  headers?: HeadersInit,
  timeoutMs = 20_000
): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body,
      signal: controller.signal,
    }).finally(() => clearTimeout(timer));

    const data = await response.json().catch(() => null);

    if (!response.ok || !data || !data.success) {
      console.error(`${url} error:`, response.status, data);
      return false;
    }

    return true;
  } catch (error) {
    console.error(`${url} network error:`, error);
    return false;
  }
}

function postJSON(url: string, payload: unknown): Promise<boolean> {
  return postRequest(url, JSON.stringify(payload), { 'Content-Type': 'application/json' });
}

export function useMax() {
  const sendOrder = useCallback(
    (params: SendOrderParams, photos: File[] = []) => {
      if (photos.length === 0) {
        return postJSON('/api/order', params);
      }

      const formData = new FormData();
      formData.append('payload', JSON.stringify(params));
      photos.forEach((photo) => {
        formData.append('photos', photo, photo.name);
      });
      // Загрузка фото и пересылка в MAX может занять чуть больше времени.
      return postRequest('/api/order', formData, undefined, 45_000);
    },
    []
  );

  const sendReview = useCallback(
    (params: SendReviewParams) => postJSON('/api/review', params),
    []
  );

  return { sendOrder, sendReview };
}
