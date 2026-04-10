"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import { usePathname } from "next/navigation";
import { locales } from "@/i18n";
import { cn } from "@/lib/cn";

const FALLBACK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

function localizedText(label: unknown, locale: string): string {
  if (label && typeof label === "object" && !Array.isArray(label)) {
    const o = label as Record<string, string>;
    return o[locale] ?? o.az ?? o.en ?? o.ru ?? "";
  }
  if (typeof label === "string") return label;
  return "";
}

function resolveNavHref(href: string, localePrefix: string): string {
  if (/^https?:\/\//i.test(href)) return href;
  if (href.startsWith("#")) return `${localePrefix}${href}`;
  const path = href.startsWith("/") ? href : `/${href}`;
  return `${localePrefix}${path}`;
}

function isMarketingHome(pathname: string): boolean {
  const parts = pathname.split("/").filter(Boolean);
  return (
    parts.length === 1 &&
    (locales as readonly string[]).includes(parts[0] ?? "")
  );
}

export default function Header({
  navbarDocument,
}: {
  navbarDocument?: Record<string, unknown> | null;
}) {
  const locale = useLocale();
  const pathname = usePathname();
  const prefix = `/${locale}`;

  const homeMarketing = isMarketingHome(pathname ?? "");
  const [solid, setSolid] = useState(!homeMarketing);

  useEffect(() => {
    if (!homeMarketing) {
      setSolid(true);
      return;
    }
    const onScroll = () => setSolid(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [homeMarketing]);

  const transparent = homeMarketing && !solid;

  const brand = navbarDocument?.brand;
  const siteTitle = localizedText(brand, locale) || "Portfolio";

  const rawItems = navbarDocument?.menuItems;
  const navLinks: { href: string; label: string; key: string }[] =
    Array.isArray(rawItems) && rawItems.length > 0
      ? [...rawItems]
          .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
          .filter((m) => m.enabled !== false && typeof m.href === "string")
          .sort(
            (a, b) =>
              (typeof a.order === "number" ? a.order : 0) -
              (typeof b.order === "number" ? b.order : 0),
          )
          .map((m, idx) => {
            const href = m.href as string;
            return {
              key: typeof m.id === "string" ? m.id : `nav-${idx}`,
              href: resolveNavHref(href, prefix),
              label: localizedText(m.label, locale) || href,
            };
          })
      : FALLBACK_LINKS.map((l) => ({
          key: l.href,
          href: `${prefix}${l.href}`,
          label: l.label,
        }));

  const cta = navbarDocument?.cta;
  const ctaObj =
    cta && typeof cta === "object" && !Array.isArray(cta)
      ? (cta as Record<string, unknown>)
      : null;
  const ctaEnabled = ctaObj?.enabled !== false;
  const ctaHref =
    typeof ctaObj?.href === "string"
      ? resolveNavHref(ctaObj.href, prefix)
      : `${prefix}/contact`;
  const ctaText = localizedText(ctaObj?.text, locale);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-300 ease-out",
        transparent
          ? "border-transparent bg-transparent shadow-none"
          : "border-gray-200/90 bg-white/95 shadow-sm backdrop-blur-md dark:border-gray-700 dark:bg-gray-900/95",
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link
          href={prefix}
          className={cn(
            "text-lg font-semibold transition-colors duration-300",
            transparent ? "text-white" : "text-primary",
          )}
        >
          {siteTitle}
        </Link>
        <nav className="flex flex-wrap items-center gap-4 text-sm font-medium">
          {navLinks.map((l) => (
            <Link
              key={l.key}
              href={l.href}
              className={cn(
                "transition-colors duration-300",
                transparent
                  ? "text-white/85 hover:text-white"
                  : "text-gray-700 hover:text-primary dark:text-gray-200 dark:hover:text-white",
              )}
            >
              {l.label}
            </Link>
          ))}
          {ctaEnabled && ctaText ? (
            <Link
              href={ctaHref}
              className={cn(
                "rounded-lg px-3 py-1.5 font-semibold transition-[background-color,color,opacity] duration-300",
                transparent
                  ? "bg-white text-slate-900 hover:bg-white/90"
                  : "bg-primary text-white hover:opacity-90",
              )}
            >
              {ctaText}
            </Link>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
