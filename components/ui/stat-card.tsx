// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Dashboard “at a glance” metrics reduce cognitive load vs raw tables.
// ⚡ DESIGN DECISION: Trend chip + optional sparkline — sparkline is inline SVG (no chart library).
// 🔄 ALTERNATIVES: Recharts sparkline (rejected for base UI weight; admin dashboard can use Recharts later).
// ♿ ACCESSIBILITY: `aria-label` on figure summarizing value + trend direction.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface StatCardProps {
  title: string;
  value: string | number;
  /** e.g. "+12% vs last week" */
  trendLabel?: string;
  trendDirection?: "up" | "down" | "neutral";
  /** Normalized 0–1 points for a tiny sparkline */
  sparkline?: number[];
  footer?: ReactNode;
  className?: string;
}

function Sparkline({ points }: { points: number[] }) {
  if (points.length < 2) return null;
  const w = 120;
  const h = 32;
  const max = Math.max(...points, 0.001);
  const min = Math.min(...points, 0);
  const span = max - min || 1;
  const step = w / (points.length - 1);
  const d = points
    .map((p, i) => {
      const x = i * step;
      const y = h - ((p - min) / span) * (h - 4) - 2;
      return `${i === 0 ? "M" : "L"}${x},${y}`;
    })
    .join(" ");

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      className="text-accent"
      aria-hidden
    >
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const trendColor: Record<NonNullable<StatCardProps["trendDirection"]>, string> = {
  up: "text-success",
  down: "text-danger",
  neutral: "text-subtle",
};

/**
 * @pattern Presentational card — data fetching stays in route/page (RSC or SWR).
 */
export function StatCard({
  title,
  value,
  trendLabel,
  trendDirection = "neutral",
  sparkline,
  footer,
  className,
}: StatCardProps) {
  const ariaTrend =
    trendDirection === "up"
      ? "trending up"
      : trendDirection === "down"
        ? "trending down"
        : "trend neutral";

  return (
    <Card variant="bordered" className={cn("overflow-hidden", className)}>
      <CardHeader className="flex flex-row items-start justify-between gap-3 pb-2">
        <CardTitle className="text-sm font-medium text-subtle">{title}</CardTitle>
        {sparkline && sparkline.length > 1 ? <Sparkline points={sparkline} /> : null}
      </CardHeader>
      <CardContent className="space-y-2">
        <p
          className="font-display text-3xl font-semibold tracking-tight text-foreground"
          aria-label={`${title}: ${value}. ${trendLabel ?? ariaTrend}`}
        >
          {value}
        </p>
        {trendLabel ? (
          <p className={cn("text-xs font-medium", trendColor[trendDirection])}>{trendLabel}</p>
        ) : null}
        {footer}
      </CardContent>
    </Card>
  );
}
