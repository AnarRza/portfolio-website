"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type Entry = { label: string; href: string };

type Group = { icon: string; title: string; children: Entry[] };

function localeFromPath(pathname: string): string {
  const first = pathname.split("/").filter(Boolean)[0];
  return first === "en" || first === "ru" || first === "az" ? first : "az";
}

const GROUPS: Group[] = [
  {
    icon: "🏠",
    title: "Ana Səhifə (/)",
    children: [
      { label: "Hero", href: "/admin/hero" },
      { label: "Xidmətlər", href: "/admin/home#services" },
      { label: "Proses", href: "/admin/home#process" },
      { label: "Qiymətlər", href: "/admin/home#pricing" },
      { label: "Rəylər", href: "/admin/testimonials" },
      { label: "Əlaqə", href: "/admin/home#contact" },
    ],
  },
  {
    icon: "📝",
    title: "Blog (/blog)",
    children: [{ label: "Yazılar", href: "/admin/blog" }],
  },
  {
    icon: "💼",
    title: "İşlərim (/case-studies)",
    children: [{ label: "Keislər", href: "/admin/case-studies" }],
  },
  {
    icon: "👤",
    title: "Haqqımda (/about)",
    children: [{ label: "Bölmələr", href: "/admin/about" }],
  },
  {
    icon: "⚙️",
    title: "Ayarlar",
    children: [
      { label: "Navbar", href: "/admin/settings/navigation" },
      { label: "Footer", href: "/admin/settings/navigation#footer" },
      { label: "Brand", href: "/admin/settings" },
    ],
  },
];

function normalizePathForMatch(href: string): { path: string; hash: string } {
  const [p, h = ""] = href.split("#");
  return { path: p, hash: h ? `#${h}` : "" };
}

function isActive(
  pathname: string,
  locale: string,
  entryHref: string,
  urlHash: string,
): boolean {
  const { path, hash } = normalizePathForMatch(entryHref);
  const adminPath = path.startsWith("/") ? path : `/${path}`;
  const base = `/${locale}${adminPath}`;
  if (!pathname.startsWith(base)) return false;

  const isNavWorkspace = adminPath === "/admin/settings/navigation";

  if (hash) {
    return urlHash === hash;
  }

  if (isNavWorkspace && urlHash === "#footer") {
    return false;
  }

  return pathname === base || pathname.startsWith(`${base}/`);
}

export default function SiteMap() {
  const pathname = usePathname();
  const locale = useMemo(() => localeFromPath(pathname), [pathname]);
  const [open, setOpen] = useState(true);
  const [urlHash, setUrlHash] = useState("");

  useEffect(() => {
    const read = () => setUrlHash(window.location.hash || "");
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [pathname]);

  return (
    <div className="mt-auto border-t border-gray-200 p-2 dark:border-gray-700">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-xs font-bold text-gray-800 hover:bg-gray-100 dark:text-gray-100 dark:hover:bg-gray-700"
        aria-expanded={open}
      >
        <span>🗺 Sayt Xəritəsi</span>
        <span className="text-gray-400" aria-hidden>
          {open ? "▾" : "▸"}
        </span>
      </button>
      {open ? (
        <div className="mt-1 max-h-64 space-y-2 overflow-y-auto px-1 pb-2 text-[11px] leading-snug text-gray-700 dark:text-gray-300">
          {GROUPS.map((g) => (
            <div key={g.title}>
              <div className="px-1 font-semibold text-gray-500 dark:text-gray-400">
                {g.icon} {g.title}
              </div>
              <ul className="mt-0.5 space-y-0.5 border-l border-gray-200 pl-2 dark:border-gray-600">
                {g.children.map((c) => {
                  const { path, hash } = normalizePathForMatch(c.href);
                  const adminPath = path.startsWith("/") ? path : `/${path}`;
                  const fullHref = `/${locale}${adminPath}${hash}`;
                  const active = isActive(pathname, locale, c.href, urlHash);
                  return (
                    <li key={c.href}>
                      <Link
                        href={fullHref}
                        className={`block rounded px-1 py-0.5 transition-colors ${
                          active
                            ? "bg-primary/15 font-semibold text-primary"
                            : "hover:bg-gray-100 dark:hover:bg-gray-700"
                        }`}
                      >
                        ├─ {c.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
