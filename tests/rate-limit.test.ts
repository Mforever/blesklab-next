import { afterEach, describe, expect, it } from 'vitest';
import { checkRateLimit, getClientIp, isRateLimited } from '@/lib/rate-limit';

describe('rate-limit', () => {
  it('ограничивает число попыток и считает ретрай', () => {
    const key = `test-limit-${Math.random()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    const blocked = checkRateLimit(key, 2, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
    expect(isRateLimited(key, 2).limited).toBe(true);
  });

  it('isRateLimited не увеличивает счётчик', () => {
    const key = `test-peek-${Math.random()}`;
    expect(isRateLimited(key, 3).limited).toBe(false);
    expect(isRateLimited(key, 3).limited).toBe(false);
    checkRateLimit(key, 3, 60_000);
    expect(isRateLimited(key, 3).limited).toBe(false);
  });
});

describe('getClientIp', () => {
  it('предпочитает x-real-ip от прокси', () => {
    const request = new Request('http://localhost/', {
      headers: { 'x-real-ip': '203.0.113.10', 'x-forwarded-for': '1.2.3.4, 10.0.0.1' },
    });
    expect(getClientIp(request)).toBe('203.0.113.10');
  });

  it('берёт последний адрес из x-forwarded-for, а не подделываемый первый', () => {
    const request = new Request('http://localhost/', {
      headers: { 'x-forwarded-for': '1.2.3.4, 10.0.0.1' },
    });
    expect(getClientIp(request)).toBe('10.0.0.1');
  });

  it('возвращает unknown без заголовков', () => {
    expect(getClientIp(new Request('http://localhost/'))).toBe('unknown');
  });
});

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
});

describe('admin auth', () => {
  it('проверяет пароль по bcrypt-хешу и отклоняет неверные данные', async () => {
    const { hash } = await import('bcryptjs');
    const { isAdminConfigured, verifyAdminCredentials } = await import('@/lib/admin/auth');
    process.env.ADMIN_USER = 'tester';
    process.env.ADMIN_PASSWORD_HASH = await hash('correct-horse', 4);
    delete process.env.ADMIN_PASSWORD;

    expect(isAdminConfigured()).toBe(true);
    expect(await verifyAdminCredentials('tester', 'correct-horse')).toBe(true);
    expect(await verifyAdminCredentials('tester', 'wrong')).toBe(false);
    expect(await verifyAdminCredentials('other', 'correct-horse')).toBe(false);
  });

  it('выпускает и проверяет сессионный токен', async () => {
    const { createSessionToken, verifySessionToken } = await import('@/lib/admin/auth');
    process.env.SESSION_SECRET = 'test-secret-for-vitest-only-0123456789';

    const token = await createSessionToken('tester');
    expect(await verifySessionToken(token)).toEqual({ user: 'tester' });
    expect(await verifySessionToken(`${token}tampered`)).toBeNull();
    expect(await verifySessionToken('not-a-jwt')).toBeNull();
  });

  it('отклоняет токен, подписанный чужим секретом', async () => {
    const { createSessionToken, verifySessionToken } = await import('@/lib/admin/auth');
    process.env.SESSION_SECRET = 'test-secret-for-vitest-only-0123456789';
    const token = await createSessionToken('tester');
    process.env.SESSION_SECRET = 'another-secret-for-vitest-only-9876543210';
    expect(await verifySessionToken(token)).toBeNull();
  });
});
