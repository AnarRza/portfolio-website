"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import { useMemo, useState } from "react";
import { FaEye, FaEyeSlash, FaLock } from "react-icons/fa";

function passwordScore(pw: string): number {
  let s = 0;
  if (pw.length >= 8) s += 1;
  if (/[A-Z]/.test(pw)) s += 1;
  if (/[0-9]/.test(pw)) s += 1;
  if (pw.length >= 12) s += 1;
  return Math.min(4, s);
}

export default function ResetPasswordClient() {
  const router = useRouter();
  const locale = useLocale();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showCf, setShowCf] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const score = useMemo(() => passwordScore(password), [password]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!token.trim()) {
      setError("Linkdə token yoxdur. Emaildəki linki yenidən açın.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: token.trim(),
          newPassword: password,
          confirmPassword: confirm,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        details?: { fieldErrors?: Record<string, string[]> };
      };
      if (!res.ok) {
        const msg =
          typeof data.error === "string"
            ? data.error
            : "Sıfırlama alınmadı. Tokenı yoxlayın.";
        setError(msg);
        return;
      }
      setDone(true);
      setTimeout(() => {
        router.push(`/${locale}/admin/login`);
      }, 2000);
    } catch {
      setError("Şəbəkə xətası — bir az sonra yenidən cəhd edin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6 rounded-2xl bg-white p-10 shadow-2xl dark:bg-gray-800">
        <div>
          <h1 className="text-center text-2xl font-extrabold text-gray-900 dark:text-white">
            Yeni şifrə
          </h1>
          <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-300">
            Ən azı 8 simvol, bir böyük hərf və bir rəqəm.
          </p>
        </div>

        {done ? (
          <div
            className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-center text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100"
            role="status"
          >
            Şifrə yeniləndi. Giriş səhifəsinə yönləndirilirsiniz…
          </div>
        ) : (
          <form className="space-y-4" onSubmit={(e) => void submit(e)}>
            <div>
              <label
                htmlFor="password"
                className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200"
              >
                Yeni şifrə
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <FaLock className="h-4 w-4" aria-hidden />
                </span>
                <input
                  id="password"
                  name="password"
                  type={showPw ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-12 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  aria-label={showPw ? "Gizlət" : "Göstər"}
                >
                  {showPw ? (
                    <FaEyeSlash className="h-5 w-5" />
                  ) : (
                    <FaEye className="h-5 w-5" />
                  )}
                </button>
              </div>
              <div
                className="mt-2 flex gap-1"
                aria-hidden
                title="Şifrə gücü"
              >
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className={`h-1.5 flex-1 rounded-full ${
                      i < score ? "bg-emerald-500" : "bg-gray-200 dark:bg-gray-600"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="confirm"
                className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200"
              >
                Şifrəni təkrarlayın
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <FaLock className="h-4 w-4" aria-hidden />
                </span>
                <input
                  id="confirm"
                  name="confirm"
                  type={showCf ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="block w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-12 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowCf((v) => !v)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  aria-label={showCf ? "Gizlət" : "Göstər"}
                >
                  {showCf ? (
                    <FaEyeSlash className="h-5 w-5" />
                  ) : (
                    <FaEye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {error ? (
              <div className="rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-900/20 dark:text-red-200">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 py-3 text-sm font-semibold text-white transition-opacity hover:from-blue-700 hover:to-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Yenilənir…" : "Şifrəni yenilə"}
            </button>
          </form>
        )}

        <p className="text-center text-sm">
          <Link
            href={`/${locale}/admin/login`}
            className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400"
          >
            ← Girişə qayıt
          </Link>
        </p>
      </div>
    </div>
  );
}
