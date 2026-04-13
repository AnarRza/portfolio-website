/**
 * @file CaseStudyCardSkeleton.tsx
 * @description Loading placeholder for case study cards (no spinner).
 */

import { cn } from "@/lib/cn";
import { Skeleton } from "@/components/ui/skeleton";

export function CaseStudyCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] dark:border-white/10 dark:bg-white/[0.06]",
        className,
      )}
      aria-hidden
    >
      <Skeleton variant="rect" className="aspect-[16/9] w-full rounded-none" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex justify-between gap-2">
          <Skeleton variant="rect" className="h-6 w-24 rounded-full" height={24} />
          <Skeleton variant="rect" className="h-6 w-14 rounded-full" height={24} />
        </div>
        <Skeleton variant="rect" className="h-5 w-[85%] max-w-[90%]" height={20} />
        <Skeleton variant="text" lines={2} className="gap-2" />
        <div className="mt-2 h-px w-full bg-[var(--color-border)] dark:bg-white/10" aria-hidden />
        <div className="flex gap-4">
          <Skeleton variant="rect" className="h-10 w-16" height={40} />
          <Skeleton variant="rect" className="h-10 w-16" height={40} />
        </div>
      </div>
    </div>
  );
}
