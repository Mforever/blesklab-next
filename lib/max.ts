// Отправка сообщений через API мессенджера MAX.
// Проверка TLS всегда включена. Если на сервере отсутствует корневой сертификат
// Russian Trusted Root CA, укажите путь к нему в MAX_CA_CERT_PATH или NODE_EXTRA_CA_CERTS.
import fs from 'fs';
import https from 'https';

const MAX_API_HOST = 'platform-api2.max.ru';
const MAX_API_PATH = '/messages';
const MAX_TIMEOUT_MS = 10_000;

export interface MaxMessagePayload {
  text: string;
  notify?: boolean;
  format?: 'markdown' | 'html' | 'text';
}

function loadCaCertificate(): string | undefined {
  const certPath = process.env.MAX_CA_CERT_PATH;
  if (!certPath) return undefined;
  try {
    return fs.readFileSync(certPath, 'utf8');
  } catch (error) {
    console.error('[max] Не удалось прочитать MAX_CA_CERT_PATH:', certPath, error);
    return undefined;
  }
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
      format: opts.format ?? 'text',
    });

    const fullPath = `${MAX_API_PATH}?chat_id=${encodeURIComponent(chatId)}`;
    const ca = loadCaCertificate();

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
        ...(ca ? { ca } : {}),
        signal: AbortSignal.timeout(MAX_TIMEOUT_MS),
      },
      (res) => {
        let raw = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          const status = res.statusCode || 0;
          if (status >= 300) {
            console.error('[max] HTTP error:', status, raw.slice(0, 500));
            resolve(null);
            return;
          }
          try {
            resolve(raw ? JSON.parse(raw) : { ok: true });
          } catch {
            console.error('[max] Некорректный JSON ответа:', raw.slice(0, 200));
            resolve(null);
          }
        });
      }
    );

    req.on('timeout', () => {
      console.error('[max] Таймаут запроса');
      req.destroy();
      resolve(null);
    });

    req.on('error', (error) => {
      console.error('[max] Ошибка запроса:', error.message);
      resolve(null);
    });

    req.write(body);
    req.end();
  });
}
