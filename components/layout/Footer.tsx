"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import type { PublicFooterDto } from "@/lib/types/nav-footer-public";
import { useConsent } from "@/lib/context/consent.context";

function resolveHref(href: string, localePrefix: string): string {
  if (/^https?:\/\//i.test(href)) return href;
  const path = href.startsWith("/") ? href : `/${href}`;
  return `${localePrefix}${path}`;
}

function footerShellClass(style: PublicFooterDto["footerStyle"]): string {
  if (style === "light") {
    return "border-t border-slate-200 bg-slate-50 text-slate-900";
  }
  if (style === "brand") {
    return "border-t border-[var(--color-primary,#7c3aed)] bg-[var(--color-primary,#7c3aed)] text-[var(--color-on-primary,#ffffff)]";
  }
  return "bg-[#0A0F1E] text-white";
}

function mutedClass(style: PublicFooterDto["footerStyle"]): string {
  if (style === "light") return "text-slate-600";
  if (style === "brand") return "text-white/80";
  return "text-white/65";
}

export default function Footer() {
  const locale = useLocale();
  const { triggerBanner } = useConsent();
  const pathname = usePathname() ?? "/az";
  const pathWithoutLocale = pathname.replace(/^\/(az|en|ru)(?=\/|$)/, "") || "/";
  const prefix = `/${locale}`;

  const [data, setData] = useState<PublicFooterDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [nlEmail, setNlEmail] = useState("");
  const [nlStatus, setNlStatus] = useState<"idle" | "loading" | "ok" | "err">("idle");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/footer-config?locale=${encodeURIComponent(locale)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (!cancelled && j) setData(j as PublicFooterDto);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [locale]);

  const style = data?.footerStyle ?? "dark";
  const shell = footerShellClass(style);
  const muted = mutedClass(style);
  const year = String(new Date().getFullYear());
  const copyright =
    (data?.copyright ?? "").replace(/\{year\}/g, year) ||
    `© ${year} Portfolio`;

  const nlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNlStatus("loading");
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: nlEmail,
          source: "footer",
          website: "",
          locale: locale === "en" || locale === "ru" ? locale : "az",
        }),
      });
      if (!res.ok) {
        setNlStatus("err");
        return;
      }
      setNlStatus("ok");
      setNlEmail("");
    } catch {
      setNlStatus("err");
    }
  };

  const title = data?.logoLabel || "Portfolio";

  if (loading && !data) {
    return (
      <footer className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-6xl space-y-4 px-4 py-14 animate-pulse">
          <div className="h-6 w-40 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-full max-w-md rounded bg-slate-200 dark:bg-slate-800" />
          <div className="grid gap-4 md:grid-cols-3">
            <div className="h-24 rounded-lg bg-slate-200 dark:bg-slate-800" />
            <div className="h-24 rounded-lg bg-slate-200 dark:bg-slate-800" />
            <div className="h-24 rounded-lg bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className={shell}>
      <div className="mx-auto max-w-6xl px-4 py-14 md:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2">
              {data?.logoType === "image" && data.logoImageUrl ? (
                <span className="relative block h-10 w-auto">
                  <Image
                    src={data.logoImageUrl}
                    alt={title}
                    width={160}
                    height={40}
                    className="h-10 w-auto object-contain"
                    unoptimized
                  />
                </span>
              ) : (
                <p className="text-xl font-bold">{title}</p>
              )}
            </div>
            {data?.about ? (
              <p className={`mt-2 max-w-md text-sm leading-relaxed ${muted}`}>{data.about}</p>
            ) : null}

            {data?.socialLinks?.length ? (
              <div className="mt-6 flex flex-wrap gap-2" aria-label="Social links">
                {data.socialLinks.map((s) => (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex h-10 min-w-[2.5rem] items-center justify-center rounded-lg border px-2 text-lg transition ${
                      style === "light"
                        ? "border-slate-200 bg-white hover:bg-slate-100"
                        : "border-white/15 bg-white/5 hover:bg-white/10"
                    }`}
                    title={s.platform}
                  >
                    <span aria-hidden>{s.icon || "🔗"}</span>
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          {data?.columns?.map((col) => (
            <div key={col.id} className="lg:col-span-2">
              <p
                className={`text-xs font-bold uppercase tracking-wider ${
                  style === "dark" ? "text-[var(--ds-color-accent)]" : "text-[var(--ds-color-accent)]"
                }`}
              >
                {col.title}
              </p>
              <nav className={`mt-4 flex flex-col gap-2.5 text-sm ${muted}`}>
                {col.links.map((l) => (
                  <Link
                    key={l.id}
                    href={resolveHref(l.url, prefix)}
                    target={l.newTab ? "_blank" : undefined}
                    rel={l.newTab ? "noopener noreferrer" : undefined}
                    className={`block transition hover:opacity-100 ${
                      style === "light"
                        ? "text-slate-700 hover:text-slate-950"
                        : "hover:text-white"
                    }`}
                  >
                    {l.label}
                  </Link>
                ))}
              </nav>
            </div>
          ))}

          {data?.newsletter.show !== false ? (
            <div className="lg:col-span-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--ds-color-accent)]">
                Newsletter
              </p>
              <p className="mt-3 text-sm font-semibold">
                {data?.newsletter.title ||
                  (locale === "en"
                    ? "Weekly tips"
                    : locale === "ru"
                      ? "Советы"
                      : "Həftəlik məsləhətlər")}
              </p>
              <form onSubmit={nlSubmit} className="mt-4 space-y-2">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="email"
                    required
                    value={nlEmail}
                    onChange={(e) => setNlEmail(e.target.value)}
                    placeholder={
                      data?.newsletter.placeholder ||
                      (locale === "en" ? "Your email" : locale === "ru" ? "Email" : "E-poçt")
                    }
                    className={`min-w-0 flex-1 rounded-xl border px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--ds-color-accent)]/30 ${
                      style === "light"
                        ? "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400"
                        : "border-white/15 bg-white/5 text-white placeholder:text-white/35"
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={nlStatus === "loading"}
                    className="rounded-xl bg-[var(--ds-color-accent)] px-5 py-2.5 text-sm font-bold text-[var(--ds-color-accent-fg)] disabled:opacity-60"
                  >
                    {locale === "en" ? "Subscribe" : locale === "ru" ? "Подписаться" : "Abunə ol"}
                  </button>
                </div>
                {nlStatus === "ok" ? <p className="text-xs text-emerald-500">✓</p> : null}
                {nlStatus === "err" ? (
                  <p className="text-xs text-red-400">
                    {locale === "en" ? "Could not subscribe." : "Abunə alınmadı."}
                  </p>
                ) : null}
              </form>
            </div>
          ) : null}
        </div>
      </div>

      <div
        className={
          style === "light" ? "border-t border-slate-200" : "border-t border-white/10"
        }
      >
        <div
          className={`mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs md:flex-row md:text-sm ${muted}`}
        >
          <p className="text-center md:text-left">{copyright}</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {data?.bottomLinks?.map((l) => (
              <Link
                key={l.id}
                href={resolveHref(l.url, prefix)}
                target={l.newTab ? "_blank" : undefined}
                rel={l.newTab ? "noopener noreferrer" : undefined}
                className="font-medium hover:underline"
              >
                {l.label}
              </Link>
            ))}
            <Link href={`${prefix}/cookie-policy`} className="font-medium hover:underline">
              {locale === "en" ? "Cookie policy" : locale === "ru" ? "Политика cookie" : "Cookie siyasəti"}
            </Link>
            <Link href={`${prefix}/privacy-policy`} className="font-medium hover:underline">
              {locale === "en"
                ? "Privacy policy"
                : locale === "ru"
                  ? "Конфиденциальность"
                  : "Məxfilik siyasəti"}
            </Link>
            <button
              type="button"
              onClick={() => triggerBanner()}
              className="font-medium hover:underline"
            >
              {locale === "en"
                ? "Cookie settings"
                : locale === "ru"
                  ? "Настройки cookie"
                  : "Cookie parametrləri"}
            </button>
          </div>
          <div className="flex gap-2 font-medium">
            <Link
              href={`/az${pathWithoutLocale === "/" ? "" : pathWithoutLocale}`}
              className={locale === "az" ? "opacity-100" : "opacity-70 hover:opacity-100"}
            >
              az
            </Link>
            <span aria-hidden>|</span>
            <Link
              href={`/en${pathWithoutLocale === "/" ? "" : pathWithoutLocale}`}
              className={locale === "en" ? "opacity-100" : "opacity-70 hover:opacity-100"}
            >
              en
            </Link>
            <span aria-hidden>|</span>
            <Link
              href={`/ru${pathWithoutLocale === "/" ? "" : pathWithoutLocale}`}
              className={locale === "ru" ? "opacity-100" : "opacity-70 hover:opacity-100"}
            >
              ru
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
