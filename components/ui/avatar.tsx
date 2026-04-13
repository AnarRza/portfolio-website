// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Humans trust humans — avatars in testimonials and admin reduce anonymous “black box” feeling.
// ⚡ DESIGN DECISION: Initials fallback uses deterministic contrast on accent ring (not random pastel).
// 🔄 ALTERNATIVES: Always gray placeholder (rejected: feels unfinished on marketing pages).
// ♿ ACCESSIBILITY: `alt` required when `src` set; initials-only gets `aria-label` from consumer.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { type HTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Skeleton } from "@/components/ui/skeleton";

export type AvatarSize = "sm" | "md" | "lg";

const sizes: Record<AvatarSize, { box: string; text: string }> = {
  sm: { box: "h-8 w-8", text: "text-xs" },
  md: { box: "h-10 w-10", text: "text-sm" },
  lg: { box: "h-14 w-14", text: "text-base" },
};

export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string | null;
  alt?: string;
  initials?: string;
  size?: AvatarSize;
  isLoading?: boolean;
}

/**
 * @description Image with graceful initials fallback; `isLoading` shows circular skeleton.
 */
export function Avatar({
  className,
  src,
  alt = "",
  initials,
  size = "md",
  isLoading,
  ...props
}: AvatarProps) {
  const s = sizes[size];

  if (isLoading) {
    return (
      <Skeleton
        variant="circle"
        className={cn(s.box, className)}
        aria-hidden
      />
    );
  }

  if (src) {
    return (
      <div
        className={cn(
          "relative shrink-0 overflow-hidden rounded-full ring-2 ring-border",
          s.box,
          className
        )}
        {...props}
      >
        {/* Native img: works with any CDN/admin URL without next.config remotePatterns */}
        <img src={src} alt={alt} className="h-full w-full object-cover" />
      </div>
    );
  }

  const letter = (initials ?? alt ?? "?").slice(0, 2).toUpperCase();

  return (
    <div
      role="img"
      aria-label={alt || letter}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-accent/20 font-semibold text-accent ring-2 ring-accent/30",
        s.box,
        s.text,
        className
      )}
      {...props}
    >
      {letter}
    </div>
  );
}
