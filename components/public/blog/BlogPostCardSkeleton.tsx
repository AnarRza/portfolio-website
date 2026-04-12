/**
 * @file BlogPostCardSkeleton.tsx
 * @description Skeleton placeholder for blog cards (no spinner).
 */

"use client";

import { cn } from "@/lib/cn";

export function BlogPostCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] dark:border-white/10 dark:bg-white/[0.06]",
        className,
      )}
      aria-hidden
    >
      <div className="aspect-[16/9] w-full animate-pulse bg-gradient-to-br from-[var(--color-border)] to-transparent dark:from-white/10 motion-reduce:animate-none" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="h-3 w-40 animate-pulse rounded bg-[var(--color-border)] dark:bg-white/10 motion-reduce:animate-none" />
        <div className="h-5 w-[90%] animate-pulse rounded bg-[var(--color-border)] dark:bg-white/10 motion-reduce:animate-none" />
        <div className="h-3 w-full animate-pulse rounded bg-[var(--color-border)] dark:bg-white/10 motion-reduce:animate-none" />
        <div className="h-3 w-full animate-pulse rounded bg-[var(--color-border)] dark:bg-white/10 motion-reduce:animate-none" />
        <div className="mt-auto flex items-center gap-3 border-t border-[var(--color-border)] pt-4 dark:border-white/10">
          <div className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-[var(--color-border)] dark:bg-white/10 motion-reduce:animate-none" />
          <div className="h-3 flex-1 animate-pulse rounded bg-[var(--color-border)] dark:bg-white/10 motion-reduce:animate-none" />
        </div>
      </div>
    </div>
  );
}
