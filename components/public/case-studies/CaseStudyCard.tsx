/**
 * @file CaseStudyCard.tsx
 * @description Public marketing card for a single case study in grids.
 *
 * WHY: Shared between homepage featured rail and `/case-studies` index.
 * HOW: `next/image` cover + hover overlay CTA; metrics preview capped at three.
 * ALTERNATIVES: Video cover (rejected: not in data model).
 *
 * @dependencies next/image, next/link
 * @sideEffects none
 */

"use client";

import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/cn";
import type { PublicCaseStudyCard } from "@/lib/services/case-study.service";

type Props = {
  locale: string;
  card: PublicCaseStudyCard;
  ctaLabel: string;
};

export function CaseStudyCard({ locale, card, ctaLabel }: Props) {
  return (
    <Link
      href={`/${locale}/case-studies/${card.slug}`}
      className={cn(
        "group cs-grid-card flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white/90 shadow-sm backdrop-blur-sm transition-[transform,box-shadow] duration-300 ease-out",
        "hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(0,0,0,0.12)]",
        "dark:border-slate-700 dark:bg-zinc-900/70 dark:shadow-none dark:hover:shadow-[0_20px_40px_rgba(0,0,0,0.35)]",
      )}
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden">
        {card.coverImage ? (
          <Image
            src={card.coverImage}
            alt={card.title}
            fill
            className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out group-hover:scale-105"
            sizes="(max-width:768px) 100vw, 33vw"
            unoptimized={!card.coverImage.includes("http")}
          />
        ) : (
          <div className="flex h-full min-h-[160px] items-center justify-center bg-slate-100 text-slate-500 dark:bg-zinc-800">
            Case study
          </div>
        )}
        <span className="absolute left-3 top-3 z-[2] rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--color-accent)] shadow-sm dark:bg-zinc-900/95">
          {card.client || "—"}
        </span>
        <div
          className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center bg-gradient-to-t from-[#0a0f1e]/95 via-[#0a0f1e]/55 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none"
          aria-hidden
        >
          <span className="rounded-full border border-white/35 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md">
            {ctaLabel}
          </span>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-lg font-bold text-[var(--color-primary)] dark:text-white">
          {card.title}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm text-[var(--color-text-muted)]">
          {card.summary}
        </p>
        <div className="mt-3 flex flex-wrap gap-1">
          {card.services.slice(0, 4).map((s) => (
            <span
              key={s}
              className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary"
            >
              {s}
            </span>
          ))}
        </div>
        {card.metricsPreview.length ? (
          <ul className="mt-4 flex flex-wrap gap-4 border-t border-border pt-3 text-sm">
            {card.metricsPreview.map((m, i) => (
              <li key={`${m.value}-${i}`} className="min-w-[4rem]">
                <div className="text-lg font-bold tabular-nums text-[var(--color-accent)]">
                  {m.value}
                  {m.suffix ? (
                    <span className="text-sm">{m.suffix}</span>
                  ) : null}
                </div>
                <div className="line-clamp-2 text-xs text-muted">{m.label}</div>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </Link>
  );
}
