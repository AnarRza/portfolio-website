// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Cards group related UI (pricing, stats, settings sections) — elevation communicates hierarchy vs flat lists.
// ⚡ DESIGN DECISION: `glass` uses blur + translucent bg for hero overlays later; default is warm elevated surface.
// 🔄 ALTERNATIVES: Borderless stacks (rejected: weak scannability on long admin pages).
// ♿ ACCESSIBILITY: Optional `as` article/section for landmark semantics when card is a standalone content block.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { type HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/cn";

export type CardVariant = "default" | "bordered" | "elevated" | "glass";

const cardVariants: Record<CardVariant, string> = {
  default: "bg-elevated border border-border",
  bordered: "bg-transparent border border-border",
  elevated: "bg-elevated border border-border shadow-ds-lg",
  glass:
    "border border-white/10 bg-white/60 shadow-ds-md backdrop-blur-md dark:border-white/5 dark:bg-black/30",
};

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
}

/**
 * @pattern Compound components (`CardHeader` / `CardContent`) — flexible composition without prop explosion.
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { className, variant = "default", ...props },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn(
        "rounded-ds-xl p-6 transition-shadow duration-base",
        cardVariants[variant],
        className
      )}
      {...props}
    />
  );
});

export const CardHeader = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(function CardHeader({ className, ...props }, ref) {
  return (
    <div
      ref={ref}
      className={cn("mb-4 flex flex-col gap-1", className)}
      {...props}
    />
  );
});

export const CardTitle = forwardRef<
  HTMLHeadingElement,
  HTMLAttributes<HTMLHeadingElement>
>(function CardTitle({ className, ...props }, ref) {
  return (
    <h3
      ref={ref}
      className={cn("ds-text-h5 text-foreground", className)}
      {...props}
    />
  );
});

export const CardDescription = forwardRef<
  HTMLParagraphElement,
  HTMLAttributes<HTMLParagraphElement>
>(function CardDescription({ className, ...props }, ref) {
  return (
    <p ref={ref} className={cn("ds-text-caption", className)} {...props} />
  );
});

export const CardContent = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(function CardContent({ className, ...props }, ref) {
  return <div ref={ref} className={cn("", className)} {...props} />;
});

export const CardFooter = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(function CardFooter({ className, ...props }, ref) {
  return (
    <div
      ref={ref}
      className={cn("mt-6 flex flex-wrap items-center gap-2", className)}
      {...props}
    />
  );
});
