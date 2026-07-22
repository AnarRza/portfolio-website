"use client";

import Image from "next/image";
import { useLocale } from "next-intl";

import { Link } from "@/i18n/navigation";

import type {
  SocialProofClient,
  SocialProofPayload,
} from "@/lib/marketing/default-home-data";

type L = { az?: string; en?: string; ru?: string };

function loc(h: L | undefined, locale: string): string {
  if (!h) return "";
  return h[locale as keyof L] ?? h.az ?? h.en ?? h.ru ?? "";
}

function companyLabel(c: SocialProofClient, locale: string): string {
  const n = typeof c.name === "string" ? c.name : loc(c.name as L | undefined, locale);
  const lt = typeof c.logoText === "string" ? c.logoText : loc(c.logoText as L | undefined, locale);
  return (n ?? lt ?? "").trim() || "Partner";
}

function initialLetter(c: SocialProofClient, locale: string): string {
  const t = companyLabel(c, locale);
  const ch = t.charAt(0);
  return ch ? ch.toUpperCase() : "?";
}

function logoSrc(c: SocialProofClient): string | null {
  const u = c.logo_url ?? c.logo;
  return typeof u === "string" && u.trim().length > 0 ? u.trim() : null;
}

function MarqueeClientItem({ c, suffix, locale }: { c: SocialProofClient; suffix: string; locale: string }) {
  const url = typeof c.url === "string" ? c.url.trim() : "";
  const src = logoSrc(c);
  const label = companyLabel(c, locale);
  const remote = src ? /^https?:\/\//i.test(src) : false;

  const inner = (
    <div className="flex w-[7.5rem] shrink-0 flex-col items-center gap-2 md:w-[8.5rem]">
      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full md:h-16 md:w-16">
        {src ? (
          <Image
            src={src}
            alt=""
            width={64}
            height={64}
            className="h-full w-full object-contain p-1"
            unoptimized={remote}
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center rounded-full bg-[var(--color-accent)] text-lg font-bold text-white md:text-xl">
            {initialLetter(c, locale)}
          </span>
        )}
      </div>
      <span className="max-w-full truncate text-center text-xs font-semibold text-[var(--color-text-muted)] dark:text-slate-400">
        {label}
      </span>
    </div>
  );

  const key = `${label}-${suffix}`;
  if (url) {
    const external = /^https?:\/\//i.test(url);
    const href = external ? url : url.startsWith("/") ? url : `/${url}`;
    return (
      <Link
        key={key}
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className="shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
      >
        <span className="sr-only">{label}</span>
        {inner}
      </Link>
    );
  }
  return (
    <div key={key} className="shrink-0" title={label}>
      {inner}
    </div>
  );
}

function MarqueeRow({
  clients,
  reverse,
  locale,
}: {
  clients: SocialProofClient[];
  reverse: boolean;
  locale: string;
}) {
  const doubled = [...clients, ...clients];
  return (
    <div className="relative overflow-hidden py-2">
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[var(--color-bg)] to-transparent dark:from-zinc-950"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[var(--color-bg)] to-transparent dark:from-zinc-950"
        aria-hidden
      />
      <div className="marquee-pause overflow-hidden">
        <div
          className={`marquee-track items-center ${reverse ? "marquee-track--reverse" : ""}`}
        >
          {doubled.map((c, i) => (
            <MarqueeClientItem
              key={`${companyLabel(c, locale)}-${reverse ? "r" : "f"}-${i}`}
              c={c}
              suffix={`${reverse ? "r" : "f"}-${i}`}
              locale={locale}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function SocialProof({ data }: { data: SocialProofPayload }) {
  const locale = useLocale();
  const clients = (data.clients ?? []).filter((c) => {
    const n = typeof c.name === "string" ? c.name : loc(c.name as L | undefined, locale);
    const lt = typeof c.logoText === "string" ? c.logoText : loc(c.logoText as L | undefined, locale);
    return (n ?? lt ?? "").trim();
  });

  if (clients.length === 0) {
    return null;
  }

  const count =
    typeof data.trustedCount === "number"
      ? data.trustedCount
      : Math.max(clients.length, 1);
  const titleFromDb = loc(data.title as L | undefined, locale);
  const headlineFromDb = loc(data.headline as L | undefined, locale);
  const headline =
    titleFromDb ||
    headlineFromDb ||
    (locale === "en"
      ? `Trusted by ${count}+ companies`
      : locale === "ru"
        ? `Нам доверяют ${count}+ компаний`
        : `${count}+ şirkət etibar edir`);

  const mid = Math.ceil(clients.length / 2);
  const rowA = clients.slice(0, mid);
  const rowB = clients.slice(mid);
  const listB = rowB.length > 0 ? rowB : rowA;

  return (
    <section
      className="border-y border-[#E2E8F0] bg-[var(--color-bg)] py-8 dark:border-slate-800 dark:bg-zinc-950"
      aria-label={headline}
    >
      <div className="mx-auto max-w-6xl px-4 text-center">
        <p className="marketing-overline mb-6">{headline}</p>
        <div className="flex flex-col gap-6">
          <MarqueeRow clients={rowA} reverse={false} locale={locale} />
          <MarqueeRow clients={listB} reverse locale={locale} />
        </div>
      </div>
    </section>
  );
}
