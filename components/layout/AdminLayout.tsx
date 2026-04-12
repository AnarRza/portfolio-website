"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { FaPhotoVideo } from "react-icons/fa";

const NAV_PATHS: { path: string; label: string; icon?: "media" }[] = [
  { path: "/admin/dashboard", label: "Dashboard" },
  { path: "/admin/hero", label: "Hero" },
  { path: "/admin/about", label: "Haqqımda" },
  { path: "/admin/skills", label: "Bacarıqlar" },
  { path: "/admin/projects", label: "Layihələr" },
  { path: "/admin/selected-works", label: "Seçilmiş İşlər" },
  { path: "/admin/testimonials", label: "Rəylər" },
  { path: "/admin/case-studies", label: "Case Studies" },
  { path: "/admin/faq", label: "FAQ" },
  { path: "/admin/media", label: "Media", icon: "media" },
  { path: "/admin/blog", label: "Blog" },
  { path: "/admin/blog-settings", label: "Blog səhifəsi" },
  { path: "/admin/leads", label: "Leads" },
  { path: "/admin/newsletter", label: "Newsletter" },
  { path: "/admin/contact-config", label: "Əlaqə Ayarları" },
  { path: "/admin/settings/navigation", label: "Naviqasiya" },
  { path: "/admin/seo", label: "SEO" },
  { path: "/admin/marketing", label: "Marketing" },
  { path: "/admin/settings/gdpr", label: "GDPR" },
  { path: "/admin/settings", label: "Ayarlar" },
];

function localeFromPath(pathname: string): string {
  const first = pathname.split("/").filter(Boolean)[0];
  return first === "en" || first === "ru" || first === "az" ? first : "az";
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const locale = useMemo(() => localeFromPath(pathname), [pathname]);
  const [pendingTestimonials, setPendingTestimonials] = useState<number | null>(
    null,
  );
  const [draftCaseStudies, setDraftCaseStudies] = useState<number | null>(null);
  const [pendingNewsletter, setPendingNewsletter] = useState<number | null>(null);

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

  const items = useMemo(
    () =>
      NAV_PATHS.map((n) => ({
        href: `/${locale}${n.path}`,
        label: n.label,
      })),
    [locale],
  );

  const dashboardHref = `/${locale}/admin/dashboard`;

  return (
    <div className="flex min-h-screen bg-gray-100 dark:bg-gray-900">
      <aside className="w-64 shrink-0 bg-white dark:bg-gray-800 shadow-sm">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <Link
            href={dashboardHref}
            className="text-lg font-bold text-primary"
          >
            Admin Panel
          </Link>
        </div>
        <nav className="p-2">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm mb-1 transition-colors ${
                pathname === item.href || pathname.startsWith(`${item.href}/`)
                  ? "bg-primary text-white"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              <span className="flex items-center gap-2">
                {NAV_PATHS.find((n) => `/${locale}${n.path}` === item.href)?.icon ===
                "media" ? (
                  <FaPhotoVideo className="h-4 w-4 shrink-0 opacity-90" aria-hidden />
                ) : null}
                {item.label}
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
      </aside>
      <main className="flex-1 overflow-auto p-6">{children}</main>
    </div>
  );
}
