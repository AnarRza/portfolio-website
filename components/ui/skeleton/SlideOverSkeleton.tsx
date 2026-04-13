import { cn } from "@/lib/cn";

import { Skeleton } from "./Skeleton";

export function SlideOverSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("space-y-6 p-6", className)} aria-busy="true">
      <Skeleton variant="rect" className="h-8 w-3/5 max-w-xs" height={32} />
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton variant="rect" className="h-3 w-24" height={12} />
          <Skeleton variant="rect" className="h-10 w-full" height={40} />
        </div>
      ))}
      <div className="space-y-2">
        <Skeleton variant="rect" className="h-3 w-20" height={12} />
        <Skeleton variant="rect" className="h-32 w-full" height={128} />
      </div>
    </div>
  );
}
