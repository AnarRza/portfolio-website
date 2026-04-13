// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Long-running saves/uploads need deterministic feedback — indeterminate spinners feel “stuck”.
// ⚡ DESIGN DECISION: Linear uses native `<progress>`; circular uses SVG stroke-dashoffset (no canvas).
// 🔄 ALTERNATIVES: Radix Progress primitive (rejected: extra dep for Step 1).
// ♿ ACCESSIBILITY: `role="progressbar"` + `aria-valuenow` / `aria-valuetext` + `aria-busy` on linear indeterminate.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { cn } from "@/lib/cn";

export interface LinearProgressProps {
  /** 0–100; omit for indeterminate */
  value?: number;
  className?: string;
  /** Visually subtle track for dense admin rows */
  size?: "sm" | "md";
}

/**
 * @pattern Determinate vs indeterminate — parent supplies `value` when known (upload %).
 */
export function LinearProgress({ value, className, size = "md" }: LinearProgressProps) {
  const indeterminate = value === undefined;
  const h = size === "sm" ? "h-1" : "h-2";

  if (indeterminate) {
    return (
      <div
        className={cn("w-full overflow-hidden rounded-full bg-border", h, className)}
        role="progressbar"
        aria-busy
        aria-valuetext="Loading"
      >
        {/* indeterminate shimmer — translates a narrow bar across the track */}
        <div
          className={cn(
            "h-full w-1/3 rounded-full bg-accent motion-safe:animate-[ds-indeterminate_1.2s_ease-in-out_infinite] will-change-transform"
          )}
        />
      </div>
    );
  }

  const clamped = Math.min(100, Math.max(0, value));
  return (
    <progress
      className={cn(
        "ds-progress-linear w-full appearance-none overflow-hidden rounded-full bg-border [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-border [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-accent",
        h,
        className
      )}
      value={clamped}
      max={100}
      aria-valuenow={clamped}
    />
  );
}

export interface CircularProgressProps {
  value?: number;
  size?: number;
  stroke?: number;
  className?: string;
}

/**
 * @pattern SVG ring — `strokeDashoffset` maps to percent for crisp scaling on HiDPI.
 */
export function CircularProgress({
  value,
  size = 40,
  stroke = 3,
  className,
}: CircularProgressProps) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const indeterminate = value === undefined;
  const pct = indeterminate ? 0 : Math.min(100, Math.max(0, value));
  const offset = c - (pct / 100) * c;

  return (
    <svg
      width={size}
      height={size}
      className={cn(
        "text-accent",
        indeterminate
          ? "motion-safe:animate-spin motion-reduce:animate-none"
          : "-rotate-90",
        className
      )}
      role="progressbar"
      aria-busy={indeterminate ? true : undefined}
      aria-valuenow={indeterminate ? undefined : pct}
      aria-valuetext={indeterminate ? "Loading" : `${pct}%`}
    >
      <circle
        className="text-border"
        stroke="currentColor"
        strokeWidth={stroke}
        fill="none"
        cx={size / 2}
        cy={size / 2}
        r={r}
      />
      <circle
        className={cn(
          "text-accent transition-[stroke-dashoffset] duration-base ease-out",
          indeterminate && "opacity-90"
        )}
        stroke="currentColor"
        strokeWidth={stroke}
        strokeLinecap="round"
        fill="none"
        cx={size / 2}
        cy={size / 2}
        r={r}
        strokeDasharray={c}
        strokeDashoffset={indeterminate ? c * 0.7 : offset}
      />
    </svg>
  );
}
