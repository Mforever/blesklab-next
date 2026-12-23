// Клиентские утилиты аналитики статей (без серверных импортов).

const VISITOR_KEY = 'lab_visitor_id';

export type ArticleTrackEvent = 'view' | 'finish' | 'vote';
export type ArticleVote = 'up' | 'down';

export interface ArticleTrackPayload {
  slug: string;
  event: ArticleTrackEvent;
  visitorId: string;
  vote?: ArticleVote;
}

/** Стабильный обезличенный идентификатор браузера (без cookie и персональных данных). */
export function getVisitorId(): string {
  try {
    const saved = localStorage.getItem(VISITOR_KEY);
    if (saved && saved.length >= 8) return saved;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    localStorage.setItem(VISITOR_KEY, generated);
    return generated;
  } catch {
    // Приватный режим / localStorage недоступен — используем временный id на сессию страницы.
    return `tmp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

/** Локальная дата браузера YYYY-MM-DD (для дедупликации просмотров раз в сутки). */
export function localDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function readLocalStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeLocalStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore
  }
}

/** Отправляет событие аналитики; не бросает ошибок и не блокирует интерфейс. */
export function sendArticleEvent(payload: ArticleTrackPayload): void {
  try {
    const body = JSON.stringify(payload);
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      if (navigator.sendBeacon('/api/articles/stats', blob)) return;
    }
    void fetch('/api/articles/stats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // ignore
  }
}
