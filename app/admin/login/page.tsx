'use client';

import { Suspense, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [user, setUser] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user, password }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.success) {
        setError(data?.error || 'Ошибка входа');
        setSubmitting(false);
        return;
      }
      const next = searchParams.get('next');
      const target = next && (next === '/admin' || next.startsWith('/admin/') || next.startsWith('/admin?'))
        ? next
        : '/admin';
      router.replace(target);
      router.refresh();
    } catch {
      setError('Сетевая ошибка. Попробуйте ещё раз.');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-bg-element rounded-2xl border border-white/10 p-6 sm:p-8 space-y-4"
      >
        <div className="text-center mb-2">
          <div className="text-xs uppercase tracking-[0.2em] text-accent mb-2">Админка</div>
          <h1 className="text-xl font-bold">Лаборатория блеска</h1>
        </div>

        <div>
          <label htmlFor="admin-user" className="block text-xs text-text-secondary mb-1.5">
            Логин
          </label>
          <input
            id="admin-user"
            type="text"
            value={user}
            onChange={(e) => setUser(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            className="w-full px-4 py-2.5 bg-bg-secondary rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-accent/50 text-sm"
          />
        </div>

        <div>
          <label htmlFor="admin-password" className="block text-xs text-text-secondary mb-1.5">
            Пароль
          </label>
          <input
            id="admin-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
            className="w-full px-4 py-2.5 bg-bg-secondary rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-accent/50 text-sm"
          />
        </div>

        {error && (
          <p role="alert" className="text-red-400 text-xs bg-red-400/10 rounded-lg p-2.5">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 bg-accent hover:bg-accent-hover text-bg-primary font-medium rounded-lg transition-colors disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-element"
        >
          {submitting ? 'Вход...' : 'Войти'}
        </button>
      </form>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-bg-primary" />}>
      <LoginForm />
    </Suspense>
  );
}
