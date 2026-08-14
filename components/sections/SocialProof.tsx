"use client";

import Image from "next/image";
import { useLocale } from "next-intl";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

import { Link } from "@/i18n/navigation";
import type { TrustedSectionPublicPayload } from "@/lib/services/trusted-company.service";

type Locale = "az" | "en" | "ru";
type TriLang = { az: string; en: string; ru: string };
type Company = TrustedSectionPublicPayload["companies"][number];
/** Admin preview only — forces one breakpoint's layout regardless of the real
 * viewport, since `@media` queries can't be triggered by resizing a `<div>`.
 * Never passed on the public site, where responsiveness stays pure-CSS. */
type ForceDevice = "mobile" | "desktop" | undefined;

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
  forceDevice,
}: {
  company: Company;
  locale: Locale;
  grayscale: boolean;
  forceDevice: ForceDevice;
}) {
  const [broken, setBroken] = useState(false);
  const name = pick(company.name, locale);
  const alt = pick(company.altText, locale);
  const src = company.logoLight;
  const remote = /^https?:\/\//i.test(src);

  // 32px/110px on mobile, 44px/142px on desktop (spec-fixed, not admin-configurable).
  const boxSize =
    forceDevice === "desktop"
      ? "h-11"
      : forceDevice === "mobile"
        ? "h-8"
        : "h-8 lg:h-11";

  const img = broken ? (
    <span className="text-sm font-semibold text-[var(--color-text-muted)]">
      {name}
    </span>
  ) : (
    <>
      <Image
        src={company.logoLight}
        alt={alt}
        width={142}
        height={44}
        unoptimized={remote}
        onError={() => setBroken(true)}
        className={`trusted-logo-img dark:hidden ${
          grayscale ? "grayscale opacity-55 group-hover:grayscale-0 group-hover:opacity-100" : ""
        }`}
      />
      {company.logoDark ? (
        <Image
          src={company.logoDark}
          alt={alt}
          width={142}
          height={44}
          unoptimized={/^https?:\/\//i.test(company.logoDark)}
          onError={() => setBroken(true)}
          className={`trusted-logo-img hidden dark:block ${
            grayscale ? "grayscale opacity-55 group-hover:grayscale-0 group-hover:opacity-100" : ""
          }`}
        />
      ) : null}
    </>
  );

  const inner = (
    <div className={`trusted-logo-box group flex ${boxSize} w-[142px] shrink-0 items-center justify-center`}>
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
  forceDevice,
}: {
  companies: Company[];
  locale: Locale;
  grayscale: boolean;
  perRowDesktop: number;
  perRowTablet: number;
  perRowMobile: number;
  forceDevice: ForceDevice;
}) {
  const styleId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const forcedCols =
    forceDevice === "desktop" ? perRowDesktop : forceDevice === "mobile" ? perRowMobile : null;
  return (
    <>
      <style>{`
        .trusted-grid-${styleId} {
          display: grid;
          grid-template-columns: repeat(${forcedCols ?? perRowMobile}, minmax(0, 1fr));
          justify-items: center;
        }
        ${
          forcedCols === null
            ? `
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
        `
            : ""
        }
      `}</style>
      <div className={`trusted-grid-${styleId} gap-x-2 gap-y-8`}>
        {companies.map((c) => (
          <CompanyLogo
            key={c.id}
            company={c}
            locale={locale}
            grayscale={grayscale}
            forceDevice={forceDevice}
          />
        ))}
      </div>
    </>
  );
}

/** Non-scrolling fallback: `prefers-reduced-motion`, or a marquee whose single
 * (non-duplicated) set is narrower than its own container — in that case
 * `translateX(-50%)` would show a gap instead of looping seamlessly. */
function TrustedStaticRow({
  companies,
  locale,
  grayscale,
  forceDevice,
}: {
  companies: Company[];
  locale: Locale;
  grayscale: boolean;
  forceDevice: ForceDevice;
}) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-6">
      {companies.map((c) => (
        <CompanyLogo
          key={c.id}
          company={c}
          locale={locale}
          grayscale={grayscale}
          forceDevice={forceDevice}
        />
      ))}
    </div>
  );
}

// Same speed setting reads as visually slower on a narrow track, so the mobile
// duration is derived from the desktop value at a fixed 22/28 ratio (spec
// defaults) rather than adding a second admin-configurable speed field.
const MOBILE_DURATION_RATIO = 22 / 28;

function TrustedMarquee({
  companies,
  locale,
  grayscale,
  speedSeconds,
  direction,
  pauseOnHover,
  forceDevice,
}: {
  companies: Company[];
  locale: Locale;
  grayscale: boolean;
  speedSeconds: number;
  direction: "LEFT" | "RIGHT";
  pauseOnHover: boolean;
  forceDevice: ForceDevice;
}) {
  const styleId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const clipRef = useRef<HTMLDivElement>(null);
  const singleSetRef = useRef<HTMLDivElement>(null);
  // DÜZƏLİŞ 7: if one (non-duplicated) set of logos is narrower than the
  // visible strip, `translateX(-50%)` leaves a gap before the loop restarts.
  // Measure on mount/resize and fall back to a static centered row instead of
  // guessing from the logo count.
  const [tooNarrow, setTooNarrow] = useState(false);

  useEffect(() => {
    const clipEl = clipRef.current;
    const setEl = singleSetRef.current;
    if (!clipEl || !setEl) return;
    const check = () => {
      setTooNarrow(setEl.scrollWidth < clipEl.clientWidth);
    };
    check();
    const ro = new ResizeObserver(check);
    ro.observe(clipEl);
    ro.observe(setEl);
    return () => ro.disconnect();
  }, [companies.length]);

  const mobileDuration = Math.max(5, Math.round(speedSeconds * MOBILE_DURATION_RATIO));
  const duration = forceDevice === "desktop" ? speedSeconds : mobileDuration;

  const mobileMask = "linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)";
  const desktopMask = "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)";
  const mask = forceDevice === "desktop" ? desktopMask : mobileMask;

  if (tooNarrow) {
    return (
      <div ref={clipRef}>
        <div ref={singleSetRef} style={{ position: "absolute", visibility: "hidden", pointerEvents: "none" }}>
          <div className="flex items-center gap-0">
            {companies.map((c) => (
              <CompanyLogo key={c.id} company={c} locale={locale} grayscale={grayscale} forceDevice={forceDevice} />
            ))}
          </div>
        </div>
        <TrustedStaticRow
          companies={companies}
          locale={locale}
          grayscale={grayscale}
          forceDevice={forceDevice}
        />
      </div>
    );
  }

  return (
    <>
      <style>{`
        .trusted-marquee-clip.trusted-marquee-clip-${styleId} {
          mask-image: ${mask};
          -webkit-mask-image: ${mask};
        }
        .trusted-marquee-track.trusted-marquee-track-${styleId} {
          --trusted-marquee-duration: ${duration}s;
          flex-wrap: nowrap;
          gap: 0;
        }
        ${
          forceDevice
            ? ""
            : `
        @media (min-width: 1024px) {
          .trusted-marquee-clip.trusted-marquee-clip-${styleId} {
            mask-image: ${desktopMask};
            -webkit-mask-image: ${desktopMask};
          }
          .trusted-marquee-track.trusted-marquee-track-${styleId} {
            --trusted-marquee-duration: ${speedSeconds}s;
          }
        }
        `
        }
      `}</style>
      <div
        ref={clipRef}
        className={`trusted-marquee-clip trusted-marquee-clip-${styleId} ${pauseOnHover ? "trusted-marquee-clip--pausable" : ""}`}
      >
        <div
          className={`trusted-marquee-track trusted-marquee-track-${styleId} ${direction === "RIGHT" ? "trusted-marquee-track--right" : ""}`}
        >
          <div ref={singleSetRef} className="flex shrink-0 items-center gap-0">
            {companies.map((c) => (
              <CompanyLogo key={`${c.id}-a`} company={c} locale={locale} grayscale={grayscale} forceDevice={forceDevice} />
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-0" aria-hidden>
            {companies.map((c) => (
              <CompanyLogo key={`${c.id}-b`} company={c} locale={locale} grayscale={grayscale} forceDevice={forceDevice} />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

export default function SocialProof({
  data,
  forceDevice,
}: {
  data: TrustedSectionPublicPayload;
  forceDevice?: "mobile" | "desktop";
}) {
  const locale = useLocale() as Locale;
  const prefersReducedMotion = useReducedMotion();
  const shellId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { settings, companies } = data;

  if (!settings.isSectionVisible || companies.length === 0) {
    return null;
  }

  // DÜZƏLİŞ 5: title is 100% admin-authored, no auto "N+ companies" template.
  // The count is an optional suffix, shown only when explicitly enabled and
  // the active count clears the configured floor.
  const titleRaw = pick(
    { az: settings.titleAz, en: settings.titleEn ?? "", ru: settings.titleRu ?? "" },
    locale,
  );
  const showCountSuffix = settings.showCount && companies.length >= settings.minCountForCount;
  const headline = showCountSuffix ? `${titleRaw} ${companies.length}+`.trim() : titleRaw;
  const subtitle = pick(
    {
      az: settings.subtitleAz ?? "",
      en: settings.subtitleEn ?? "",
      ru: settings.subtitleRu ?? "",
    },
    locale,
  );

  // DÜZƏLİŞ 1: displayMode is the admin's explicit choice — no silent
  // "auto-grid under N logos" override. Reduced motion (or a marquee set too
  // narrow to loop, checked live inside TrustedMarquee) falls back to a
  // static row, never to the admin's GRID column settings.
  const wantsMarquee = settings.displayMode === "MARQUEE";
  const forceStatic = forceDevice ? false : prefersReducedMotion;

  const mobileBand = settings.containerStyleMobile === "BAND";
  const desktopBand = settings.containerStyleDesktop === "BAND";
  const desktopSide = settings.headingPositionDesktop === "SIDE";

  const mobileShellCss = mobileBand
    ? `background: var(--ds-color-bg-elevated); border-radius: 12px; padding: 22px 0 20px; margin-left: 16px; margin-right: 16px;`
    : `background: transparent; padding: 0; margin-left: 0; margin-right: 0;`;
  const desktopShellCss = `
    ${desktopSide ? "align-items: stretch; min-height: 76px;" : "align-items: center;"}
    flex-direction: ${desktopSide ? "row" : "column"};
    text-align: ${desktopSide ? "left" : "center"};
    ${
      desktopBand
        ? `background: var(--ds-color-bg-elevated); border-radius: 12px; padding: 22px 24px;`
        : `background: transparent; padding: 0;`
    }
  `;
  const desktopLabelCss = `
    font-size: 12px;
    letter-spacing: 0.12em;
    margin-bottom: ${desktopSide ? "0" : "18px"};
    justify-content: ${desktopSide ? "flex-start" : "center"};
    ${
      desktopSide
        ? `flex: none; width: clamp(132px, 14vw, 180px); border-right: 0.5px solid var(--ds-color-border); padding-right: 22px;`
        : ""
    }
  `;
  const desktopContentCss = desktopSide
    ? `flex: 1; min-width: 0; padding-left: 22px; justify-content: flex-start;`
    : "";

  return (
    <section
      className={`bg-white dark:bg-zinc-950 ${forceDevice === "desktop" ? "py-16" : forceDevice === "mobile" ? "py-8" : "py-8 lg:py-16"}`}
      aria-label={headline || undefined}
    >
      <div className="section-padding-x mx-auto max-w-6xl">
        <style>{`
          .trusted-wrap-${shellId} {
            display: flex;
            flex-direction: column;
            align-items: center;
            text-align: center;
            ${mobileShellCss}
          }
          .trusted-label-${shellId} {
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 11px;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            color: var(--color-text-muted);
            margin-bottom: 18px;
            line-height: 1.5;
          }
          .trusted-content-${shellId} {
            width: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          ${
            forceDevice === "desktop"
              ? `
          .trusted-wrap-${shellId} { ${desktopShellCss} }
          .trusted-label-${shellId} { ${desktopLabelCss} }
          .trusted-content-${shellId} { ${desktopContentCss} }
          `
              : forceDevice === "mobile"
                ? ""
                : `
          @media (min-width: 1024px) {
            .trusted-wrap-${shellId} { ${desktopShellCss} }
            .trusted-label-${shellId} { ${desktopLabelCss} }
            .trusted-content-${shellId} {
              /* Required: a flex child's min-width is auto by default and won't
                 shrink below its content size, so the marquee track (width:
                 max-content) would push this column past 100% and the mask
                 fade would render past the actual visible edge. */
              ${desktopContentCss}
            }
          }
          `
          }
        `}</style>
        <div className={`trusted-wrap-${shellId}`}>
          {headline || subtitle ? (
            <p className={`trusted-label-${shellId}`}>
              <span>
                {headline}
                {subtitle ? (
                  <>
                    <br />
                    <span className="normal-case tracking-normal opacity-80">{subtitle}</span>
                  </>
                ) : null}
              </span>
            </p>
          ) : null}
          <div className={`trusted-content-${shellId}`}>
            {settings.displayMode === "GRID" ? (
              <TrustedGrid
                companies={companies}
                locale={locale}
                grayscale={settings.grayscale}
                perRowDesktop={settings.logosPerRowDesktop}
                perRowTablet={settings.logosPerRowTablet}
                perRowMobile={settings.logosPerRowMobile}
                forceDevice={forceDevice}
              />
            ) : wantsMarquee && !forceStatic ? (
              <TrustedMarquee
                companies={companies}
                locale={locale}
                grayscale={settings.grayscale}
                speedSeconds={settings.marqueeSpeed}
                direction={settings.marqueeDirection}
                pauseOnHover={settings.pauseOnHover}
                forceDevice={forceDevice}
              />
            ) : (
              <TrustedStaticRow
                companies={companies}
                locale={locale}
                grayscale={settings.grayscale}
                forceDevice={forceDevice}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
