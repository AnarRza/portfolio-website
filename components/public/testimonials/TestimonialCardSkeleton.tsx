import { cn } from "@/lib/cn";
import { Skeleton } from "@/components/ui/skeleton";

export function TestimonialCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 dark:border-white/10 dark:bg-white/[0.06]",
        className,
      )}
      aria-hidden
    >
      <div className="flex items-start gap-3">
        <Skeleton variant="circle" className="h-12 w-12 shrink-0" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton variant="rect" className="h-4 w-40" height={16} />
          <Skeleton variant="rect" className="h-3 w-28" height={12} />
        </div>
      </div>
      <div className="flex gap-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} variant="rect" className="h-3 w-4 rounded-sm" height={12} />
        ))}
      </div>
      <Skeleton variant="text" lines={4} className="gap-2" />
    </div>
  );
}
