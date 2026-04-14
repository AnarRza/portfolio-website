"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useLocale } from "next-intl";
import { useCallback, useEffect, useState } from "react";

type Row = {
  id: string;
  label: string;
  adminHref: string;
};

const ROWS: Row[] = [
  { id: "navbar", label: "Navbar", adminHref: "/admin/settings/navigation" },
  { id: "hero", label: "Hero", adminHref: "/admin/hero" },
  { id: "services", label: "Xidmətlər", adminHref: "/admin/home#services" },
  { id: "process", label: "Proses", adminHref: "/admin/home#process" },
  { id: "pricing", label: "Qiymətlər", adminHref: "/admin/home#pricing" },
  { id: "testimonials", label: "Rəylər", adminHref: "/admin/testimonials" },
  { id: "blog", label: "Blog", adminHref: "/admin/blog" },
  { id: "contact", label: "Əlaqə", adminHref: "/admin/home#contact" },
  { id: "footer", label: "Footer", adminHref: "/admin/settings/navigation#footer" },
];

type Health = Record<string, boolean>;

function isRecord(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function hasLocalizedText(v: unknown): boolean {
  if (!isRecord(v)) return false;
  for (const k of ["az", "en", "ru"] as const) {
    const s = v[k];
    if (typeof s === "string" && s.trim().length > 0) return true;
  }
  return false;
}

function heroLooksFilled(data: unknown): boolean {
  if (!isRecord(data)) return false;
  const profile = data.profile;
  if (isRecord(profile)) {
    const name = profile.name;
    if (typeof name === "string" && name.trim().length > 0) return true;
  }
  const content = data.content;
  if (isRecord(content) && hasLocalizedText(content.title)) return true;
  return false;
}

function arrayNonEmpty(v: unknown): boolean {
  return Array.isArray(v) && v.length > 0;
}

async function fetchJson(url: string): Promise<unknown> {
  const res = await fetch(url, { credentials: "include" });
  if (!res.ok) return null;
  try {
    return (await res.json()) as unknown;
  } catch {
    return null;
  }
}

export default function SiteStructurePreview() {
  const locale = useLocale();
  const reduceMotion = useReducedMotion();
  const [health, setHealth] = useState<Health | null>(null);

  const load = useCallback(async () => {
    const [
      hero,
      skillsBlock,
      processBlock,
      pricingBlock,
      contactBlock,
      blogList,
      testimonialStats,
    ] = await Promise.all([
      fetchJson("/api/admin/hero"),
      fetchJson("/api/admin/home/skills"),
      fetchJson("/api/admin/home/process"),
      fetchJson("/api/admin/home/pricing"),
      fetchJson("/api/admin/home/contact"),
      fetchJson("/api/admin/blog?page=1&limit=1"),
      fetchJson("/api/admin/testimonials/stats"),
    ]);

    const skillsData =
      isRecord(skillsBlock) && isRecord(skillsBlock.data)
        ? skillsBlock.data
        : null;
    const processData =
      isRecord(processBlock) && isRecord(processBlock.data)
        ? processBlock.data
        : null;
    const pricingData =
      isRecord(pricingBlock) && isRecord(pricingBlock.data)
        ? pricingBlock.data
        : null;
    const contactData =
      isRecord(contactBlock) && isRecord(contactBlock.data)
        ? contactBlock.data
        : null;

    const blogStats = isRecord(blogList) ? blogList.stats : null;
    const published =
      isRecord(blogStats) && typeof blogStats.published === "number"
        ? blogStats.published
        : 0;

    const approved =
      isRecord(testimonialStats) &&
      typeof testimonialStats.approved === "number"
        ? testimonialStats.approved
        : 0;

    const next: Health = {
      navbar: true,
      hero: heroLooksFilled(hero),
      services: skillsData ? arrayNonEmpty(skillsData.items) : false,
      process: processData ? arrayNonEmpty(processData.steps) : false,
      pricing: pricingData ? arrayNonEmpty(pricingData.tiers) : false,
      testimonials: approved > 0,
      blog: published > 0,
      contact: contactData ? arrayNonEmpty(contactData.subjects) : false,
      footer: true,
    };

    setHealth(next);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white">
        Sayt Strukturu
      </h2>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Bölmənin saytdakı mövqeyi və redaktə keçidi. Yaşıl: məlumat var, sarı:
        boş və ya yoxlanılmayıb.
      </p>

      <div className="mt-4 space-y-1 rounded-lg border border-gray-200 bg-gray-50 p-2 dark:border-gray-600 dark:bg-gray-900/40">
        {ROWS.map((row) => {
          const ok =
            health === null
              ? row.id === "navbar" || row.id === "footer"
              : health[row.id];
          const dotClass = ok ? "bg-emerald-500" : "bg-amber-400";

          const fullHref = `/${locale}${row.adminHref.startsWith("/") ? row.adminHref : `/${row.adminHref}`}`;

          return (
            <motion.div
              key={row.id}
              whileHover={
                reduceMotion ? undefined : { scale: 1.01, transition: { duration: 0.15 } }
              }
              className="flex items-center gap-2 rounded-md border border-transparent px-2 py-2 transition-colors hover:border-gray-200 hover:bg-white dark:hover:border-gray-600 dark:hover:bg-gray-800"
            >
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${dotClass}`}
                title={ok ? "Aktiv" : "Boş / yoxlanılmayıb"}
                aria-hidden
              />
              <span className="min-w-0 flex-1 text-sm font-medium text-gray-800 dark:text-gray-100">
                {row.label}
              </span>
              <Link
                href={fullHref}
                className="shrink-0 text-xs font-semibold text-primary hover:underline"
              >
                edit →
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
