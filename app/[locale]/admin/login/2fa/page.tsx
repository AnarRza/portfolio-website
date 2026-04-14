"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { FaKey, FaShieldAlt } from "react-icons/fa";

export default function AdminLogin2FaPage() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const locale = useLocale();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login/2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ code: code.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Xəta");
        return;
      }
      router.push(`/${locale}/admin/dashboard`);
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST", credentials: "include" });
    router.push(`/${locale}/admin/login`);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 px-4">
      <div className="w-full max-w-md rounded-xl bg-white dark:bg-gray-800 shadow-lg p-8">
        <div className="flex items-center gap-2 text-primary mb-2">
          <FaShieldAlt className="h-6 w-6" aria-hidden />
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white">2FA təsdiqi</h1>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
          Autentifikator tətbiqinizdən 6 rəqəmli kodu daxil edin və ya backup kodundan istifadə edin.
        </p>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
              Kod
            </label>
            <input
              autoFocus
              inputMode="numeric"
              autoComplete="one-time-code"
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 text-gray-900 dark:text-white"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
            />
          </div>
          {error ? (
            <p className="text-sm text-red-600 dark:text-red-400" role="alert">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={loading || code.trim().length < 6}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-white font-medium disabled:opacity-50"
          >
            <FaKey className="h-4 w-4" aria-hidden />
            {loading ? "…" : "Təsdiqlə"}
          </button>
        </form>
        <button
          type="button"
          onClick={() => void logout()}
          className="mt-6 w-full text-sm text-gray-600 dark:text-gray-400 hover:underline"
        >
          Geri qayıt (çıxış)
        </button>
      </div>
    </div>
  );
}
