/**
 * @file CaseStudyCard.tsx
 * @description Public marketing card for a single case study in grids.
 */

"use client";

import Image from "next/image";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { SITE_LINKS } from "@/lib/utils/links";
import { isRemoteHttpSrc } from "@/lib/image/remote-src";
import type { PublicCaseStudyCard } from "@/lib/services/case-study.service";

type Props = {
  locale: string;
  card: PublicCaseStudyCard;
  ctaLabel: string;
};

function initialsFromTitle(title: string): string {
  const parts = title.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CS";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return (parts[0]![0]! + parts[1]![0]!).toUpperCase();
}

export function CaseStudyCard({ locale: _locale, card, ctaLabel }: Props) {
  const industryShort =
    card.industry.length > 28 ? `${card.industry.slice(0, 26)}…` : card.industry;

  return (
    <Link
      href={`${SITE_LINKS.caseStudies}/${card.slug}`}
      className={cn(
        "group cs-grid-card flex flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm transition-[transform,box-shadow] duration-300 ease-out",
        "motion-safe:hover:-translate-y-2 motion-safe:hover:shadow-xl",
        "dark:border-white/10 dark:bg-white/[0.05] dark:shadow-none dark:backdrop-blur-md dark:motion-safe:hover:shadow-[0_24px_48px_rgba(0,0,0,0.45)]",
      )}
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden">
        {card.coverImage ? (
          <Image
            src={card.coverImage}
            alt=""
            fill
            className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:scale-[1.05]"
            sizes="(max-width:768px) 100vw, (max-width:1280px) 50vw, 33vw"
            unoptimized={isRemoteHttpSrc(card.coverImage)}
          />
        ) : (
          <div
            className="flex h-full min-h-[160px] items-center justify-center bg-gradient-to-br from-[var(--color-accent)] via-[var(--color-accent-hover)] to-[var(--color-primary)] text-[var(--ds-color-accent-fg)]"
            aria-hidden
          >
            <span className="font-heading text-[clamp(2rem,5vw,3rem)] font-bold tracking-tight opacity-95">
              {initialsFromTitle(card.title)}
            </span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[2] flex items-start justify-between gap-2 p-3">
          <span className="max-w-[55%] truncate rounded-full border border-white/20 bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--color-primary)] shadow-sm dark:border-white/10 dark:bg-[#0a0f1e]/90 dark:text-[var(--color-text)]">
            {card.client || "—"}
          </span>
          {card.industry ? (
            <span className="max-w-[42%] truncate rounded-full border border-white/15 bg-[#0a0f1e]/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm dark:bg-white/10 dark:text-[var(--color-text)]">
              {industryShort}
            </span>
          ) : null}
        </div>

        <div
          className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center bg-gradient-to-t from-[var(--color-primary)]/95 via-[var(--color-primary)]/50 to-transparent opacity-0 transition-opacity duration-300 motion-reduce:transition-none group-hover:opacity-100 dark:from-[#020617]/95 dark:via-[#020617]/45"
          aria-hidden
        >
          <span className="rounded-full border border-white/35 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md">
            {ctaLabel}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3
          className="line-clamp-2 font-heading font-bold text-[var(--color-text)]"
          style={{ fontSize: "clamp(1rem, 1.8vw, 1.125rem)" }}
        >
          {card.title}
        </h3>
        <p
          className="mt-2 line-clamp-3 text-[var(--color-text-muted)]"
          style={{ fontSize: "clamp(0.8125rem, 1.25vw, 0.875rem)" }}
        >
          {card.summary}
        </p>

        {card.metricsPreview.length ? (
          <>
            <div className="my-4 h-px w-full bg-[var(--color-border)] dark:bg-white/10" aria-hidden />
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {card.metricsPreview.map((m, i) => (
                <li key={`${m.value}-${i}`} className="min-w-[3.5rem]">
                  <div className="text-lg font-bold tabular-nums text-[var(--color-accent)]">
                    {m.value}
                    {m.suffix ? <span className="text-sm font-semibold">{m.suffix}</span> : null}
                  </div>
                  <div className="line-clamp-2 text-[clamp(0.65rem,1vw,0.75rem)] text-[var(--color-text-muted)]">
                    {m.label}
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-1.5">
          {card.services.slice(0, 5).map((s) => (
            <span
              key={s}
              className="rounded-full bg-[var(--color-text-muted)]/10 px-2 py-0.5 text-[10px] font-medium text-[var(--color-text-muted)] dark:bg-white/10"
            >
              {s}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
