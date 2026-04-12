/**
 * @file FooterPreview.tsx
 * @description Scaled footer preview (columns + newsletter block) for admin.
 *
 * WHY: Matches public footer structure without fetching.
 * HOW: Tailwind grid mock + `framer-motion` (respects reduced motion).
 * ALTERNATIVES: iframe to public page (rejected: spec says no iframe).
 *
 * @dependencies framer-motion, @/lib/types/nav-footer-public
 * @sideEffects none
 */

"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { PublicFooterDto } from "@/lib/types/nav-footer-public";
import { cn } from "@/lib/cn";

type Props = {
  data: PublicFooterDto;
  surface: "light" | "dark";
};

export default function FooterPreview({ data, surface }: Props) {
  const reduce = useReducedMotion();
  const brand = data.footerStyle === "brand";
  const dark = surface === "dark";

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0.85, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.25 }}
      className={cn(
        "rounded-lg border text-[11px] shadow-sm",
        brand
          ? "border-transparent bg-[var(--color-primary,#7c3aed)] text-white"
          : dark
            ? "border-white/10 bg-[#0A0F1E] text-white"
            : "border-slate-200 bg-slate-50 text-slate-900",
      )}
    >
      <div className="grid gap-3 p-3 md:grid-cols-3">
        <div>
          <p className="font-bold">{data.logoLabel}</p>
          {data.about ? <p className="mt-1 opacity-70">{data.about.slice(0, 80)}…</p> : null}
        </div>
        {data.columns.slice(0, 2).map((c) => (
          <div key={c.id}>
            <p className="text-[10px] font-bold uppercase opacity-70">{c.title}</p>
            <ul className="mt-1 space-y-0.5 opacity-80">
              {c.links.slice(0, 4).map((l) => (
                <li key={l.id}>{l.label}</li>
              ))}
            </ul>
          </div>
        ))}
        {data.newsletter.show ? (
          <div>
            <p className="font-semibold">{data.newsletter.title}</p>
            <div className="mt-1 h-5 rounded border border-dashed opacity-60" />
          </div>
        ) : null}
      </div>
      <div className="border-t border-white/10 px-3 py-2 text-[10px] opacity-70">
        {data.copyright.replace("{year}", String(new Date().getFullYear())).slice(0, 60)}…
      </div>
    </motion.div>
  );
}
