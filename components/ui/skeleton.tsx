// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Perceived performance — skeletons preserve layout and teach users “content is coming” vs blank flashes.
// ⚡ DESIGN DECISION: Pulse animation on muted surface; shapes cover text, media, and card shells.
// 🔄 ALTERNATIVES: Spinner-only loading (rejected: worse CLS + orientation loss).
// ♿ ACCESSIBILITY: `aria-busy` on parent regions; skeleton nodes are `aria-hidden` when decorative.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { type HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type SkeletonShape = "text" | "circle" | "rect" | "card";

const shapeClass: Record<SkeletonShape, string> = {
  text: "h-4 w-full rounded-ds",
  circle: "rounded-full aspect-square",
  rect: "rounded-ds-lg min-h-[120px] w-full",
  card: "rounded-ds-xl min-h-[200px] w-full",
};

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  shape?: SkeletonShape;
}

/**
 * @pattern Presentational only — parent controls layout width (e.g. `w-24` on circle).
 */
export function Skeleton({
  className,
  shape = "text",
  ...props
}: SkeletonProps) {
  return (
    <div
      className={cn(
        "animate-pulse bg-border/60 dark:bg-border/40",
        shapeClass[shape],
        className
      )}
      aria-hidden
      {...props}
    />
  );
}
