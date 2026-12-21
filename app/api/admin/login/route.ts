import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE,
  SESSION_TTL_SECONDS,
  createSessionToken,
  isAdminConfigured,
  verifyAdminCredentials,
} from '@/lib/admin/auth';
import { checkRateLimit, getClientIp, isRateLimited, rateLimitResponse } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`admin-login:${ip}`, 5, 10 * 60 * 1000);
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSec);

  if (!isAdminConfigured()) {
    console.error('[admin] Вход невозможен: не заданы ADMIN_USER и ADMIN_PASSWORD_HASH');
    return NextResponse.json(
      { success: false, error: 'Вход временно недоступен' },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Некорректный запрос' }, { status: 400 });
  }

  const { user, password } = (body || {}) as { user?: unknown; password?: unknown };
  if (typeof user !== 'string' || typeof password !== 'string' || !user.trim() || !password) {
    return NextResponse.json({ success: false, error: 'Введите логин и пароль' }, { status: 400 });
  }

  const cleanUser = user.trim();
  if (cleanUser.length > 100 || password.length > 200) {
    return NextResponse.json({ success: false, error: 'Неверный логин или пароль' }, { status: 401 });
  }

  // Дополнительный лимит неудачных попыток на логин: защищает от распределённого
  // перебора с разных IP, но успешные входы его не расходуют.
  const userKey = `admin-login-user:${cleanUser.toLowerCase()}`;
  const userWindowMs = 10 * 60 * 1000;
  const userBlocked = isRateLimited(userKey, 10);
  if (userBlocked.limited) return rateLimitResponse(userBlocked.retryAfterSec);

  const ok = await verifyAdminCredentials(cleanUser, password);
  if (!ok) {
    checkRateLimit(userKey, 10, userWindowMs);
    return NextResponse.json({ success: false, error: 'Неверный логин или пароль' }, { status: 401 });
  }

  let token: string;
  try {
    token = await createSessionToken(cleanUser);
  } catch (error) {
    console.error('[admin] Ошибка создания сессии:', error);
    return NextResponse.json(
      { success: false, error: 'Не удалось выполнить вход. Попробуйте позже.' },
      { status: 500 }
    );
  }

  const response = NextResponse.json({ success: true, user: cleanUser });
  response.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
  return response;
}
