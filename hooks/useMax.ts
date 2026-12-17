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
async function postJSON(url: string, payload: unknown): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20_000);

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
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

export function useMax() {
  const sendOrder = useCallback(
    (params: SendOrderParams) => postJSON('/api/order', params),
    []
  );

  const sendReview = useCallback(
    (params: SendReviewParams) => postJSON('/api/review', params),
    []
  );

  return { sendOrder, sendReview };
}
