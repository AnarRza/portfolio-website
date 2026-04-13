"use client";

import type { AdminRole } from "@prisma/client";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { RoleBadge } from "@/components/admin/team/RoleBadge";

const ROLES: readonly AdminRole[] = ["SUPER_ADMIN", "ADMIN", "EDITOR", "VIEWER"];

function parseAdminRole(value: string | undefined): AdminRole | null {
  if (!value) return null;
  return ROLES.includes(value as AdminRole) ? (value as AdminRole) : null;
}

export default function AdminUnauthorizedPage() {
  const locale = useLocale();
  const t = useTranslations("errors.unauthorized");
  const reduce = useReducedMotion();
  const [role, setRole] = useState<AdminRole | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch(`/api/admin/nav-context?locale=${locale}`, {
        credentials: "include",
      });
      if (!res.ok || cancelled) return;
      const j = (await res.json()) as { data?: { role?: string } };
      if (cancelled) return;
      setRole(parseAdminRole(j.data?.role));
    })();
    return () => {
      cancelled = true;
    };
  }, [locale]);

  return (
    <div className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[var(--color-primary)] px-4 py-16 dark:bg-[var(--color-bg)]">
      <div className="relative z-[1] flex max-w-lg flex-col items-center text-center">
        <motion.div
          initial={reduce ? false : { scale: 0.8, opacity: 0 }}
          animate={reduce ? undefined : { scale: 1, opacity: 1 }}
          transition={
            reduce
              ? undefined
              : { type: "spring", stiffness: 420, damping: 11, mass: 0.55 }
          }
          className="text-[var(--color-warning)]"
          aria-hidden
        >
          <svg viewBox="0 0 120 120" className="mx-auto h-24 w-24 sm:h-28 sm:w-28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="28" y="48" width="64" height="52" rx="8" stroke="currentColor" strokeWidth="4" />
            <path
              d="M40 48V40a20 20 0 0 1 40 0v8"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="60" cy="74" r="6" fill="currentColor" />
          </svg>
        </motion.div>

        <p
          className="mt-4 font-bold leading-none tracking-tight text-[clamp(3.5rem,12vw,6rem)] text-[var(--color-warning)]"
          aria-hidden
        >
          {t("code")}
        </p>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={reduce ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: reduce ? 0 : 0.12 }}
          className="mt-6"
        >
          <h1 className="font-[family-name:var(--font-heading)] text-2xl font-semibold text-white dark:text-[var(--color-text)] sm:text-3xl">
            {t("title")}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-white/75 dark:text-[var(--color-text-muted)]">
            {t("subtitle")}
          </p>
        </motion.div>

        {role ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={reduce ? undefined : { opacity: 1, y: 0 }}
            transition={{ delay: reduce ? 0 : 0.2 }}
            className="mt-8 flex flex-col items-center gap-2"
          >
            <span className="text-xs font-medium uppercase tracking-wider text-white/50 dark:text-[var(--color-text-muted)]">
              {t("yourRole")}
            </span>
            <RoleBadge role={role} />
          </motion.div>
        ) : null}

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={reduce ? undefined : { opacity: 1, y: 0 }}
          transition={{ delay: reduce ? 0 : 0.28 }}
          className="mt-10"
        >
          <Link
            href={`/${locale}/admin/dashboard`}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-[var(--color-accent)] px-6 py-3 text-sm font-semibold text-white shadow-lg transition-opacity hover:opacity-95"
          >
            {t("backDashboard")}
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
