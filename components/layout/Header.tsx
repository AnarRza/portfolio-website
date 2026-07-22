"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";

import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import type { PublicNavbarDto } from "@/lib/types/nav-footer-public";
import ThemeToggle from "@/components/ui/ThemeToggle";
import LanguageSwitcher from "@/components/ui/LanguageSwitcher";

const FALLBACK_NAV: PublicNavbarDto = {
  logoType: "text",
  logoLabel: "Portfolio",
  logoImageUrl: null,
  logoAlt: null,
  links: [
    { id: "h", label: "Home", url: "/", newTab: false },
    { id: "a", label: "About", url: "/about", newTab: false },
    { id: "p", label: "Projects", url: "/projects", newTab: false },
    { id: "b", label: "Blog", url: "/blog", newTab: false },
    { id: "c", label: "Contact", url: "/contact", newTab: false },
  ],
  cta: {
    label: "İşə başlayaq",
    url: "/contact",
    style: "primary",
    visible: true,
  },
  announcement: {
    active: false,
    text: "",
    url: null,
    color: null,
    closable: true,
  },
  isSticky: true,
  transparentHero: true,
};

const HEADER_EASE = "cubic-bezier(0.4, 0, 0.2, 1)";
const HOME_SCROLL_SOLID = 60;
const ANNOUNCEMENT_H = 44;

function resolveNavHref(href: string): string {
  if (/^https?:\/\//i.test(href)) return href;
  if (href.startsWith("#")) return `/${href}`;
  return href.startsWith("/") ? href : `/${href}`;
}

function isMarketingHome(pathname: string): boolean {
  const p = (pathname || "/").replace(/\/+$/, "") || "/";
  return p === "/" || p === "";
}

function announcementStorageKey(text: string): string {
  const slug = text.trim().slice(0, 48);
  return `pf_nav_ann_${slug.length}_${slug}`;
}

function CtaClasses(opts: {
  innerPage: boolean;
  homeTop: boolean;
  style: "primary" | "secondary" | "ghost";
}): string {
  const { innerPage, homeTop, style } = opts;
  const base =
    "hidden rounded-lg px-4 py-2.5 text-sm font-semibold transition-all duration-[400ms] min-h-[44px] min-w-[44px] sm:inline-flex sm:items-center sm:justify-center md:inline-flex";
  if (innerPage || !homeTop) {
    if (style === "secondary") {
      return cn(
        base,
        "border border-slate-300 bg-transparent text-slate-900 hover:bg-slate-100 dark:border-slate-600 dark:text-white dark:hover:bg-slate-800",
      );
    }
    if (style === "ghost") {
      return cn(
        base,
        "border border-transparent text-slate-800 hover:bg-slate-100 dark:text-white dark:hover:bg-slate-800",
      );
    }
    return cn(
      base,
      "bg-[var(--ds-color-accent)] text-[var(--ds-color-accent-fg)] hover:opacity-90",
    );
  }
  if (style === "ghost") {
    return cn(base, "border border-white/30 text-white hover:bg-white/10");
  }
  if (style === "secondary") {
    return cn(base, "border border-white/40 bg-white/10 text-white hover:bg-white/20");
  }
  return cn(
    base,
    "border-transparent bg-[var(--ds-color-accent)] text-[var(--ds-color-accent-fg)] hover:opacity-90 shadow-lg shadow-[var(--ds-color-accent)]/20"
  );
}

export default function Header({
  navbar: navbarProp,
}: {
  navbar?: PublicNavbarDto | null;
}) {
  const locale = useLocale();
  const pathname = usePathname() ?? "/";

  const navbar = navbarProp ?? FALLBACK_NAV;

  const isHome = isMarketingHome(pathname ?? "");
  const [homeScrolled, setHomeScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [annDismissed, setAnnDismissed] = useState(false);

  useEffect(() => {
    if (!navbar.announcement.active || !navbar.announcement.text.trim()) {
      setAnnDismissed(false);
      return;
    }
    const k = announcementStorageKey(navbar.announcement.text);
    try {
      if (localStorage.getItem(k) === "1") setAnnDismissed(true);
    } catch {
      setAnnDismissed(false);
    }
  }, [navbar.announcement.active, navbar.announcement.text]);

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

  const navLinks = useMemo(
    () =>
      navbar.links.map((item) => ({
        ...item,
        resolved: resolveNavHref(item.url),
      })),
    [navbar.links],
  );

  const showAnnouncement =
    navbar.announcement.active &&
    navbar.announcement.text.trim().length > 0 &&
    !annDismissed;

  const allowTransparentHome = isHome && navbar.transparentHero;
  const homeTop = allowTransparentHome && !homeScrolled;
  const homeGlass = allowTransparentHome && homeScrolled;
  const innerPage = !isHome || !navbar.transparentHero;

  const linkDesktopClass = cn(
    "text-sm font-medium transition-colors duration-[400ms]",
    innerPage
      ? "text-slate-800 hover:text-slate-950 dark:text-slate-100 dark:hover:text-white"
      : "text-white hover:text-white",
  );

  const ctaHref = navbar.cta.url
    ? resolveNavHref(navbar.cta.url)
    : "/contact";

  const logoClass = cn(
    "text-lg font-semibold tracking-tight transition-colors duration-[400ms]",
    innerPage ? "text-slate-900 dark:text-white" : "text-white",
  );

  const headerSurfaceClass = cn(
    "left-0 right-0 z-50 w-full border-b transition-[background-color,border-color,backdrop-filter,box-shadow] duration-[400ms]",
    navbar.isSticky ? "fixed" : allowTransparentHome ? "absolute" : "relative",
    innerPage &&
      "border-[#E2E8F0] bg-white shadow-sm dark:border-slate-700 dark:bg-slate-950",
    homeTop && "border-transparent bg-transparent shadow-none",
    homeGlass &&
      "border-b border-white/[0.08] bg-[rgba(8,12,28,0.9)] shadow-[0_1px_0_rgba(255,255,255,0.06)] [backdrop-filter:blur(20px)_saturate(180%)] [-webkit-backdrop-filter:blur(20px)_saturate(180%)]",
  );

  const topOffset = showAnnouncement && navbar.isSticky ? ANNOUNCEMENT_H : 0;

  const headerSurfaceStyle =
    innerPage || homeTop || homeGlass
      ? ({
          transitionTimingFunction: HEADER_EASE,
          top: navbar.isSticky ? topOffset : undefined,
        } as React.CSSProperties)
      : ({ top: navbar.isSticky ? topOffset : undefined } as React.CSSProperties);

  const overlayLinkClass = cn(
    "block py-4 text-2xl font-semibold tracking-tight transition-colors",
    innerPage ? "text-white hover:text-white/90" : "text-white hover:text-white/90",
  );

  const dismissAnnouncement = () => {
    try {
      localStorage.setItem(announcementStorageKey(navbar.announcement.text), "1");
    } catch {
      /* ignore */
    }
    setAnnDismissed(true);
  };

  const annStyle: React.CSSProperties | undefined =
    navbar.announcement.color && /^#|rgb|hsl/.test(navbar.announcement.color)
      ? { backgroundColor: navbar.announcement.color }
      : undefined;

  return (
    <>
      {showAnnouncement ? (
        <div
          className={cn(
            "z-[60] flex w-full items-center justify-center gap-3 px-4 py-2 text-center text-sm font-medium text-white",
            navbar.announcement.color ? "" : "bg-[var(--ds-color-accent)]",
            navbar.isSticky ? "fixed left-0 right-0 top-0" : "relative",
          )}
          style={annStyle}
        >
          {navbar.announcement.url ? (
            /^https?:\/\//i.test(navbar.announcement.url) ? (
              <a
                href={navbar.announcement.url}
                className="underline-offset-2 hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                {navbar.announcement.text}
              </a>
            ) : (
              <Link
                href={resolveNavHref(navbar.announcement.url)}
                className="underline-offset-2 hover:underline"
              >
                {navbar.announcement.text}
              </Link>
            )
          ) : (
            <span>{navbar.announcement.text}</span>
          )}
          {navbar.announcement.closable ? (
            <button
              type="button"
              onClick={dismissAnnouncement}
              className="rounded-md border border-white/30 px-2 py-0.5 text-xs font-bold hover:bg-white/10"
              aria-label="Close announcement"
            >
              ✕
            </button>
          ) : null}
        </div>
      ) : null}

      <header
        className={headerSurfaceClass}
        style={headerSurfaceStyle}
        role="banner"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:py-4">
          <Link href="/" className={cn(logoClass, "flex items-center gap-2")}>
            {navbar.logoType === "image" && navbar.logoImageUrl ? (
              <span className="relative block h-9 w-auto min-w-[2rem]">
                <Image
                  src={navbar.logoImageUrl}
                  alt={navbar.logoAlt ?? navbar.logoLabel}
                  width={140}
                  height={36}
                  className="h-9 w-auto object-contain"
                  unoptimized
                />
              </span>
            ) : (
              <span>{navbar.logoLabel || "Portfolio"}</span>
            )}
          </Link>

          <div className="flex items-center gap-1 sm:gap-2">
            <nav
              className="hidden flex-wrap items-center gap-6 md:flex"
              aria-label="Main"
            >
              {navLinks.map((l) => {
                const href = l.resolved;
                if (l.children?.length) {
                  return (
                    <div key={l.id} className="relative group">
                      <Link
                        href={href}
                        className={cn(linkDesktopClass, "inline-flex items-center gap-1")}
                        target={l.newTab ? "_blank" : undefined}
                        rel={l.newTab ? "noopener noreferrer" : undefined}
                      >
                        {l.icon ? <span className="mr-0.5">{l.icon}</span> : null}
                        {l.label}
                        <span className="text-[10px] opacity-70" aria-hidden>
                          ▾
                        </span>
                      </Link>
                      <div
                        className={cn(
                          "invisible absolute left-0 top-full z-50 min-w-[11rem] pt-2 opacity-0 transition-all duration-150",
                          "group-hover:visible group-hover:opacity-100",
                          "motion-reduce:transition-none motion-reduce:group-hover:transition-none",
                        )}
                      >
                        <div
                          className={cn(
                            "rounded-lg border py-1 shadow-lg",
                            innerPage
                              ? "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
                              : "border-white/15 bg-[rgba(8,12,28,0.95)] backdrop-blur-md",
                          )}
                        >
                          {l.children.map((ch) => {
                            const chHref = resolveNavHref(ch.url);
                            return (
                              <Link
                                key={ch.id}
                                href={chHref}
                                target={ch.newTab ? "_blank" : undefined}
                                rel={ch.newTab ? "noopener noreferrer" : undefined}
                                className={cn(
                                  "block px-4 py-2 text-sm",
                                  innerPage
                                    ? "text-slate-800 hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-800"
                                    : "text-white hover:bg-white/10",
                                )}
                              >
                                {ch.icon ? <span className="mr-1">{ch.icon}</span> : null}
                                {ch.label}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                }
                return (
                  <Link
                    key={l.id}
                    href={href}
                    className={linkDesktopClass}
                    target={l.newTab ? "_blank" : undefined}
                    rel={l.newTab ? "noopener noreferrer" : undefined}
                  >
                    {l.icon ? <span className="mr-1">{l.icon}</span> : null}
                    {l.label}
                  </Link>
                );
              })}
              {navbar.cta.visible && navbar.cta.label ? (
                <Link
                  href={ctaHref}
                  className={CtaClasses({ innerPage, homeTop, style: navbar.cta.style })}
                >
                  {navbar.cta.label}
                </Link>
              ) : null}
            </nav>

            <LanguageSwitcher variant={innerPage ? "inner" : "home"} />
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

      {navbar.isSticky && !allowTransparentHome ? (
        <div
          className="shrink-0"
          style={{
            height: showAnnouncement ? ANNOUNCEMENT_H + 56 : 56,
          }}
          aria-hidden
        />
      ) : null}

      <div
        id="mobile-nav-panel"
        className={cn(
          "fixed inset-0 z-40 flex flex-col bg-[#0A0F1E] pt-20 transition-[opacity,visibility] duration-300 md:hidden",
          mobileOpen ? "visible opacity-100" : "invisible pointer-events-none opacity-0",
        )}
        style={{ top: showAnnouncement && navbar.isSticky ? ANNOUNCEMENT_H : 0 }}
        aria-hidden={!mobileOpen}
      >
        <nav
          className={cn(
            "flex flex-1 flex-col overflow-y-auto px-6 pb-10",
            mobileOpen && "header-mobile-nav-root",
          )}
          aria-label="Mobile"
        >
          {navLinks.map((l, i) => (
            <div key={l.id}>
              <Link
                href={l.resolved}
                className={cn(overlayLinkClass, "header-mobile-nav-link")}
                style={
                  mobileOpen
                    ? ({
                        animationDelay: `${80 + i * 70}ms`,
                      } as React.CSSProperties)
                    : undefined
                }
                target={l.newTab ? "_blank" : undefined}
                rel={l.newTab ? "noopener noreferrer" : undefined}
                onClick={closeMobile}
              >
                {l.icon ? <span className="mr-2">{l.icon}</span> : null}
                {l.label}
              </Link>
              {l.children?.length ? (
                <div className="ml-4 border-l border-white/15 pl-4">
                  {l.children.map((ch) => (
                    <Link
                      key={ch.id}
                      href={resolveNavHref(ch.url)}
                      className={cn(overlayLinkClass, "text-lg opacity-90")}
                      onClick={closeMobile}
                      target={ch.newTab ? "_blank" : undefined}
                      rel={ch.newTab ? "noopener noreferrer" : undefined}
                    >
                      {ch.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
          {navbar.cta.visible && navbar.cta.label ? (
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
              {navbar.cta.label}
            </Link>
          ) : null}
        </nav>
      </div>
    </>
  );
}
