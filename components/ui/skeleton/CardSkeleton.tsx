import { cn } from "@/lib/cn";

import { Skeleton } from "./Skeleton";

export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] dark:border-white/10",
        className,
      )}
      aria-hidden
    >
      <Skeleton variant="rect" className="aspect-video w-full rounded-none" animate />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <Skeleton variant="text" lines={2} className="gap-2" />
        <div className="flex flex-col gap-2">
          <Skeleton variant="text" className="w-full" />
          <Skeleton variant="text" className="w-full" />
          <Skeleton variant="text" className="w-3/5" />
        </div>
        <div className="mt-auto flex items-center gap-3 pt-2">
          <Skeleton variant="circle" className="h-10 w-10" />
          <Skeleton variant="rect" className="h-4 flex-1 max-w-[140px]" height={16} />
        </div>
      </div>
    </div>
  );
}
