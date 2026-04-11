"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import { usePathname } from "next/navigation";
import { locales } from "@/i18n";
import { cn } from "@/lib/cn";
import ThemeToggle from "@/components/ui/ThemeToggle";

const FALLBACK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

const HEADER_EASE = "cubic-bezier(0.4, 0, 0.2, 1)";
const HOME_SCROLL_SOLID = 60;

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

  const isHome = isMarketingHome(pathname ?? "");
  const [homeScrolled, setHomeScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!isHome) {
      setHomeScrolled(false);
      return;
    }
    const onScroll = () => setHomeScrolled(window.scrollY >= HOME_SCROLL_SOLID);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  useEffect(() => {
    closeMobile();
  }, [pathname, closeMobile]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMobile();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen, closeMobile]);

  useEffect(() => {
    if (mobileOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
    return undefined;
  }, [mobileOpen]);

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

  /** Homepage: transparent at top → glass after scroll; always light text on home. */
  const homeTop = isHome && !homeScrolled;
  const homeGlass = isHome && homeScrolled;
  const innerPage = !isHome;

  const linkDesktopClass = cn(
    "text-sm font-medium transition-colors duration-[400ms]",
    innerPage
      ? "text-slate-800 hover:text-slate-950 dark:text-slate-100 dark:hover:text-white"
      : "text-white hover:text-white",
  );

  const ctaDesktopClass = cn(
    "hidden rounded-lg px-4 py-2.5 text-sm font-semibold transition-all duration-[400ms] min-h-[44px] min-w-[44px] sm:inline-flex sm:items-center sm:justify-center md:inline-flex",
    innerPage
      ? "bg-[var(--ds-color-accent)] text-[var(--ds-color-accent-fg)] hover:opacity-90"
      : "border border-white/40 bg-transparent text-white hover:bg-white hover:text-slate-900",
  );

  const logoClass = cn(
    "text-lg font-semibold tracking-tight transition-colors duration-[400ms]",
    innerPage ? "text-slate-900 dark:text-white" : "text-white",
  );

  const headerSurfaceClass = cn(
    "fixed left-0 right-0 top-0 z-50 w-full border-b transition-[background-color,border-color,backdrop-filter,box-shadow] duration-[400ms]",
    innerPage &&
      "border-[#E2E8F0] bg-white shadow-sm dark:border-slate-700 dark:bg-slate-950",
    homeTop && "border-transparent bg-transparent shadow-none",
    homeGlass &&
      "border-b border-white/[0.08] bg-[rgba(8,12,28,0.9)] shadow-[0_1px_0_rgba(255,255,255,0.06)] [backdrop-filter:blur(20px)_saturate(180%)] [-webkit-backdrop-filter:blur(20px)_saturate(180%)]",
  );

  const headerSurfaceStyle =
    innerPage || homeTop || homeGlass
      ? ({ transitionTimingFunction: HEADER_EASE } as React.CSSProperties)
      : undefined;

  const overlayLinkClass = cn(
    "block py-4 text-2xl font-semibold tracking-tight transition-colors",
    innerPage ? "text-white hover:text-white/90" : "text-white hover:text-white/90",
  );

  return (
    <>
      <header
        className={headerSurfaceClass}
        style={headerSurfaceStyle}
        role="banner"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:py-4">
          <Link href={prefix} className={logoClass}>
            {siteTitle}
          </Link>

          <div className="flex items-center gap-1 sm:gap-2">
            <nav
              className="hidden flex-wrap items-center gap-6 md:flex"
              aria-label="Main"
            >
              {navLinks.map((l) => (
                <Link key={l.key} href={l.href} className={linkDesktopClass}>
                  {l.label}
                </Link>
              ))}
              {ctaEnabled && ctaText ? (
                <Link href={ctaHref} className={ctaDesktopClass}>
                  {ctaText}
                </Link>
              ) : null}
            </nav>

            <ThemeToggle variant={innerPage ? "inner" : "home"} />

            <button
              type="button"
              className={cn(
                "relative flex h-11 w-11 flex-col items-center justify-center rounded-lg md:hidden",
                "touch-manipulation focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
                innerPage
                  ? "text-slate-900 focus-visible:ring-slate-900/30 focus-visible:ring-offset-white"
                  : "text-white",
              )}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-panel"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              onClick={() => setMobileOpen((o) => !o)}
            >
              <span
                className={cn(
                  "block h-0.5 w-6 rounded-full bg-current transition-transform duration-300 ease-out",
                  mobileOpen && "translate-y-[7px] rotate-45",
                )}
              />
              <span
                className={cn(
                  "mt-1.5 block h-0.5 w-6 rounded-full bg-current transition-opacity duration-200",
                  mobileOpen && "opacity-0",
                )}
              />
              <span
                className={cn(
                  "mt-1.5 block h-0.5 w-6 rounded-full bg-current transition-transform duration-300 ease-out",
                  mobileOpen && "-translate-y-[7px] -rotate-45",
                )}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Spacer so fixed header does not overlap content */}
      <div className="h-14 shrink-0 md:h-[4.25rem]" aria-hidden />

      {/* Mobile full-screen overlay */}
      <div
        id="mobile-nav-panel"
        className={cn(
          "fixed inset-0 z-40 flex flex-col bg-[#0A0F1E] pt-20 transition-[opacity,visibility] duration-300 md:hidden",
          mobileOpen ? "visible opacity-100" : "invisible pointer-events-none opacity-0",
        )}
        aria-hidden={!mobileOpen}
      >
        <nav
          className={cn(
            "flex flex-1 flex-col px-6 pb-10",
            mobileOpen && "header-mobile-nav-root",
          )}
          aria-label="Mobile"
        >
          {navLinks.map((l, i) => (
            <Link
              key={l.key}
              href={l.href}
              className={cn(overlayLinkClass, "header-mobile-nav-link")}
              style={
                mobileOpen
                  ? ({
                      animationDelay: `${80 + i * 70}ms`,
                    } as React.CSSProperties)
                  : undefined
              }
              onClick={closeMobile}
            >
              {l.label}
            </Link>
          ))}
          {ctaEnabled && ctaText ? (
            <Link
              href={ctaHref}
              className={cn(
                overlayLinkClass,
                "header-mobile-nav-link mt-4 rounded-xl border border-white/30 px-4 py-3 text-center text-xl",
              )}
              style={
                mobileOpen
                  ? ({
                      animationDelay: `${80 + navLinks.length * 70}ms`,
                    } as React.CSSProperties)
                  : undefined
              }
              onClick={closeMobile}
            >
              {ctaText}
            </Link>
          ) : null}
        </nav>
      </div>
    </>
  );
}
