"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { FaLock, FaPhotoVideo } from "react-icons/fa";

import AdminPageChrome from "@/components/admin/shared/AdminPageChrome";
import { AdminChromeProvider } from "@/components/admin/shared/AdminChromeContext";
import SiteMap from "@/components/admin/shared/SiteMap";
import type { AdminNavItemDto } from "@/lib/auth/admin-nav";

function localeFromPath(pathname: string): string {
  const first = pathname.split("/").filter(Boolean)[0];
  return first === "en" || first === "ru" || first === "az" ? first : "az";
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const locale = useMemo(() => localeFromPath(pathname), [pathname]);
  const [navItems, setNavItems] = useState<AdminNavItemDto[]>([]);
  const [pendingTestimonials, setPendingTestimonials] = useState<number | null>(
    null,
  );
  const [draftCaseStudies, setDraftCaseStudies] = useState<number | null>(null);
  const [pendingNewsletter, setPendingNewsletter] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch(`/api/admin/nav-context?locale=${locale}`, {
        credentials: "include",
      });
      if (!res.ok) return;
      const j = (await res.json()) as { data?: { items?: AdminNavItemDto[] } };
      if (!cancelled && j.data?.items) setNavItems(j.data.items);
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
      if (!res.ok) return;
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
      if (!res.ok) return;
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
      if (!res.ok) return;
      const j = (await res.json()) as { pending?: number };
      if (!cancelled && typeof j.pending === "number") {
        setPendingNewsletter(j.pending);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  const adminRootHref = `/${locale}/admin`;

  return (
    <AdminChromeProvider>
    <div className="flex h-screen overflow-hidden bg-gray-100 dark:bg-gray-900">
      <aside className="flex h-screen w-64 shrink-0 flex-col overflow-y-auto bg-white shadow-sm dark:bg-gray-800">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <Link
            href={adminRootHref}
            className="text-lg font-bold text-primary"
          >
            Admin Panel
          </Link>
        </div>
        <nav className="p-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              title={
                item.readonly ? "Bu bölmədə yalnız oxu icazəniz var" : undefined
              }
              className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm mb-1 transition-colors ${
                pathname === item.href || pathname.startsWith(`${item.href}/`)
                  ? "bg-primary text-white"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              <span className="flex items-center gap-2">
                {item.icon === "media" ? (
                  <FaPhotoVideo className="h-4 w-4 shrink-0 opacity-90" aria-hidden />
                ) : null}
                {item.label}
                {item.readonly ? (
                  <FaLock className="h-3 w-3 shrink-0 opacity-70" aria-label="Read only" />
                ) : null}
              </span>
              {item.href.endsWith("/admin/testimonials") &&
              pendingTestimonials !== null &&
              pendingTestimonials > 0 ? (
                <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold leading-none text-white">
                  {pendingTestimonials > 99 ? "99+" : pendingTestimonials}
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
                  {pendingNewsletter > 99 ? "99+" : pendingNewsletter}
                </span>
              ) : null}
            </Link>
          ))}
          <Link
            href={`/${locale}/admin/login`}
            className="block px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors mt-4"
          >
            Çıxış
          </Link>
        </nav>
        <SiteMap />
      </aside>
      <main className="relative flex-1 h-screen overflow-y-auto p-6">
        <AdminPageChrome />
        {children}
      </main>
    </div>
    </AdminChromeProvider>
  );
}
