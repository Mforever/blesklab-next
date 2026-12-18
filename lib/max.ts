// Отправка сообщений через API мессенджера MAX.
// По умолчанию используем botapi.max.ru: у него публичный сертификат,
// который доверен стандартным хранилищам. Если задан MAX_API_HOST (можно
// несколько хостов через запятую), используем его; иначе при сетевой ошибке
// пробуем platform-api.max.ru. Для нестандартных CA поддерживается MAX_CA_CERT_PATH.
import fs from 'fs';
import https from 'https';

const DEFAULT_MAX_API_HOSTS = ['botapi.max.ru', 'platform-api.max.ru'];
const MAX_API_PATH = '/messages';
const MAX_TIMEOUT_MS = 10_000;

export interface MaxMessagePayload {
  text: string;
  notify?: boolean;
  format?: 'markdown' | 'html';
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

function getApiHosts(): string[] {
  const raw = process.env.MAX_API_HOST;
  if (raw && raw.trim()) {
    const hosts = raw
      .split(',')
      .map((host) => host.trim())
      .filter(Boolean);
    if (hosts.length > 0) return hosts;
  }
  return DEFAULT_MAX_API_HOSTS;
}

function postToHost(
  host: string,
  chatId: string,
  token: string,
  body: string
): Promise<{ status: number; raw: string }> {
  return new Promise((resolve, reject) => {
    const fullPath = `${MAX_API_PATH}?chat_id=${encodeURIComponent(chatId)}`;
    const ca = loadCaCertificate();

    const req = https.request(
      {
        hostname: host,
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
        res.on('end', () => resolve({ status: res.statusCode || 0, raw }));
      }
    );

    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

/**
 * Отправить сообщение в MAX.
 * @returns объект ответа MAX API при успехе, или null при ошибке.
 */
export async function sendMaxMessage(
  text: string,
  chatId: string,
  token: string,
  opts: { notify?: boolean; format?: 'markdown' | 'html' } = {}
): Promise<unknown | null> {
  const payload: MaxMessagePayload = {
    text,
    notify: opts.notify ?? true,
  };
  // В API MAX поле format принимает только markdown/html; для обычного текста его нельзя передавать.
  if (opts.format) payload.format = opts.format;
  const body = JSON.stringify(payload);

  const hosts = getApiHosts();
  let lastError = '';

  for (const host of hosts) {
    try {
      const { status, raw } = await postToHost(host, chatId, token, body);
      if (status >= 300) {
        console.error(`[max] ${host} HTTP error:`, status, raw.slice(0, 500));
        return null;
      }
      try {
        return raw ? JSON.parse(raw) : { ok: true };
      } catch {
        console.error('[max] Некорректный JSON ответа:', raw.slice(0, 200));
        return null;
      }
    } catch (error) {
      lastError = (error as Error).message;
      console.error(`[max] ${host}: ошибка запроса:`, lastError);
    }
  }

  console.error('[max] Не удалось отправить сообщение ни через один хост:', lastError);
  return null;
}
