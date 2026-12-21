import { NextResponse, type NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const ADMIN_COOKIE = 'admin_session';

async function isAuthenticated(request: NextRequest): Promise<boolean> {
  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  const secret = process.env.SESSION_SECRET || '';
  if (!token || secret.length < 16) return false;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
      algorithms: ['HS256'],
    });
    return payload.role === 'admin' && typeof payload.user === 'string';
  } catch {
    return false;
  }
}

function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true; // не-браузерные клиенты (curl, серверные скрипты)
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const allowedHosts = new Set<string>([request.nextUrl.host.toLowerCase()]);
    const host = request.headers.get('host')?.trim().toLowerCase();
    if (host) allowedHosts.add(host);
    const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim().toLowerCase();
    if (forwardedHost) allowedHosts.add(forwardedHost);
    return allowedHosts.has(originHost);
  } catch {
    return false;
  }
}

function withAdminHeaders(response: NextResponse): NextResponse {
  response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
  response.headers.set('Pragma', 'no-cache');
  response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  response.headers.set('Referrer-Policy', 'no-referrer');
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Защита от CSRF для изменяющих запросов к админ-API (дополнительно к SameSite=Lax).
  const isMutation = !['GET', 'HEAD', 'OPTIONS'].includes(request.method);
  if (pathname.startsWith('/api/') && isMutation && !isSameOrigin(request)) {
    return withAdminHeaders(
      NextResponse.json({ success: false, error: 'Запрос отклонён' }, { status: 403 })
    );
  }

  // Страница и API логина доступны без сессии
  if (pathname === '/admin/login' || pathname === '/api/admin/login') {
    if (pathname === '/admin/login' && (await isAuthenticated(request))) {
      return withAdminHeaders(NextResponse.redirect(new URL('/admin', request.url)));
    }
    return withAdminHeaders(NextResponse.next());
  }

  const authed = await isAuthenticated(request);
  if (authed) return withAdminHeaders(NextResponse.next());

  if (pathname.startsWith('/api/')) {
    return withAdminHeaders(
      NextResponse.json({ success: false, error: 'Требуется авторизация' }, { status: 401 })
    );
  }

  const loginUrl = new URL('/admin/login', request.url);
  loginUrl.searchParams.set('next', pathname + search);
  return withAdminHeaders(NextResponse.redirect(loginUrl));
}

export const config = {
  matcher: ['/admin', '/admin/:path*', '/api/admin', '/api/admin/:path*'],
};
