import { cn } from "@/lib/cn";

import { Skeleton } from "./Skeleton";

const WIDTH_CLASSES = ["w-full", "w-[92%]", "w-[88%]", "w-[95%]", "w-[70%]", "w-[84%]"];

export function TableSkeleton({
  className,
  rows = 6,
  cols = 5,
}: {
  className?: string;
  rows?: number;
  cols?: number;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] dark:border-white/10",
        className,
      )}
      aria-busy="true"
    >
      <table className="w-full table-fixed border-collapse text-left" role="presentation">
        <thead>
          <tr className="border-b border-[var(--color-border)] bg-[var(--ds-color-bg-muted)] dark:border-white/10 dark:bg-white/5">
            {Array.from({ length: cols }).map((_, c) => (
              <th key={c} className="px-3 py-3">
                <Skeleton variant="rect" className="h-3 w-20" height={12} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, r) => (
            <tr
              key={r}
              className={cn(
                "border-b border-[var(--color-border)] dark:border-white/10",
                r % 2 === 1 ? "bg-[var(--ds-color-bg-muted)]/50 dark:bg-white/[0.03]" : "",
              )}
            >
              {Array.from({ length: cols }).map((_, c) => (
                <td key={c} className="px-3 py-3 align-middle">
                  <Skeleton
                    variant="rect"
                    className={cn("h-4", WIDTH_CLASSES[(r + c) % WIDTH_CLASSES.length])}
                    height={16}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
