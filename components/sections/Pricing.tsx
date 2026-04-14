// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 Pricing — SiteConfig `pricing.tiers` (server-resolved).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

import { useState } from "react";
import { useLocale } from "next-intl";

import { Link } from "@/i18n/navigation";
import { SITE_LINKS } from "@/lib/utils/links";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { cn } from "@/lib/cn";

import type { PricingDoc, PricingTier } from "@/lib/marketing/default-home-data";
import { DEFAULT_PRICING } from "@/lib/marketing/default-home-data";

type L = { az?: string; en?: string; ru?: string };

type FeatureRow = { az: string; en: string; ru: string; included: boolean };

function loc(o: L | undefined, locale: string): string {
  if (!o) return "";
  return o[locale as keyof L] ?? o.az ?? o.en ?? o.ru ?? "";
}

function locFeat(f: FeatureRow, locale: string): string {
  if (locale === "en") return f.en ?? f.az;
  if (locale === "ru") return f.ru ?? f.az;
  return f.az;
}

export default function Pricing({ doc }: { doc: PricingDoc }) {
  const locale = useLocale();
  const [yearly, setYearly] = useState(false);
  const { ref: revealRef, isVisible: revealVisible } = useScrollReveal<HTMLDivElement>({});

  const tiers =
    doc.tiers?.length > 0 ? doc.tiers : DEFAULT_PRICING.tiers;
  const currency = doc.currency ?? DEFAULT_PRICING.currency ?? "€";
  const disc =
    typeof doc.yearlyDiscount === "number"
      ? doc.yearlyDiscount
      : DEFAULT_PRICING.yearlyDiscount ?? 0.2;

  const period =
    locale === "en" ? "/mo" : locale === "ru" ? "/мес" : "/ay";

  return (
    <section
      id="pricing"
      className="section-padding-x section-padding-y bg-[#F8FAFC] dark:bg-zinc-900"
      aria-labelledby="pricing-heading"
    >
      <div className="mx-auto max-w-6xl">
        <div
          ref={revealRef}
          className={cn("reveal-up", revealVisible && "visible")}
        >
          <p className="marketing-overline mb-3 text-center">
            {locale === "en" ? "PRICING" : locale === "ru" ? "ТАРИФЫ" : "QİYMƏTLƏR"}
          </p>
          <h2
            id="pricing-heading"
            className="marketing-section-h2 mb-4 text-center text-balance"
          >
            {locale === "en"
              ? "Packages that scale with you"
              : locale === "ru"
                ? "Тарифы под ваш рост"
                : "Sizinlə böyüyən paketlər"}
          </h2>

          <div className="mb-10 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => setYearly(false)}
              className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                !yearly
                  ? "bg-[var(--color-primary)] text-white"
                  : "bg-white text-[var(--color-text-muted)] ring-1 ring-[#E2E8F0] dark:bg-zinc-800 dark:ring-slate-600"
              }`}
            >
              {locale === "en" ? "Monthly" : locale === "ru" ? "Месяц" : "Aylıq"}
            </button>
            <button
              type="button"
              onClick={() => setYearly(true)}
              className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                yearly
                  ? "bg-[var(--color-primary)] text-white"
                  : "bg-white text-[var(--color-text-muted)] ring-1 ring-[#E2E8F0] dark:bg-zinc-800 dark:ring-slate-600"
              }`}
            >
              {locale === "en"
                ? `Yearly (−${Math.round(disc * 100)}%)`
                : locale === "ru"
                  ? `Год (−${Math.round(disc * 100)}%)`
                  : `İllik (−${Math.round(disc * 100)}%)`}
            </button>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {tiers.map((tier: PricingTier) => {
              const raw = tier.ctaUrl?.trim() || SITE_LINKS.anchors.contact;
              const href = /^https?:\/\//i.test(raw)
                ? raw
                : raw.startsWith("#")
                  ? raw
                  : raw.startsWith("/")
                    ? raw
                    : `/${raw}`;
              const isCustom =
                tier.priceMonthly == null && tier.priceYearly == null;
              let priceLabel = "";
              if (!isCustom) {
                const base = yearly ? tier.priceYearly ?? 0 : tier.priceMonthly ?? 0;
                const monthlyEquiv =
                  yearly && tier.priceYearly != null
                    ? Math.round(tier.priceYearly / 12)
                    : tier.priceMonthly ?? 0;
                const show = yearly ? monthlyEquiv : base;
                priceLabel = `${currency}${show}${yearly ? period : period}`;
              } else {
                priceLabel = loc(tier.customLabel as L | undefined, locale) || "—";
              }

              return (
                <div
                  key={tier.id}
                  className={`relative flex flex-col rounded-2xl border bg-white p-6 shadow-sm dark:bg-zinc-950 ${
                    tier.highlighted
                      ? "border-[var(--ds-color-accent)] ring-2 ring-[var(--ds-color-accent)]/30"
                      : "border-[#E2E8F0] dark:border-slate-700"
                  }`}
                  aria-current={tier.highlighted ? "true" : undefined}
                >
                  {tier.badge && loc(tier.badge as L, locale) ? (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[var(--ds-color-accent)] px-3 py-0.5 text-xs font-bold text-[var(--ds-color-accent-fg)]">
                      {loc(tier.badge as L, locale)}
                    </span>
                  ) : null}
                  <h3 className="text-lg font-bold text-[var(--color-primary)] dark:text-white">
                    {loc(tier.name as L, locale)}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                    {loc(tier.description as L, locale)}
                  </p>
                  <p className="mt-4 text-3xl font-bold tabular-nums text-[var(--color-primary)] dark:text-white">
                    {priceLabel}
                  </p>
                  {yearly && !isCustom ? (
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {locale === "en"
                        ? "Billed annually"
                        : locale === "ru"
                          ? "Оплата за год"
                          : "İllik ödəniş"}
                    </p>
                  ) : null}
                  <ul className="mt-6 flex flex-1 flex-col gap-2 text-sm">
                    {(tier.features as FeatureRow[]).map((f, i) => (
                      <li key={i} className="flex gap-2">
                        <span className={f.included ? "text-emerald-600" : "text-slate-300"}>
                          {f.included ? "✓" : "✗"}
                        </span>
                        <span
                          className={
                            f.included
                              ? "text-[var(--color-text)]"
                              : "text-[var(--color-text-muted)] line-through"
                          }
                        >
                          {locFeat(f, locale)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={href}
                    className={`mi-btn mt-6 block w-full rounded-xl py-3 text-center text-sm font-semibold transition ${
                      tier.highlighted
                        ? "bg-[var(--ds-color-accent)] text-[var(--ds-color-accent-fg)]"
                        : "border-2 border-[#E2E8F0] text-[var(--color-primary)] dark:border-slate-600 dark:text-white"
                    }`}
                  >
                    {loc(tier.cta as L, locale)}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
