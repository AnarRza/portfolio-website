"use client";

import Link from "next/link";
import { useLocale } from "next-intl";
import { useState } from "react";
import { FaEnvelope, FaPaperPlane } from "react-icons/fa";

export default function AdminForgotPasswordPage() {
  const locale = useLocale();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch("/api/admin/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          locale,
        }),
      });
      setSent(true);
    } catch {
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6 rounded-2xl bg-white p-10 shadow-2xl dark:bg-gray-800">
        <div>
          <h1 className="text-center text-2xl font-extrabold text-gray-900 dark:text-white">
            Şifrəni unutmusunuz?
          </h1>
          <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-300">
            Qeydiyyatda olan email ünvanınızı daxil edin.
          </p>
        </div>

        {sent ? (
          <div
            className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-center text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100"
            role="status"
          >
            Əgər bu email sistemdə mövcuddursa, sıfırlama linki göndərildi. Zəhmət olmasa
            poçt qutusunu yoxlayın.
          </div>
        ) : (
          <form className="space-y-4" onSubmit={(e) => void submit(e)}>
            <div>
              <label
                htmlFor="email"
                className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200"
              >
                Email
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <FaEnvelope className="h-4 w-4" aria-hidden />
                </span>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-3 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  placeholder="admin@example.com"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 py-3 text-sm font-semibold text-white transition-opacity hover:from-blue-700 hover:to-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FaPaperPlane className="h-4 w-4" aria-hidden />
              {loading ? "Göndərilir…" : "Göndər"}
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
