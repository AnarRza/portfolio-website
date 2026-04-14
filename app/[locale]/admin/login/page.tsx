'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { FaEye, FaEyeSlash, FaLock, FaSignInAlt, FaUser } from 'react-icons/fa';

type LoginJson = {
  success?: boolean;
  needsTwoFactor?: boolean;
  error?: string;
  retryAfterSec?: number;
};

export default function AdminLoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const locale = useLocale();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, password }),
      });

      let data: LoginJson = {};
      try {
        data = (await res.json()) as LoginJson;
      } catch {
        setError(
          res.ok
            ? 'Serverdən gözlənilməz cavab.'
            : `Server xətası (${res.status}). JSON cavab yoxdur — API log-larına baxın.`,
        );
        return;
      }

      if (res.ok && data.success) {
        if (data.needsTwoFactor) {
          router.push(`/${locale}/admin/login/2fa`);
          return;
        }
        router.push(`/${locale}/admin/dashboard`);
        return;
      }

      if (res.status === 429 && typeof data.retryAfterSec === 'number') {
        setError(
          `Çox sayda cəhd. ${data.retryAfterSec} saniyə sonra yenidən yoxlayın.`,
        );
        return;
      }

      if (typeof data.error === 'string' && data.error.length > 0) {
        if (res.status === 401) {
          setError('İstifadəçi adı və ya şifrə yanlışdır');
          return;
        }
        setError(data.error);
        return;
      }

      setError('İstifadəçi adı və ya şifrə yanlışdır');
    } catch {
      setError('Şəbəkə xətası — bağlantını yoxlayın və ya bir az sonra yenidən cəhd edin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-gray-800 p-10 rounded-2xl shadow-2xl">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">
            Admin Panel
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-100">
            Daxil olun
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm space-y-4">
            <div>
              <label htmlFor="username" className="sr-only">
                İstifadəçi adı
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaUser className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                </div>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="appearance-none rounded-lg relative block w-full pl-10 px-3 py-3 border border-gray-300 dark:border-gray-600 placeholder-gray-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="İstifadəçi adı"
                />
              </div>
            </div>
            <div>
              <label htmlFor="password" className="sr-only">
                Şifrə
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaLock className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none rounded-lg relative block w-full pl-10 pr-12 py-3 border border-gray-300 dark:border-gray-600 placeholder-gray-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Şifrə"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 transition-colors hover:text-gray-600 dark:hover:text-gray-300"
                  aria-label={showPassword ? 'Şifrəni gizlət' : 'Şifrəni göstər'}
                >
                  {showPassword ? (
                    <FaEyeSlash className="h-5 w-5" aria-hidden />
                  ) : (
                    <FaEye className="h-5 w-5" aria-hidden />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="text-right">
            <Link
              href={`/${locale}/admin/forgot-password`}
              className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400"
            >
              Şifrəni unutmusunuz?
            </Link>
          </div>

          {error && (
            <div className="rounded-md bg-red-50 dark:bg-red-900/20 p-4">
              <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              <span className="absolute left-0 inset-y-0 flex items-center pl-3">
                <FaSignInAlt className="h-5 w-5" />
              </span>
              {loading ? 'Daxil olunur...' : 'Daxil ol'}
            </button>
          </div>

          <div className="text-center">
            <p className="text-xs text-gray-600 dark:text-gray-100">
              Giriş verilənlər bazasındakı admin hesabı ilə yoxlanılır (bcrypt). İlk
              hesab üçün: <code className="rounded bg-gray-100 px-1 dark:bg-gray-600">npm run bootstrap:admin</code>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

