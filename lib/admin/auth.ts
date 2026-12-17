import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';

export const ADMIN_COOKIE = 'admin_session';
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 дней

function getSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET || '';
  if (secret.length < 16) {
    throw new Error('SESSION_SECRET не задан (минимум 16 символов)');
  }
  return new TextEncoder().encode(secret);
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
    const { payload } = await jwtVerify(token, getSecret());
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
  return Boolean(
    process.env.ADMIN_USER &&
    (process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD)
  );
}

export async function verifyAdminCredentials(user: string, password: string): Promise<boolean> {
  const envUser = process.env.ADMIN_USER || '';
  const hash = process.env.ADMIN_PASSWORD_HASH || '';
  const plain = process.env.ADMIN_PASSWORD || '';

  if (!envUser) return false;
  if (user !== envUser) return false;

  if (hash) {
    try {
      return await bcrypt.compare(password, hash);
    } catch {
      return false;
    }
  }

  // Резервный простой пароль допустим только вне production (для локальной разработки).
  if (plain && process.env.NODE_ENV !== 'production') {
    return password === plain;
  }

  return false;
}
