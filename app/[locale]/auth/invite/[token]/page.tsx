/**
 * @file page.tsx — /[locale]/auth/invite/[token]
 * @description Accept staff invite: display name + password + strength meter.
 */

"use client";

import type { AdminRole } from "@prisma/client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { useToast } from "@/components/ToastProvider";

import { RoleBadge } from "@/components/admin/team/RoleBadge";

export default function AcceptInvitePage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const locale = useLocale();
  const { toast } = useToast();
  const token = params.token;

  const [loading, setLoading] = useState(true);
  const [valid, setValid] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole | null>(null);
  const [inviterName, setInviterName] = useState<string | null>(null);
  const [dead, setDead] = useState<"used" | "expired" | "invalid" | null>(null);

  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const strength = useMemo(() => {
    let s = 0;
    if (password.length >= 8) s++;
    if (/[A-Z]/.test(password)) s++;
    if (/[0-9]/.test(password)) s++;
    if (/[^A-Za-z0-9]/.test(password)) s++;
    return s;
  }, [password]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch(`/api/auth/invite/${token}`);
      if (cancelled) return;
      if (res.status === 404) {
        setDead("invalid");
        setLoading(false);
        return;
      }
      const j = (await res.json()) as {
        valid?: boolean;
        used?: boolean;
        expired?: boolean;
        email?: string;
        role?: AdminRole;
        inviterName?: string;
      };
      if (j.used) setDead("used");
      else if (j.expired) setDead("expired");
      else if (j.valid && j.email && j.role) {
        setValid(true);
        setEmail(j.email);
        setRole(j.role);
        setInviterName(j.inviterName ?? null);
      } else {
        setDead("invalid");
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function submit() {
    if (password !== confirm) {
      toast("Şifrələr uyğun gəlmir", "error");
      return;
    }
    const res = await fetch(`/api/auth/invite/${token}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ displayName, password, confirmPassword: confirm }),
    });
    const j = (await res.json()) as { error?: string; redirect?: string };
    if (!res.ok) {
      toast(j.error ?? "Hesab yaradılmadı", "error");
      return;
    }
    toast("Xoş gəldiniz", "success");
    router.push(j.redirect ?? `/${locale}/admin/dashboard`);
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-900">
        <p className="text-gray-600 dark:text-gray-400">Yüklənir…</p>
      </div>
    );
  }

  if (dead) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gray-100 px-4 dark:bg-gray-900">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow dark:bg-gray-800">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            Bu dəvət artıq etibarsızdır
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Admin ilə əlaqə saxlayın və ya yeni dəvət istəyin.
          </p>
          <Link
            href={`/${locale}`}
            className="mt-6 inline-block text-indigo-600 dark:text-indigo-400"
          >
            Ana səhifə
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-600 to-purple-700 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl dark:bg-gray-800">
        <h1 className="text-center text-xl font-bold text-gray-900 dark:text-white">
          {inviterName ? `Sizi ${inviterName} dəvət edir` : "Dəvət"}
        </h1>
        <div className="mt-4 flex justify-center">
          {role ? <RoleBadge role={role} /> : null}
        </div>
        <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
          {email}
        </p>
        <label className="mt-6 block text-sm font-medium text-gray-700 dark:text-gray-300">
          Ad
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-900"
          />
        </label>
        <label className="mt-3 block text-sm font-medium text-gray-700 dark:text-gray-300">
          Şifrə
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-900"
          />
        </label>
        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
          <div
            className="h-full bg-emerald-500 transition-all"
            style={{ width: `${(strength / 4) * 100}%` }}
          />
        </div>
        <label className="mt-3 block text-sm font-medium text-gray-700 dark:text-gray-300">
          Şifrə təkrar
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-900"
          />
        </label>
        <button
          type="button"
          disabled={!valid || !displayName.trim()}
          onClick={() => void submit()}
          className="mt-6 w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          Hesab yarat
        </button>
      </div>
    </div>
  );
}
