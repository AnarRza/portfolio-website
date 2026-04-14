"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { AdminRole } from "@prisma/client";

import { cn } from "@/lib/cn";

type Props = {
  locale: string;
  username: string;
  role: AdminRole;
};

const ROLE_LABELS: Record<AdminRole, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  EDITOR: "Editor",
  VIEWER: "Viewer",
};

function initialsFromUsername(name: string): string {
  const p = name.trim().split(/\s+/).filter(Boolean);
  if (p.length === 0) return "?";
  if (p.length === 1) return p[0].slice(0, 2).toUpperCase();
  return `${p[0][0] ?? ""}${p[1][0] ?? ""}`.toUpperCase() || "?";
}

export default function AdminUserMenu({ locale, username, role }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const logout = useCallback(async () => {
    await fetch("/api/admin/logout", { method: "POST", credentials: "include" });
    router.push(`/${locale}/admin/login`);
    router.refresh();
  }, [locale, router]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-primary/10 text-xs font-bold text-primary shadow-sm transition-colors hover:bg-primary/20 dark:border-gray-600 dark:bg-primary/20"
        aria-expanded={open}
        aria-haspopup="menu"
        title={username}
      >
        {initialsFromUsername(username)}
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-[120] mt-2 w-56 rounded-xl border border-gray-200 bg-white py-2 text-sm shadow-xl dark:border-gray-700 dark:bg-gray-900"
        >
          <div className="border-b border-gray-100 px-3 pb-2 dark:border-gray-800">
            <p className="truncate font-semibold text-gray-900 dark:text-white">
              {username}
            </p>
            <span
              className={cn(
                "mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                role === "SUPER_ADMIN" && "bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-100",
                role === "ADMIN" && "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-100",
                role === "EDITOR" && "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-100",
                role === "VIEWER" && "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200",
              )}
            >
              {ROLE_LABELS[role]}
            </span>
          </div>
          <Link
            role="menuitem"
            href={`/${locale}/admin/settings/profile`}
            className="block px-3 py-2 text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-800"
            onClick={() => setOpen(false)}
          >
            👤 Profil
          </Link>
          <Link
            role="menuitem"
            href={`/${locale}/admin/settings/profile#password`}
            className="block px-3 py-2 text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-800"
            onClick={() => setOpen(false)}
          >
            🔒 Şifrə dəyiş
          </Link>
          <button
            type="button"
            role="menuitem"
            className="w-full px-3 py-2 text-left text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
            onClick={() => {
              setOpen(false);
              void logout();
            }}
          >
            🚪 Çıxış
          </button>
        </div>
      ) : null}
    </div>
  );
}
