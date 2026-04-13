import { cn } from "@/lib/cn";

import { Skeleton } from "./Skeleton";

export function FormSkeleton({
  className,
  fields = 6,
  showSubmit = true,
}: {
  className?: string;
  fields?: number;
  showSubmit?: boolean;
}) {
  return (
    <div className={cn("space-y-5", className)} aria-busy="true">
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton variant="rect" className="h-3 w-28" height={12} />
          <Skeleton variant="rect" className="h-10 w-full" height={40} />
        </div>
      ))}
      {showSubmit ? (
        <Skeleton variant="rect" className="mt-2 h-10 w-32" height={40} />
      ) : null}
    </div>
  );
}
