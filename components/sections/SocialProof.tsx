"use client";

import Image from "next/image";
import { useLocale } from "next-intl";
import { useEffect, useId, useState, type CSSProperties } from "react";

import { Link } from "@/i18n/navigation";
import type { TrustedSectionPublicPayload } from "@/lib/services/trusted-company.service";

type Locale = "az" | "en" | "ru";
type TriLang = { az: string; en: string; ru: string };
type Company = TrustedSectionPublicPayload["companies"][number];

function pick(v: TriLang, locale: Locale): string {
  return v[locale] || v.az;
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

function CompanyLogo({
  company,
  locale,
  grayscale,
}: {
  company: Company;
  locale: Locale;
  grayscale: boolean;
}) {
  const [broken, setBroken] = useState(false);
  const name = pick(company.name, locale);
  const alt = pick(company.altText, locale);
  const src = company.logoLight;
  const remote = /^https?:\/\//i.test(src);

  const img = broken ? (
    <span className="text-sm font-semibold text-[var(--color-text-muted)]">
      {name}
    </span>
  ) : (
    <>
      <Image
        src={company.logoLight}
        alt={alt}
        width={140}
        height={32}
        unoptimized={remote}
        onError={() => setBroken(true)}
        className={`h-6 w-auto max-w-[7.5rem] object-contain transition duration-200 ease-out md:h-8 md:max-w-[8.5rem] dark:hidden ${
          grayscale ? "grayscale opacity-55 group-hover:grayscale-0 group-hover:opacity-100" : ""
        }`}
      />
      {company.logoDark ? (
        <Image
          src={company.logoDark}
          alt={alt}
          width={140}
          height={32}
          unoptimized={/^https?:\/\//i.test(company.logoDark)}
          onError={() => setBroken(true)}
          className={`hidden h-6 w-auto max-w-[7.5rem] object-contain transition duration-200 ease-out dark:block md:h-8 md:max-w-[8.5rem] ${
            grayscale ? "grayscale opacity-55 group-hover:grayscale-0 group-hover:opacity-100" : ""
          }`}
        />
      ) : null}
    </>
  );

  const inner = (
    <div className="group flex h-8 shrink-0 items-center justify-center md:h-10">
      {img}
    </div>
  );

  if (company.websiteUrl) {
    const external = /^https?:\/\//i.test(company.websiteUrl);
    return (
      <Link
        href={company.websiteUrl}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer nofollow" : undefined}
        className="shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
      >
        <span className="sr-only">{name}</span>
        {inner}
      </Link>
    );
  }

  return (
    <div className="shrink-0" title={name}>
      {inner}
    </div>
  );
}

function TrustedGrid({
  companies,
  locale,
  grayscale,
  perRowDesktop,
  perRowTablet,
  perRowMobile,
}: {
  companies: Company[];
  locale: Locale;
  grayscale: boolean;
  perRowDesktop: number;
  perRowTablet: number;
  perRowMobile: number;
}) {
  const styleId = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <>
      <style>{`
        .trusted-grid-${styleId} {
          display: grid;
          grid-template-columns: repeat(${perRowMobile}, minmax(0, 1fr));
          justify-items: center;
        }
        @media (min-width: 640px) {
          .trusted-grid-${styleId} {
            grid-template-columns: repeat(${perRowTablet}, minmax(0, 1fr));
          }
        }
        @media (min-width: 1024px) {
          .trusted-grid-${styleId} {
            grid-template-columns: repeat(${perRowDesktop}, minmax(0, 1fr));
          }
        }
      `}</style>
      <div
        className={`trusted-grid-${styleId} gap-x-8 gap-y-8 md:gap-x-14 md:gap-y-10`}
      >
        {companies.map((c) => (
          <CompanyLogo key={c.id} company={c} locale={locale} grayscale={grayscale} />
        ))}
      </div>
    </>
  );
}

function TrustedMarquee({
  companies,
  locale,
  grayscale,
  speedSeconds,
  direction,
  pauseOnHover,
}: {
  companies: Company[];
  locale: Locale;
  grayscale: boolean;
  speedSeconds: number;
  direction: "LEFT" | "RIGHT";
  pauseOnHover: boolean;
}) {
  const doubled = [...companies, ...companies];
  return (
    <div
      className={`trusted-marquee-clip ${pauseOnHover ? "trusted-marquee-clip--pausable" : ""}`}
    >
      <div
        className={`trusted-marquee-track ${direction === "RIGHT" ? "trusted-marquee-track--right" : ""}`}
        style={{ "--trusted-marquee-duration": `${speedSeconds}s` } as CSSProperties}
      >
        {doubled.map((c, i) => {
          const isDuplicate = i >= companies.length;
          return (
            <div key={`${c.id}-${isDuplicate ? "b" : "a"}`} aria-hidden={isDuplicate || undefined}>
              <CompanyLogo company={c} locale={locale} grayscale={grayscale} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

const HEADLINE_FALLBACK: Record<Locale, (count: number) => string> = {
  az: (n) => `${n}+ şirkət etibar edir`,
  en: (n) => `Trusted by ${n}+ companies`,
  ru: (n) => `Нам доверяют ${n}+ компаний`,
};

export default function SocialProof({ data }: { data: TrustedSectionPublicPayload }) {
  const locale = useLocale() as Locale;
  const prefersReducedMotion = useReducedMotion();
  const { settings, companies } = data;

  if (!settings.isSectionVisible || companies.length === 0) {
    return null;
  }

  const titleRaw = pick(
    { az: settings.titleAz, en: settings.titleEn ?? "", ru: settings.titleRu ?? "" },
    locale,
  );
  const headline = titleRaw || HEADLINE_FALLBACK[locale](companies.length);
  const subtitle = pick(
    {
      az: settings.subtitleAz ?? "",
      en: settings.subtitleEn ?? "",
      ru: settings.subtitleRu ?? "",
    },
    locale,
  );

  const useGrid =
    settings.displayMode === "GRID" || companies.length < 8 || prefersReducedMotion;

  return (
    <section
      className="border-y border-[#E2E8F0] bg-[var(--color-bg)] py-10 md:py-12 dark:border-slate-800 dark:bg-zinc-950"
      aria-label={headline}
    >
      <div className="mx-auto max-w-6xl px-4 text-center">
        <p className="mb-10 text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)] md:mb-12">
          {headline}
        </p>
        {subtitle ? (
          <p className="-mt-8 mb-10 text-sm text-[var(--color-text-muted)] md:mb-12">
            {subtitle}
          </p>
        ) : null}

        {useGrid ? (
          <TrustedGrid
            companies={companies}
            locale={locale}
            grayscale={settings.grayscale}
            perRowDesktop={settings.logosPerRowDesktop}
            perRowTablet={settings.logosPerRowTablet}
            perRowMobile={settings.logosPerRowMobile}
          />
        ) : (
          <TrustedMarquee
            companies={companies}
            locale={locale}
            grayscale={settings.grayscale}
            speedSeconds={settings.marqueeSpeed}
            direction={settings.marqueeDirection}
            pauseOnHover={settings.pauseOnHover}
          />
        )}
      </div>
    </section>
  );
}
