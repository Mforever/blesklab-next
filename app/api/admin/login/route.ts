import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE,
  SESSION_TTL_SECONDS,
  createSessionToken,
  isAdminConfigured,
  verifyAdminCredentials,
} from '@/lib/admin/auth';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`admin-login:${ip}`, 5, 10 * 60 * 1000);
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSec);

  if (!isAdminConfigured()) {
    return NextResponse.json(
      { success: false, error: 'Админка не настроена: задайте ADMIN_USER и ADMIN_PASSWORD_HASH в переменных окружения' },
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

  const ok = await verifyAdminCredentials(user.trim(), password);
  if (!ok) {
    return NextResponse.json({ success: false, error: 'Неверный логин или пароль' }, { status: 401 });
  }

  let token: string;
  try {
    token = await createSessionToken(user.trim());
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }

  const response = NextResponse.json({ success: true, user: user.trim() });
  response.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
  return response;
}
