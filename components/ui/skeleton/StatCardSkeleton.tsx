import { cn } from "@/lib/cn";

import { Skeleton } from "./Skeleton";

export function StatCardSkeleton({
  className,
  cards = 4,
}: {
  className?: string;
  /** Number of stat cards in the grid */
  cards?: number;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-4 lg:grid-cols-4",
        cards === 3 && "lg:grid-cols-3",
        className,
      )}
      aria-busy="true"
    >
      {Array.from({ length: cards }).map((_, i) => (
        <div
          key={i}
          className="relative overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 dark:border-white/10"
        >
          <Skeleton variant="rect" className="mb-3 h-4 w-24" height={16} />
          <Skeleton variant="rect" className="mb-2 h-8 w-16" height={32} />
          <Skeleton variant="rect" className="h-3 w-20" height={12} />
        </div>
      ))}
    </div>
  );
}
