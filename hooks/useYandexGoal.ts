// hooks/useYandexGoal.ts
'use client';

import { useCallback } from 'react';

type GoalParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    ym: (counterId: number, action: string, goalName: string, params?: GoalParams) => void;
  }
}

export const useYandexGoal = () => {
  const counterId = 108982663;

  const sendGoal = useCallback((goalName: string, params?: GoalParams) => {
    if (!counterId) {
      console.warn('Yandex Metrika: ID not set');
      return;
    }

    try {
      if (typeof window !== 'undefined' && window.ym) {
        window.ym(counterId, 'reachGoal', goalName, params);
        console.log(`Yandex Goal sent: ${goalName}`, params);
      } else {
        console.warn('Yandex Metrika: ym function not available yet');
      }
    } catch (error) {
      console.error('Yandex Goal error:', error);
    }
  }, []);

  return { sendGoal };
};