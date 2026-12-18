// Отправка сообщений через API мессенджера MAX.
// По умолчанию используем botapi.max.ru: у него публичный сертификат,
// который доверен стандартным хранилищам. Если задан MAX_API_HOST (можно
// несколько хостов через запятую), используем его; иначе при сетевой ошибке
// пробуем platform-api.max.ru. Для нестандартных CA поддерживается MAX_CA_CERT_PATH.
import fs from 'fs';
import https from 'https';

const DEFAULT_MAX_API_HOSTS = ['botapi.max.ru', 'platform-api.max.ru'];
const MAX_TIMEOUT_MS = 10_000;
const MAX_UPLOAD_TIMEOUT_MS = 20_000;

export interface MaxMessageAttachment {
  type: 'image';
  payload: { token: string };
}

export interface MaxMessagePayload {
  text: string;
  notify?: boolean;
  format?: 'markdown' | 'html';
  attachments?: MaxMessageAttachment[];
}

export interface MaxUploadImage {
  buffer: Buffer;
  filename: string;
  contentType: string;
}

export interface MaxSendOptions {
  notify?: boolean;
  format?: 'markdown' | 'html';
  attachments?: MaxMessageAttachment[];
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

function requestHost(
  host: string,
  method: 'GET' | 'POST',
  path: string,
  token: string,
  body: string | undefined,
  extraHeaders: Record<string, string> = {},
  timeoutMs = MAX_TIMEOUT_MS
): Promise<{ status: number; raw: string }> {
  return new Promise((resolve, reject) => {
    const ca = loadCaCertificate();
    const headers: Record<string, string | number> = {
      Authorization: token,
      ...extraHeaders,
    };
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(body, 'utf8');
    }

    const req = https.request(
      {
        hostname: host,
        path,
        method,
        headers,
        ...(ca ? { ca } : {}),
        signal: AbortSignal.timeout(timeoutMs),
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
    if (body !== undefined) req.write(body);
    req.end();
  });
}

function postToHost(
  host: string,
  chatId: string,
  token: string,
  body: string
): Promise<{ status: number; raw: string }> {
  const fullPath = `/messages?chat_id=${encodeURIComponent(chatId)}`;
  return requestHost(host, 'POST', fullPath, token, body);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function findUploadToken(value: unknown, depth = 0): string | null {
  if (!value || depth > 5) return null;
  if (typeof value !== 'object') return null;
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findUploadToken(item, depth + 1);
      if (found) return found;
    }
    return null;
  }
  const obj = value as Record<string, unknown>;
  if (typeof obj.token === 'string' && obj.token.trim()) return obj.token.trim();
  for (const key of Object.keys(obj)) {
    const found = findUploadToken(obj[key], depth + 1);
    if (found) return found;
  }
  return null;
}

async function requestImageUploadUrl(host: string, token: string): Promise<string | null> {
  try {
    const { status, raw } = await requestHost(
      host,
      'POST',
      '/uploads?type=image',
      token,
      undefined,
      { Accept: 'application/json' },
      MAX_TIMEOUT_MS
    );
    if (status >= 300) {
      console.error(`[max] ${host} uploads HTTP error:`, status, raw.slice(0, 300));
      return null;
    }
    const parsed = raw ? JSON.parse(raw) : null;
    const url = parsed && typeof parsed.url === 'string' ? parsed.url : '';
    if (!url) {
      console.error(`[max] ${host} uploads: в ответе нет url`, raw.slice(0, 200));
      return null;
    }
    return url;
  } catch (error) {
    console.error(`[max] ${host} uploads: ошибка запроса:`, (error as Error).message);
    return null;
  }
}

async function uploadImageToUrl(
  uploadUrl: string,
  image: MaxUploadImage
): Promise<string | null> {
  try {
    const form = new FormData();
    const bytes = new Uint8Array(image.buffer.byteLength);
    bytes.set(image.buffer);
    form.append('data', new Blob([bytes], { type: image.contentType }), image.filename);

    const response = await fetch(uploadUrl, {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(MAX_UPLOAD_TIMEOUT_MS),
    });
    const raw = await response.text();
    if (!response.ok) {
      console.error('[max] загрузка изображения HTTP error:', response.status, raw.slice(0, 300));
      return null;
    }
    let parsed: unknown = null;
    try {
      parsed = raw ? JSON.parse(raw) : null;
    } catch {
      parsed = null;
    }
    const uploadToken = findUploadToken(parsed);
    if (!uploadToken) {
      console.error('[max] загрузка изображения: в ответе нет token', raw.slice(0, 200));
      return null;
    }
    return uploadToken;
  } catch (error) {
    console.error('[max] загрузка изображения: ошибка запроса:', (error as Error).message);
    return null;
  }
}

/**
 * Загрузить изображение в MAX и получить токен для вложения.
 * Для каждого файла вызывается отдельный /uploads?type=image.
 */
export async function uploadMaxImage(
  image: MaxUploadImage,
  token: string
): Promise<string | null> {
  for (const host of getApiHosts()) {
    const uploadUrl = await requestImageUploadUrl(host, token);
    if (!uploadUrl) continue;
    const uploadedToken = await uploadImageToUrl(uploadUrl, image);
    if (uploadedToken) return uploadedToken;
  }
  return null;
}

/**
 * Отправить сообщение в MAX.
 * @returns объект ответа MAX API при успехе, или null при ошибке.
 */
export async function sendMaxMessage(
  text: string,
  chatId: string,
  token: string,
  opts: MaxSendOptions = {}
): Promise<unknown | null> {
  const payload: MaxMessagePayload = {
    text,
    notify: opts.notify ?? true,
  };
  // В API MAX поле format принимает только markdown/html; для обычного текста его нельзя передавать.
  if (opts.format) payload.format = opts.format;
  if (opts.attachments && opts.attachments.length > 0) {
    payload.attachments = opts.attachments.slice(0, 12);
  }
  const body = JSON.stringify(payload);

  const hosts = getApiHosts();
  const maxAttempts = payload.attachments ? 3 : 1;
  let lastError = '';

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    let retryAttachment = false;

    for (const host of hosts) {
      try {
        const { status, raw } = await postToHost(host, chatId, token, body);
        if (status >= 300) {
          console.error(`[max] ${host} HTTP error:`, status, raw.slice(0, 500));
          // Файл мог ещё обрабатываться на стороне MAX — повторяем с паузой.
          if (status === 400 && raw.includes('attachment.not.ready') && attempt < maxAttempts - 1) {
            retryAttachment = true;
            break;
          }
          continue;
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

    if (retryAttachment) {
      await sleep(1200 * (attempt + 1));
      continue;
    }
    break;
  }

  console.error('[max] Не удалось отправить сообщение ни через один хост:', lastError);
  return null;
}
