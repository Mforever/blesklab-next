// lib/max.ts
// Отправка сообщений через API мессенджера MAX.
// Используем https.request с отключённой проверкой TLS именно для домена
// platform-api2.max.ru (сертификат Russian Trusted Root CA не установлен на сервере).
import https from 'https';

const MAX_API_HOST = 'platform-api2.max.ru';
const MAX_API_PATH = '/messages';

export interface MaxMessagePayload {
  text: string;
  notify?: boolean;
  format?: 'markdown' | 'html' | 'text';
}

/**
 * Отправить сообщение в MAX.
 * @returns объект ответа MAX API при успехе, или null при ошибке.
 */
export function sendMaxMessage(
  text: string,
  chatId: string,
  token: string,
  opts: { notify?: boolean; format?: 'markdown' | 'html' | 'text' } = {}
): Promise<unknown | null> {
  return new Promise((resolve) => {
    const body = JSON.stringify({
      text,
      notify: opts.notify ?? true,
      format: opts.format ?? 'markdown',
    });

    const fullPath = `${MAX_API_PATH}?chat_id=${encodeURIComponent(chatId)}`;

    const req = https.request(
      {
        hostname: MAX_API_HOST,
        path: fullPath,
        method: 'POST',
        headers: {
          Authorization: token,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body, 'utf8'),
        },
        rejectUnauthorized: false, // только для MAX (Russian Root CA отсутствует на сервере)
      },
      (res) => {
        let raw = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          try {
            const data = raw ? JSON.parse(raw) : null;
            resolve(data && (res.statusCode || 0) < 300 ? data : null);
          } catch {
            resolve(null);
          }
        });
      }
    );

    req.on('error', () => resolve(null));
    req.write(body);
    req.end();
  });
}