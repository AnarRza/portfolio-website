"use client";

import type { AdminRole } from "@prisma/client";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { FaBars, FaLock, FaPhotoVideo, FaSearch } from "react-icons/fa";

import AdminPageChrome from "@/components/admin/shared/AdminPageChrome";
import { AdminChromeProvider } from "@/components/admin/shared/AdminChromeContext";
import AdminSearch from "@/components/admin/shared/AdminSearch";
import AdminUserMenu from "@/components/admin/shared/AdminUserMenu";
import { KeyboardShortcutsModal } from "@/components/admin/shared/KeyboardShortcuts";
import SiteMap from "@/components/admin/shared/SiteMap";
import { cn } from "@/lib/cn";
import {
  ADMIN_NAV_GROUP_LABELS,
  ADMIN_NAV_GROUP_ORDER,
  type AdminNavGroupId,
  type AdminNavItemDto,
} from "@/lib/auth/admin-nav";
import { useAdminGoHotkeys } from "@/hooks/useAdminGoHotkeys";

const LS_PREFIX = "admin-nav-open:";

const ROLES: readonly AdminRole[] = [
  "SUPER_ADMIN",
  "ADMIN",
  "EDITOR",
  "VIEWER",
];

function parseAdminRole(value: string | undefined): AdminRole {
  if (!value) return "VIEWER";
  return ROLES.includes(value as AdminRole) ? (value as AdminRole) : "VIEWER";
}

function localeFromPath(pathname: string): string {
  const first = pathname.split("/").filter(Boolean)[0];
  return first === "en" || first === "ru" || first === "az" ? first : "az";
}

function readOpenGroups(): Record<AdminNavGroupId, boolean> {
  const base: Record<AdminNavGroupId, boolean> = {
    content: true,
    customers: true,
    design: true,
    settings: true,
    analytics: true,
  };
  if (typeof window === "undefined") return base;
  for (const g of ADMIN_NAV_GROUP_ORDER) {
    const v = window.localStorage.getItem(`${LS_PREFIX}${g}`);
    if (v === "0") base[g] = false;
    if (v === "1") base[g] = true;
  }
  return base;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const locale = useMemo(() => localeFromPath(pathname), [pathname]);
  const reduceMotion = useReducedMotion();

  const [navItems, setNavItems] = useState<AdminNavItemDto[]>([]);
  const [navUser, setNavUser] = useState<{
    username: string;
    role: AdminRole;
  } | null>(null);
  const [openGroups, setOpenGroups] = useState<Record<AdminNavGroupId, boolean>>(
    () => ({
      content: true,
      customers: true,
      design: true,
      settings: true,
      analytics: true,
    }),
  );
  const [hydratedNavPrefs, setHydratedNavPrefs] = useState(false);

  const [pendingTestimonials, setPendingTestimonials] = useState<number | null>(
    null,
  );
  const [draftCaseStudies, setDraftCaseStudies] = useState<number | null>(null);
  const [pendingNewsletter, setPendingNewsletter] = useState<number | null>(null);

  const [searchOpen, setSearchOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [touchStart, setTouchStart] = useState<number | null>(null);

  useAdminGoHotkeys({ locale, enabled: true });

  useEffect(() => {
    setOpenGroups(readOpenGroups());
    setHydratedNavPrefs(true);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch(`/api/admin/nav-context?locale=${locale}`, {
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 401) {
          window.location.href = `/${locale}/admin/login`;
        }
        return;
      }
      const j = (await res.json()) as {
        data?: {
          items?: AdminNavItemDto[];
          username?: string;
          role?: string;
        };
      };
      if (cancelled) return;
      if (j.data?.items) setNavItems(j.data.items);
      if (j.data?.username && j.data.role) {
        setNavUser({
          username: j.data.username,
          role: parseAdminRole(j.data.role),
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [locale, pathname]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch("/api/admin/testimonials/stats", {
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 401) {
          window.location.href = `/${locale}/admin/login`;
        }
        return;
      }
      const j = (await res.json()) as { pending?: number };
      if (!cancelled && typeof j.pending === "number") {
        setPendingTestimonials(j.pending);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch("/api/admin/case-studies/stats", {
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 401) {
          window.location.href = `/${locale}/admin/login`;
        }
        return;
      }
      const j = (await res.json()) as { draft?: number };
      if (!cancelled && typeof j.draft === "number") {
        setDraftCaseStudies(j.draft);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch("/api/admin/newsletter/subscribers/stats", {
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 401) {
          window.location.href = `/${locale}/admin/login`;
        }
        return;
      }
      const j = (await res.json()) as { pending?: number };
      if (!cancelled && typeof j.pending === "number") {
        setPendingNewsletter(j.pending);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  const toggleGroup = useCallback((g: AdminNavGroupId) => {
    setOpenGroups((prev) => {
      const next = !prev[g];
      try {
        window.localStorage.setItem(`${LS_PREFIX}${g}`, next ? "1" : "0");
      } catch {
        /* ignore quota */
      }
      return { ...prev, [g]: next };
    });
  }, []);

  const itemsByGroup = useMemo(() => {
    const m = new Map<AdminNavGroupId, AdminNavItemDto[]>();
    for (const g of ADMIN_NAV_GROUP_ORDER) m.set(g, []);
    for (const item of navItems) {
      const list = m.get(item.group);
      if (list) list.push(item);
    }
    return m;
  }, [navItems]);

  const adminRootHref = `/${locale}/admin`;

  const sidebarContent = (
    <>
      <div className="border-b border-gray-200 p-4 dark:border-gray-700">
        <Link
          href={adminRootHref}
          className="text-lg font-bold text-primary"
          onClick={() => setSidebarOpen(false)}
        >
          Admin Panel
        </Link>
      </div>
      <div className="p-2">
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="mb-2 flex w-full items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-left text-xs text-gray-600 transition-colors hover:border-primary hover:text-primary dark:border-gray-600 dark:bg-gray-900/50 dark:text-gray-300 dark:hover:border-primary"
          aria-haspopup="dialog"
          aria-expanded={searchOpen}
        >
          <FaSearch className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden />
          <span className="flex-1 truncate">🔍 Axtar…</span>
          <kbd className="hidden shrink-0 rounded border border-gray-300 bg-white px-1.5 py-0.5 font-mono text-[10px] text-gray-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400 sm:inline">
            {typeof navigator !== "undefined" &&
            navigator.platform.toLowerCase().includes("mac")
              ? "⌘K"
              : "Ctrl+K"}
          </kbd>
        </button>

        <nav aria-label="Admin naviqasiya">
          {ADMIN_NAV_GROUP_ORDER.map((groupId) => {
            const items = itemsByGroup.get(groupId) ?? [];
            if (items.length === 0) return null;
            const open = hydratedNavPrefs ? openGroups[groupId] : true;
            return (
              <div key={groupId} className="mb-2">
                <button
                  type="button"
                  onClick={() => toggleGroup(groupId)}
                  className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-[10px] font-bold uppercase tracking-wide text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/80"
                  aria-expanded={open}
                >
                  <span>{ADMIN_NAV_GROUP_LABELS[groupId]}</span>
                  <span className="text-gray-300" aria-hidden>
                    {open ? "▾" : "▸"}
                  </span>
                </button>
                {open ? (
                  <div className="mt-0.5 space-y-0.5">
                    {items.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        title={
                          item.readonly
                            ? "Bu bölmədə yalnız oxu icazəniz var"
                            : undefined
                        }
                        onClick={() => setSidebarOpen(false)}
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                          pathname === item.href ||
                            pathname.startsWith(`${item.href}/`)
                            ? "bg-primary text-white"
                            : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700",
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          {item.icon === "media" ? (
                            <FaPhotoVideo
                              className="h-4 w-4 shrink-0 opacity-90"
                              aria-hidden
                            />
                          ) : null}
                          <span className="truncate">{item.label}</span>
                          {item.readonly ? (
                            <FaLock
                              className="h-3 w-3 shrink-0 opacity-70"
                              aria-label="Read only"
                            />
                          ) : null}
                        </span>
                        {item.href.endsWith("/admin/testimonials") &&
                        pendingTestimonials !== null &&
                        pendingTestimonials > 0 ? (
                          <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold leading-none text-white">
                            {pendingTestimonials > 99
                              ? "99+"
                              : pendingTestimonials}
                          </span>
                        ) : null}
                        {item.href.endsWith("/admin/case-studies") &&
                        draftCaseStudies !== null &&
                        draftCaseStudies > 0 ? (
                          <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold leading-none text-white">
                            {draftCaseStudies > 99 ? "99+" : draftCaseStudies}
                          </span>
                        ) : null}
                        {item.href.endsWith("/admin/newsletter") &&
                        pendingNewsletter !== null &&
                        pendingNewsletter > 0 ? (
                          <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold leading-none text-white">
                            {pendingNewsletter > 99
                              ? "99+"
                              : pendingNewsletter}
                          </span>
                        ) : null}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setShortcutsOpen(true)}
          className="mt-2 w-full rounded-lg px-3 py-2 text-left text-xs text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
        >
          ⌨️ Qısayollar
        </button>
      </div>
      <SiteMap />
    </>
  );

  return (
    <AdminChromeProvider>
      <AdminSearch
        locale={locale}
        navItems={navItems}
        open={searchOpen}
        onOpenChange={setSearchOpen}
      />
      <KeyboardShortcutsModal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />

      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col bg-gray-100 dark:bg-gray-900",
          "lg:h-screen lg:max-h-screen lg:flex-row lg:overflow-hidden",
        )}
      >
        <AnimatePresence>
          {sidebarOpen ? (
            <motion.button
              key="admin-sidebar-overlay"
              type="button"
              aria-label="Menyunu bağla"
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
              onClick={() => setSidebarOpen(false)}
            />
          ) : null}
        </AnimatePresence>

        <aside
          id="admin-sidebar"
          className={cn(
            "fixed inset-y-0 left-0 z-50 flex w-64 max-w-[85vw] flex-col overflow-y-auto border-r border-gray-200 bg-white shadow-xl transition-transform duration-200 ease-out motion-reduce:transition-none dark:border-gray-700 dark:bg-gray-800",
            "lg:static lg:z-0 lg:max-w-none lg:shrink-0 lg:translate-x-0 lg:shadow-sm",
            sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          )}
          onTouchStart={(e) => {
            setTouchStart(e.touches[0]?.clientX ?? null);
          }}
          onTouchEnd={(e) => {
            if (touchStart === null) return;
            const end = e.changedTouches[0]?.clientX ?? touchStart;
            if (touchStart - end > 56) setSidebarOpen(false);
            setTouchStart(null);
          }}
        >
          {sidebarContent}
        </aside>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:h-full">
          <header className="flex h-14 shrink-0 items-center gap-2 border-b border-gray-200 bg-white px-3 dark:border-gray-700 dark:bg-gray-900 lg:px-4">
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 lg:hidden dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-800"
              aria-controls="admin-sidebar"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen((s) => !s)}
            >
              <FaBars className="h-5 w-5" aria-hidden />
              <span className="sr-only">Menyu</span>
            </button>
            <Link
              href={adminRootHref}
              className="truncate text-base font-bold text-primary lg:hidden"
            >
              Admin
            </Link>
            <div className="min-w-0 flex-1 lg:flex lg:items-center lg:justify-end" />
            <button
              type="button"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:border-primary hover:text-primary lg:hidden dark:border-gray-600 dark:text-gray-300"
              aria-label="Axtarış"
              onClick={() => setSearchOpen(true)}
            >
              <FaSearch className="h-4 w-4" />
            </button>
            {navUser ? (
              <AdminUserMenu
                locale={locale}
                username={navUser.username}
                role={navUser.role}
              />
            ) : null}
          </header>

          <main className="relative min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:h-full">
            <AdminPageChrome />
            {children}
          </main>
        </div>
      </div>
    </AdminChromeProvider>
  );
}
