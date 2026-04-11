"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import {
  FaGithub,
  FaInstagram,
  FaLinkedin,
  FaTwitter,
} from "react-icons/fa";

type L = { az?: string; en?: string; ru?: string };

function loc(obj: L | undefined, locale: string): string {
  if (!obj) return "";
  return obj[locale as keyof L] ?? obj.az ?? obj.en ?? obj.ru ?? "";
}

function locTagline(raw: unknown, locale: string): string {
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    return loc(raw as L, locale);
  }
  return "";
}

type SocialLink = {
  platform?: string;
  url?: string;
  name?: string;
  enabled?: boolean;
  order?: number;
};

function parseSocialPayload(soc: unknown): SocialLink[] {
  if (!soc || typeof soc !== "object" || Array.isArray(soc)) return [];
  const o = soc as Record<string, unknown>;
  const top = o.links;
  if (Array.isArray(top) && top.length > 0) return top as SocialLink[];
  const nested = o.social;
  if (nested && typeof nested === "object" && !Array.isArray(nested)) {
    const inner = (nested as Record<string, unknown>).links;
    if (Array.isArray(inner) && inner.length > 0) return inner as SocialLink[];
  }
  return [];
}

function normalizeSocialLinks(raw: SocialLink[]): SocialLink[] {
  return raw
    .filter((l) => l.enabled !== false)
    .filter((l) => typeof l.url === "string" && l.url.trim().length > 0)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

function platformKey(l: SocialLink): string {
  return (l.platform ?? l.name ?? "").toLowerCase().trim();
}

export default function Footer() {
  const locale = useLocale();
  const pathname = usePathname() ?? "/az";
  const pathWithoutLocale = pathname.replace(/^\/(az|en|ru)(?=\/|$)/, "") || "/";
  const [brand, setBrand] = useState<L | null>(null);
  const [site, setSite] = useState<Record<string, unknown>>({});
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [nlEmail, setNlEmail] = useState("");
  const [nlStatus, setNlStatus] = useState<"idle" | "loading" | "ok" | "err">("idle");

  useEffect(() => {
    Promise.all([
      fetch("/api/navbar-config").then((r) => (r.ok ? r.json() : {})),
      fetch("/api/site-config").then((r) => (r.ok ? r.json() : {})),
      fetch("/api/social").then((r) => (r.ok ? r.json() : { links: [] })),
    ])
      .then(([nav, st, soc]) => {
        const n = nav as Record<string, unknown>;
        if (n?.brand) setBrand(n.brand as L);
        setSite((st as Record<string, unknown>) ?? {});
        const links = normalizeSocialLinks(parseSocialPayload(soc));
        setSocialLinks(links);
      })
      .catch(() => {});
  }, []);

  const siteName =
    (typeof site.siteName === "string" && site.siteName) ||
    loc(brand ?? undefined, locale) ||
    "Portfolio";
  const tagline = locTagline(site["site.tagline"], locale);

  const github = socialLinks.find((l) => platformKey(l) === "github")?.url;
  const linkedin = socialLinks.find(
    (l) =>
      platformKey(l).includes("linkedin") ||
      platformKey(l).includes("linked in"),
  )?.url;
  const instagram = socialLinks.find((l) => platformKey(l).includes("instagram"))?.url;
  const twitter = socialLinks.find(
    (l) =>
      platformKey(l).includes("twitter") || platformKey(l).includes("x.com"),
  )?.url;

  const nlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNlStatus("loading");
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: nlEmail, source: "footer" }),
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

  const services = [
    { az: "SEO & Kontent", en: "SEO & Content", ru: "SEO и контент" },
    { az: "Ödənişli Reklam", en: "Paid Ads", ru: "Платная реклама" },
    { az: "Sosial Media", en: "Social Media", ru: "Соцсети" },
    { az: "Email Marketinq", en: "Email Marketing", ru: "Email-маркетинг" },
    { az: "Analitika", en: "Analytics", ru: "Аналитика" },
  ];

  const nav = (path: string, label: { az: string; en: string; ru: string }) => (
    <Link
      href={`/${locale}${path}`}
      className="block text-sm text-white/65 transition hover:text-white"
    >
      {label[locale as keyof typeof label] ?? label.az}
    </Link>
  );

  return (
    <footer className="bg-[#0A0F1E] text-white">
      <div className="mx-auto max-w-6xl px-4 py-14 md:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <p className="text-xl font-bold text-white">{siteName}</p>
            {tagline ? (
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/60">
                {tagline}
              </p>
            ) : null}
            <div className="mt-6 flex flex-wrap gap-3" aria-label="Social links">
              {github ? (
                <a
                  href={github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition hover:bg-white/10"
                  aria-label="GitHub"
                >
                  <FaGithub size={18} />
                </a>
              ) : null}
              {linkedin ? (
                <a
                  href={linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition hover:bg-white/10"
                  aria-label="LinkedIn"
                >
                  <FaLinkedin size={18} />
                </a>
              ) : null}
              {instagram ? (
                <a
                  href={instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition hover:bg-white/10"
                  aria-label="Instagram"
                >
                  <FaInstagram size={18} />
                </a>
              ) : null}
              {twitter ? (
                <a
                  href={twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition hover:bg-white/10"
                  aria-label="Twitter"
                >
                  <FaTwitter size={18} />
                </a>
              ) : null}
            </div>
            <p className="mt-6 text-sm text-white/50">
              Bakı, Azərbaycan 🇦🇿
            </p>
          </div>

          <div className="lg:col-span-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--ds-color-accent)]">
              {locale === "en" ? "Services" : locale === "ru" ? "Услуги" : "Xidmətlər"}
            </p>
            <nav className="mt-4 flex flex-col gap-2.5">
              {services.map((s) => (
                <Link
                  key={s.en}
                  href={`/${locale}#skills`}
                  className="text-sm text-white/65 transition hover:text-white"
                >
                  {s[locale as keyof typeof s] ?? s.az}
                </Link>
              ))}
            </nav>
          </div>

          <div className="lg:col-span-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--ds-color-accent)]">
              {locale === "en" ? "Links" : locale === "ru" ? "Ссылки" : "Keçidlər"}
            </p>
            <nav className="mt-4 flex flex-col gap-2.5">
              {nav("", { az: "Ana səhifə", en: "Home", ru: "Главная" })}
              {nav("/about", { az: "Haqqımda", en: "About", ru: "Обо мне" })}
              {nav("/projects", { az: "Portfolio", en: "Portfolio", ru: "Портфолио" })}
              {nav("/blog", { az: "Blog", en: "Blog", ru: "Блог" })}
              {nav("/contact", { az: "Əlaqə", en: "Contact", ru: "Контакты" })}
            </nav>
          </div>

          <div className="lg:col-span-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--ds-color-accent)]">
              Newsletter
            </p>
            <p className="mt-3 text-sm font-semibold text-white">
              {locale === "en"
                ? "Weekly marketing tips"
                : locale === "ru"
                  ? "Еженедельные советы"
                  : "Həftəlik marketinq məsləhətləri"}
            </p>
            <form onSubmit={nlSubmit} className="mt-4 space-y-2">
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="email"
                  required
                  value={nlEmail}
                  onChange={(e) => setNlEmail(e.target.value)}
                  placeholder={
                    locale === "en" ? "Your email" : locale === "ru" ? "Email" : "E-poçt"
                  }
                  className="min-w-0 flex-1 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/35 outline-none focus:border-[var(--ds-color-accent)] focus:ring-2 focus:ring-[var(--ds-color-accent)]/30"
                />
                <button
                  type="submit"
                  disabled={nlStatus === "loading"}
                  className="rounded-xl bg-[var(--ds-color-accent)] px-5 py-2.5 text-sm font-bold text-[var(--ds-color-accent-fg)] disabled:opacity-60"
                >
                  {locale === "en" ? "Subscribe" : locale === "ru" ? "Подписаться" : "Abunə ol"}
                </button>
              </div>
              <p className="text-xs text-white/45">
                {locale === "en"
                  ? "No spam. Unsubscribe anytime."
                  : locale === "ru"
                    ? "Без спама. Отписка в любой момент."
                    : "Spam yoxdur. İstənilən vaxt çıxa bilərsiniz."}
              </p>
              {nlStatus === "ok" ? (
                <p className="text-xs text-emerald-400">✓</p>
              ) : null}
              {nlStatus === "err" ? (
                <p className="text-xs text-red-400">
                  {locale === "en" ? "Could not subscribe." : "Abunə alınmadı."}
                </p>
              ) : null}
            </form>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-white/50 md:flex-row md:text-sm">
          <p>
            © {new Date().getFullYear()} {siteName}.{" "}
            {locale === "en"
              ? "All rights reserved."
              : locale === "ru"
                ? "Все права защищены."
                : "Bütün hüquqlar qorunur."}
          </p>
          <p className="text-center">
            {locale === "en"
              ? "Made with ❤️ in Baku, Azerbaijan"
              : locale === "ru"
                ? "Сделано с ❤️ в Баку, Азербайджан"
                : "Bakı, Azərbaycan ilə ❤️ hazırlanıb"}
          </p>
          <div className="flex gap-2 font-medium">
            <Link
              href={`/az${pathWithoutLocale === "/" ? "" : pathWithoutLocale}`}
              className={locale === "az" ? "text-white" : "hover:text-white"}
            >
              az
            </Link>
            <span aria-hidden>|</span>
            <Link
              href={`/en${pathWithoutLocale === "/" ? "" : pathWithoutLocale}`}
              className={locale === "en" ? "text-white" : "hover:text-white"}
            >
              en
            </Link>
            <span aria-hidden>|</span>
            <Link
              href={`/ru${pathWithoutLocale === "/" ? "" : pathWithoutLocale}`}
              className={locale === "ru" ? "text-white" : "hover:text-white"}
            >
              ru
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
