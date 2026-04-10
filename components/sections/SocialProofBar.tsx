

"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale } from "next-intl";

import type {
  SocialProofClient,
  SocialProofPayload,
} from "@/lib/marketing/default-home-data";

type L = { az?: string; en?: string; ru?: string };

function loc(h: L | undefined, locale: string): string {
  if (!h) return "";
  return h[locale as keyof L] ?? h.az ?? h.en ?? h.ru ?? "";
}

function brandColor(c: SocialProofClient): string {
  return c.brandColor ?? c.color ?? "#64748b";
}

function displayText(c: SocialProofClient): string {
  return (c.logoText ?? c.name ?? "").trim() || "Partner";
}

export default function SocialProofBar({ data }: { data: SocialProofPayload }) {
  const locale = useLocale();
  const clients = (data.clients ?? []).filter((c) => (c.name ?? c.logoText ?? "").trim());

  const list: SocialProofClient[] =
    clients.length > 0
      ? clients
      : [{ name: "Partner", logoText: "Your brand", brandColor: "#94a3b8" }];

  const count =
    typeof data.trustedCount === "number" ? data.trustedCount : Math.max(list.length, 8);
  const headline =
    loc(data.headline as L | undefined, locale) ||
    (locale === "en"
      ? `Trusted by ${count}+ companies`
      : locale === "ru"
        ? `Нам доверяют ${count}+ компаний`
        : `${count}+ şirkət etibar edir`);

  const doubled = [...list, ...list];

  return (
    <section
      className="border-y border-[#E2E8F0] bg-white py-8 dark:border-slate-800 dark:bg-zinc-950"
      aria-label={headline}
    >
      <div className="mx-auto max-w-6xl px-4 text-center">
        <p className="marketing-overline mb-6">{headline}</p>
        <div className="social-proof-wrap overflow-hidden">
          <div className="social-proof-track items-center gap-12 md:gap-16">
            {doubled.map((c, i) => {
              const url = typeof c.url === "string" ? c.url.trim() : "";
              const hasImg = typeof c.logo_url === "string" && c.logo_url.trim().length > 0;
              const inner = hasImg ? (
                <div className="flex h-10 w-28 shrink-0 items-center justify-center opacity-90 transition hover:opacity-100 md:h-12 md:w-36">
                  <Image
                    src={c.logo_url!}
                    alt=""
                    width={144}
                    height={48}
                    className="max-h-10 w-auto object-contain md:max-h-12"
                    unoptimized={!c.logo_url!.includes("unsplash.com")}
                  />
                </div>
              ) : (
                <div
                  className="flex h-10 min-w-[5.5rem] shrink-0 items-center justify-center px-2 md:h-12"
                  style={{ color: brandColor(c) }}
                >
                  <span className="text-lg font-bold tracking-tight md:text-xl">
                    {displayText(c)}
                  </span>
                </div>
              );
              const key = `${displayText(c)}-${i}`;
              if (url) {
                return (
                  <Link
                    key={key}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0"
                  >
                    <span className="sr-only">{c.name ?? displayText(c)}</span>
                    {inner}
                  </Link>
                );
              }
              return (
                <div key={key} className="shrink-0" title={c.name}>
                  {inner}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
