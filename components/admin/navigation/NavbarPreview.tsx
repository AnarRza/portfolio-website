/**
 * @file NavbarPreview.tsx
 * @description Scaled read-only navbar preview for admin workspace (matches public DTO).
 *
 * WHY: Editors need immediate visual feedback without iframe.
 * HOW: Tailwind-only mock bar + `framer-motion` entrance when reduced-motion is off.
 * ALTERNATIVES: Live `Header` embed (rejected: `position:fixed` breaks scaled layout).
 *
 * @dependencies framer-motion, @/lib/types/nav-footer-public
 * @sideEffects none
 */

"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { PublicNavbarDto } from "@/lib/types/nav-footer-public";
import { cn } from "@/lib/cn";

type Props = {
  data: PublicNavbarDto;
  surface: "light" | "dark";
};

export default function NavbarPreview({ data, surface }: Props) {
  const reduce = useReducedMotion();
  const dark = surface === "dark";

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0.85, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.25 }}
      className={cn(
        "rounded-lg border shadow-sm",
        dark ? "border-white/10 bg-slate-950 text-white" : "border-slate-200 bg-white text-slate-900",
      )}
    >
      {data.announcement.active && data.announcement.text ? (
        <div
          className="rounded-t-lg px-3 py-1.5 text-center text-xs font-medium text-white"
          style={
            data.announcement.color
              ? { backgroundColor: data.announcement.color }
              : { background: "var(--ds-color-accent, #7c3aed)" }
          }
        >
          {data.announcement.text}
        </div>
      ) : null}
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <div className="text-sm font-bold">
          {data.logoType === "image" && data.logoImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={data.logoImageUrl} alt="" className="h-7 w-auto object-contain" />
          ) : (
            data.logoLabel || "Logo"
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium opacity-90">
          {data.links.slice(0, 5).map((l) => (
            <span key={l.id} className="whitespace-nowrap">
              {l.children?.length ? `${l.label} ▾` : l.label}
            </span>
          ))}
          {data.cta.visible && data.cta.label ? (
            <span className="rounded-md bg-[var(--ds-color-accent)] px-2 py-0.5 text-[10px] text-[var(--ds-color-accent-fg)]">
              {data.cta.label}
            </span>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
}
