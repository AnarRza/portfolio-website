import { cn } from "@/lib/cn";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Blog index card placeholder (cover, tag, title, excerpt, author).
 */
export function BlogCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] dark:border-white/10 dark:bg-white/[0.06]",
        className,
      )}
      aria-hidden
    >
      <Skeleton variant="rect" className="aspect-video w-full rounded-none" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <Skeleton variant="rect" className="h-5 w-16 rounded-full" height={20} />
        <Skeleton variant="text" lines={2} className="gap-2" />
        <Skeleton variant="text" lines={3} className="gap-2" />
        <div className="mt-auto flex items-center gap-3 border-t border-[var(--color-border)] pt-4 dark:border-white/10">
          <Skeleton variant="circle" className="h-9 w-9" />
          <Skeleton variant="rect" className="h-3 flex-1 max-w-[160px]" height={12} />
        </div>
      </div>
    </div>
  );
}
