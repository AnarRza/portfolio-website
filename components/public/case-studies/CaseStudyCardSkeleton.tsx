/**
 * @file CaseStudyCardSkeleton.tsx
 * @description Loading placeholder for case study cards (no spinner).
 */

"use client";

import { cn } from "@/lib/cn";

export function CaseStudyCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] dark:border-white/10 dark:bg-white/[0.06]",
        className,
      )}
      aria-hidden
    >
      <div className="aspect-[16/9] w-full animate-pulse bg-gradient-to-br from-[var(--color-border)] to-transparent dark:from-white/10 dark:to-transparent motion-reduce:animate-none" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex justify-between gap-2">
          <div className="h-6 w-24 animate-pulse rounded-full bg-[var(--color-border)] dark:bg-white/10 motion-reduce:animate-none" />
          <div className="h-6 w-14 animate-pulse rounded-full bg-[var(--color-border)] dark:bg-white/10 motion-reduce:animate-none" />
        </div>
        <div className="h-5 w-[85%] max-w-[90%] animate-pulse rounded bg-[var(--color-border)] dark:bg-white/10 motion-reduce:animate-none" />
        <div className="h-4 w-full animate-pulse rounded bg-[var(--color-border)] dark:bg-white/10 motion-reduce:animate-none" />
        <div className="h-4 w-full animate-pulse rounded bg-[var(--color-border)] dark:bg-white/10 motion-reduce:animate-none" />
        <div className="mt-2 h-px w-full bg-[var(--color-border)] dark:bg-white/10" />
        <div className="flex gap-4">
          <div className="h-10 w-16 animate-pulse rounded bg-[var(--color-border)] dark:bg-white/10 motion-reduce:animate-none" />
          <div className="h-10 w-16 animate-pulse rounded bg-[var(--color-border)] dark:bg-white/10 motion-reduce:animate-none" />
        </div>
      </div>
    </div>
  );
}
