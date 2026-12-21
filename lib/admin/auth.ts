import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';

export const ADMIN_COOKIE = 'admin_session';
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 дней

// Валидный bcrypt-хеш для выравнивания времени ответа при неверном логине
// или отсутствии настроенного пароля. Не является секретом.
const DUMMY_PASSWORD_HASH = '$2b$12$65lAs2plyS/K9OxSZPHgH.jaEJ9Y9gFpuKAYjcx/rDIJxYx4dEk4G';

function getSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET || '';
  if (secret.length < 16) {
    throw new Error('SESSION_SECRET не задан (минимум 16 символов)');
  }
  return new TextEncoder().encode(secret);
}

function safeStringEqual(a: string, b: string): boolean {
  const left = crypto.createHash('sha256').update(a).digest();
  const right = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(left, right);
}

export async function createSessionToken(user: string): Promise<string> {
  return new SignJWT({ role: 'admin', user })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .setSubject(user)
    .sign(getSecret());
}

export async function verifySessionToken(token: string): Promise<{ user: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(), { algorithms: ['HS256'] });
    if (payload.role !== 'admin' || typeof payload.user !== 'string') return null;
    return { user: payload.user };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<{ user: string } | null> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function isAdminConfigured(): boolean {
  const hasHash = Boolean(process.env.ADMIN_PASSWORD_HASH);
  const hasDevPlain = process.env.NODE_ENV !== 'production' && Boolean(process.env.ADMIN_PASSWORD);
  return Boolean(process.env.ADMIN_USER && (hasHash || hasDevPlain));
}

export async function verifyAdminCredentials(user: string, password: string): Promise<boolean> {
  const envUser = process.env.ADMIN_USER || '';
  const hash = process.env.ADMIN_PASSWORD_HASH || '';
  const plain = process.env.ADMIN_PASSWORD || '';

  const userOk = Boolean(envUser) && safeStringEqual(user, envUser);
  // bcrypt.compare выполняем всегда, чтобы не раскрывать существование логина по времени ответа.
  const hashToCheck = hash || DUMMY_PASSWORD_HASH;
  let passwordOk = false;
  try {
    passwordOk = await bcrypt.compare(password, hashToCheck);
  } catch {
    passwordOk = false;
  }

  if (hash) return userOk && passwordOk;

  // Резервный простой пароль допустим только вне production (для локальной разработки).
  if (plain && process.env.NODE_ENV !== 'production') {
    return userOk && safeStringEqual(password, plain);
  }

  return false;
}
