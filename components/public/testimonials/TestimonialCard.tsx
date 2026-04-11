/**
 * @file TestimonialCard.tsx
 * @description Public testimonial card: avatar fallback, expandable text, optional logo.
 *
 * WHY: Shared by grid + carousel layouts on `/testimonials`.
 * HOW: `next/image` when URL is http(s); otherwise initial letter chip.
 * ALTERNATIVES: Always unoptimized img (rejected: prefer Next image when remote allowed).
 *
 * @dependencies react, next/image, framer-motion, ./StarRating
 * @sideEffects none
 */

"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useMemo, useState } from "react";

import { cn } from "@/lib/cn";

import { StarRating } from "./StarRating";

type L = { az: string; en: string; ru: string };

export function TestimonialCard({
  name,
  role,
  company,
  text,
  rating,
  avatar,
  logoUrl,
  locale,
  showRating,
  index = 0,
}: {
  name: L;
  role: L;
  company: L;
  text: L;
  rating: number;
  avatar?: string;
  logoUrl?: string;
  locale: string;
  showRating: boolean;
  index?: number;
}) {
  const reduce = useReducedMotion();
  const pick = (o: L) => o[locale as keyof L] ?? o.az;
  const n = pick(name);
  const r = pick(role);
  const c = pick(company);
  const q = pick(text);
  const [open, setOpen] = useState(false);
  const long = q.length > 220;
  const excerpt = long && !open ? `${q.slice(0, 217)}…` : q;

  const avatarUrl = typeof avatar === "string" && avatar.trim() ? avatar.trim() : "";
  const remote = /^https?:\/\//i.test(avatarUrl);

  const logo = typeof logoUrl === "string" && logoUrl.trim() ? logoUrl.trim() : "";
  const logoRemote = /^https?:\/\//i.test(logo);

  const delay = useMemo(() => (reduce ? 0 : index * 0.1), [reduce, index]);

  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 12 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8%" }}
      transition={{ duration: 0.35, delay, ease: "easeOut" }}
      className="group relative rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-slate-900/60"
    >
      <div className="flex gap-4">
        {avatarUrl ? (
          <Image
            src={avatarUrl}
            alt=""
            width={48}
            height={48}
            className="size-12 shrink-0 rounded-full object-cover"
            unoptimized={!remote}
          />
        ) : (
          <div
            className="flex size-12 shrink-0 items-center justify-center rounded-full text-lg font-bold text-[var(--ds-color-accent-fg)]"
            style={{ background: "var(--ds-color-accent)" }}
            aria-hidden
          >
            {n.charAt(0) || "•"}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold text-slate-900 dark:text-white">{n}</h3>
          <p className="truncate text-sm text-slate-500 dark:text-slate-400">
            {r}
            {c ? ` · ${c}` : ""}
          </p>
          {showRating ? (
            <div className="mt-2">
              <StarRating rating={rating} />
            </div>
          ) : null}
        </div>
      </div>
      <blockquote className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
        {excerpt}
      </blockquote>
      {long ? (
        <button
          type="button"
          className="mt-2 text-sm font-medium text-primary hover:underline"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Daha az" : "Daha çox"}
        </button>
      ) : null}
      {logo ? (
        <div className="pointer-events-none absolute bottom-3 right-3 opacity-80">
          <Image
            src={logo}
            alt=""
            width={64}
            height={32}
            className="max-h-8 w-auto object-contain"
            unoptimized={!logoRemote}
          />
        </div>
      ) : null}
    </motion.article>
  );
}
