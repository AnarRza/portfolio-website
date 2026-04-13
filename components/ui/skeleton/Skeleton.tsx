import { type CSSProperties, type HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

export type SkeletonVariant = "text" | "rect" | "circle" | "card";

const variantBase: Record<SkeletonVariant, string> = {
  text: "h-4 w-full rounded-md",
  circle: "rounded-full aspect-square shrink-0",
  rect: "w-full rounded-xl",
  card: "w-full rounded-2xl min-h-[200px]",
};

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  className?: string;
  variant?: SkeletonVariant;
  width?: string | number;
  height?: string | number;
  /** Used when `variant` is `"text"`: number of lines (each is a row). */
  lines?: number;
  /** When false, no motion (static placeholder). */
  animate?: boolean;
}

function sizeToCss(
  width?: string | number,
  height?: string | number,
): CSSProperties | undefined {
  const style: CSSProperties = {};
  if (width !== undefined) {
    style.width = typeof width === "number" ? `${width}px` : width;
  }
  if (height !== undefined) {
    style.height = typeof height === "number" ? `${height}px` : height;
  }
  return Object.keys(style).length ? style : undefined;
}

function ShimmerLayer({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div
      className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-gray-100/90 to-transparent motion-reduce:hidden dark:via-white/12 motion-safe:animate-shimmer"
      aria-hidden
    />
  );
}


export function Skeleton({
  className,
  variant = "text",
  width,
  height,
  lines = 1,
  animate = true,
  style,
  ...props
}: SkeletonProps) {
  const dim = sizeToCss(width, height);

  const barClass = cn(
    "relative overflow-hidden bg-gray-200 dark:bg-gray-700",
    animate && "motion-reduce:animate-pulse",
  );

  const dataAttrs = animate ? { "data-skeleton": "1" as const } : {};

  if (variant === "text" && lines > 1) {
    return (
      <div
        className={cn("flex w-full flex-col gap-2", className)}
        aria-hidden
        {...props}
      >
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={cn(barClass, variantBase.text, i === lines - 1 ? "w-4/5" : "w-full")}
            style={i === 0 ? dim : undefined}
            {...dataAttrs}
          >
            <ShimmerLayer active={animate} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className={cn(barClass, variantBase[variant], className)}
      style={{ ...dim, ...style }}
      aria-hidden
      {...props}
      {...dataAttrs}
    >
      <ShimmerLayer active={animate} />
    </div>
  );
}

/** @deprecated Use `variant` instead */
export type SkeletonShape = SkeletonVariant;
