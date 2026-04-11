// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Premium portfolio grid from `/api/projects` with client-side category filters.
// ⚡ DESIGN DECISION: 12-col asymmetric pairs (7/5) + row-span-2 large cards; hover gradient overlay + CTA arrow; metrics/tags optional in JSON.
// ♿ ACCESSIBILITY: Filter `role="tablist"` / `role="tab"`; single focusable link per card when `projectUrl` is set.
// 📱 MOBILE: Single column; filter pills wrap / scroll; 16:9 images via `aspect-video` + `next/image`.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLocale } from "next-intl";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { cn } from "@/lib/cn";

type L = { az: string; en: string; ru: string };

type PortfolioFilter = "all" | "marketing" | "seo" | "web";
type ProjectFilterGroup = "marketing" | "seo" | "web";

interface Project {
  id: number;
  title: L;
  category: L;
  description: L;
  imageUrl?: string;
  projectUrl?: string;
  tags?: string[];
  enabled: boolean;
  order: number;
  filterGroup?: ProjectFilterGroup;
  metrics?: L[];
}

interface ProjectsData {
  title?: L;
  subtitle?: L;
  overline?: L;
  projects?: Project[];
}

function loc(obj: L | undefined, locale: string): string {
  if (!obj) return "";
  return obj[locale as keyof L] ?? obj.az ?? "";
}

function inferFilterGroup(
  project: Project,
  locale: string,
): ProjectFilterGroup | null {
  const c = loc(project.category, locale).toLowerCase();
  if (/seo|сео/.test(c)) return "seo";
  if (/web|veb|development|frontend|backend|react|next/.test(c)) return "web";
  if (/market|marketinq|маркетинг|реклам/.test(c)) return "marketing";
  return null;
}

function layoutClasses(i: number): string {
  const pairIndex = Math.floor(i / 2);
  const inPair = i % 2;
  const pairFlipped = pairIndex % 2 === 1;

  if (!pairFlipped) {
    if (inPair === 0) {
      return "lg:col-span-7 lg:row-span-2";
    }
    return "lg:col-span-5 lg:row-span-1 lg:self-start";
  }
  if (inPair === 0) {
    return "lg:col-span-5 lg:row-span-1 lg:self-start";
  }
  return "lg:col-span-7 lg:row-span-2";
}

function isLayoutLarge(layout: string): boolean {
  return layout.includes("row-span-2");
}

const FILTER_UI: Record<string, Record<PortfolioFilter, string>> = {
  az: {
    all: "Hamısı",
    marketing: "Marketing",
    seo: "SEO",
    web: "Web",
  },
  en: {
    all: "All",
    marketing: "Marketing",
    seo: "SEO",
    web: "Web",
  },
  ru: {
    all: "Все",
    marketing: "Маркетинг",
    seo: "SEO",
    web: "Web",
  },
};

function isOptimizableRemote(src: string): boolean {
  try {
    const u = new URL(src);
    return u.hostname === "images.unsplash.com";
  } catch {
    return false;
  }
}

function sectionTitle(locale: string, data: ProjectsData | null): string {
  const t = loc(data?.title, locale);
  if (t) return t;
  if (locale === "en") return "Projects";
  if (locale === "ru") return "Проекты";
  return "Layihələr";
}

function sectionOverline(locale: string, data: ProjectsData | null): string {
  const o = loc(data?.overline, locale);
  if (o) return o;
  if (locale === "en") return "PORTFOLIO";
  if (locale === "ru") return "ПОРТФОЛИО";
  return "PORTFOLİO";
}

export default function Projects() {
  const locale = useLocale();
  const [data, setData] = useState<ProjectsData | null>(null);
  const [filter, setFilter] = useState<PortfolioFilter>("all");
  const { ref: revealRef, isVisible: revealVisible } = useScrollReveal<HTMLDivElement>({
    threshold: 0.1,
    rootMargin: "0px 0px -6% 0px",
  });

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: ProjectsData | null) => {
        if (d) setData(d);
      })
      .catch(() => {});
  }, []);

  const projects =
    data?.projects?.filter((p) => p.enabled).sort((a, b) => a.order - b.order) ??
    [];

  const filtered = useMemo(() => {
    if (filter === "all") return projects;
    return projects.filter((p) => {
      const g = p.filterGroup ?? inferFilterGroup(p, locale);
      return g === filter;
    });
  }, [projects, filter, locale]);

  const tabs = (["all", "marketing", "seo", "web"] as const).map((id) => ({
    id,
    label: FILTER_UI[locale]?.[id] ?? FILTER_UI.az[id],
  }));

  return (
    <section
      id="projects"
      className="section-padding-x section-padding-y bg-[#F8FAFC] dark:bg-zinc-950"
      aria-labelledby="projects-heading"
    >
      <div className="mx-auto max-w-6xl">
        <div
          ref={revealRef}
          className={cn("reveal-up", revealVisible && "visible")}
        >
          <header className="mx-auto mb-10 max-w-3xl text-center md:mb-14 md:text-left">
            <p className="marketing-overline mb-3">
              {sectionOverline(locale, data)}
            </p>
            <h2
              id="projects-heading"
              className="marketing-section-h2 mb-4 text-balance"
            >
              {sectionTitle(locale, data)}
            </h2>
            {data?.subtitle && loc(data.subtitle, locale) ? (
              <p className="text-base text-[var(--color-text-muted)] md:text-lg">
                {loc(data.subtitle, locale)}
              </p>
            ) : null}
          </header>

          {projects.length > 0 ? (
            <>
              <div
                className="mb-10 flex flex-wrap justify-center gap-2 md:justify-start"
                role="tablist"
                aria-label={
                  locale === "en" ? "Filter projects" : "Layihə filtri"
                }
              >
                {tabs.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={filter === t.id}
                    onClick={() => setFilter(t.id)}
                    className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                      filter === t.id
                        ? "bg-[var(--ds-color-accent)] text-[var(--ds-color-accent-fg)] shadow-md"
                        : "bg-white text-[var(--color-text-muted)] ring-1 ring-[#E2E8F0] hover:text-[var(--color-primary)] dark:bg-zinc-900 dark:ring-slate-700"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div
                key={filter}
                className="projects-grid-fade grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-6"
                style={{ gridAutoFlow: "dense" }}
              >
                {filtered.map((project, i) => {
                  const layout = layoutClasses(i);
                  return (
                    <article
                      key={project.id}
                      className={`group mi-card-interactive flex min-h-0 flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm dark:border-slate-700 dark:bg-zinc-900 ${layout}`}
                    >
                      <ProjectCardBody
                        project={project}
                        locale={locale}
                        large={isLayoutLarge(layout)}
                      />
                    </article>
                  );
                })}
              </div>

              {filtered.length === 0 ? (
                <p className="py-12 text-center text-[var(--color-text-muted)]">
                  {locale === "en"
                    ? "No projects in this category."
                    : locale === "ru"
                      ? "Нет проектов в этой категории."
                      : "Bu kateqoriyada layihə yoxdur."}
                </p>
              ) : null}
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-white/80 py-16 text-center dark:border-slate-700 dark:bg-zinc-900/50">
              <p className="text-[var(--color-text-muted)]">
                {locale === "en"
                  ? "Projects will appear here once added in the admin panel."
                  : locale === "ru"
                    ? "Проекты появятся после добавления в админке."
                    : "Layihələr admin paneldən əlavə olunduqda burada görünəcək."}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function ProjectCardBody({
  project,
  locale,
  large,
}: {
  project: Project;
  locale: string;
  large: boolean;
}) {
  const title = loc(project.title, locale);
  const desc = loc(project.description, locale);
  const category = loc(project.category, locale);
  const src = project.imageUrl?.trim();
  const optimizable = src ? isOptimizableRemote(src) : false;
  const cta =
    locale === "en" ? "View" : locale === "ru" ? "Смотреть" : "Bax";

  const imageBlock = (
    <div
      className={`relative w-full shrink-0 overflow-hidden bg-slate-200 dark:bg-slate-800 ${large ? "aspect-video lg:min-h-[240px]" : "aspect-video"}`}
    >
      {src ? (
        <Image
          src={src}
          alt={title || "Project"}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out group-hover:scale-105"
          unoptimized={!optimizable}
        />
      ) : (
        <div className="flex h-full min-h-[12rem] items-center justify-center bg-gradient-to-br from-violet-200/80 via-slate-200 to-cyan-200/70 px-4 text-center text-sm font-medium text-slate-600 dark:from-violet-950 dark:via-slate-900 dark:to-cyan-950 dark:text-slate-400">
          {title}
        </div>
      )}

      {category ? (
        <span className="absolute left-3 top-3 z-[2] rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--color-primary)] shadow-sm dark:bg-zinc-900/95 dark:text-white">
          {category}
        </span>
      ) : null}

      <div
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-black/88 via-black/25 to-transparent opacity-0 motion-safe:transition-opacity motion-safe:duration-300 group-hover:opacity-100"
        aria-hidden
      />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] flex flex-col gap-1 p-4 text-white opacity-0 motion-safe:translate-y-2 motion-safe:transition-all motion-safe:duration-300 group-hover:translate-y-0 group-hover:opacity-100">
        <span className="text-lg font-bold leading-tight drop-shadow md:text-xl">
          {title}
        </span>
        {desc ? (
          <span className="line-clamp-2 text-sm text-white/90 drop-shadow">
            {desc}
          </span>
        ) : null}
      </div>

      {project.projectUrl ? (
        <span
          className="absolute bottom-4 right-4 z-[3] inline-flex translate-x-4 items-center gap-1 text-sm font-semibold text-white opacity-0 motion-safe:transition-all motion-safe:duration-300 group-hover:translate-x-0 group-hover:opacity-100"
          aria-hidden
        >
          {cta}
          <span className="text-lg">→</span>
        </span>
      ) : null}
    </div>
  );

  const metaBlock = (
    <div className="flex flex-1 flex-col p-5 md:p-6">
      <h3 className="text-lg font-bold text-[var(--color-primary)] dark:text-white md:text-xl">
        {title}
      </h3>
      {desc ? (
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--color-text-muted)]">
          {desc}
        </p>
      ) : null}

      {project.metrics && project.metrics.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {project.metrics.map((m, idx) => (
            <li
              key={idx}
              className="rounded-lg bg-[#F1F5F9] px-2.5 py-1 text-xs font-semibold text-[var(--color-primary)] dark:bg-slate-800 dark:text-slate-200"
            >
              {loc(m, locale)}
            </li>
          ))}
        </ul>
      ) : null}

      {project.tags && project.tags.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-[#E2E8F0] px-2 py-0.5 text-[11px] font-medium text-[var(--color-text-muted)] dark:border-slate-600"
            >
              {tag}
            </span>
          ))}
        </div>
      ) : null}

      {project.projectUrl ? (
        <span className="mi-link mt-5 inline-flex w-fit items-center gap-1 text-sm font-semibold text-[var(--ds-color-accent)]">
          {cta} →
        </span>
      ) : null}
    </div>
  );

  if (project.projectUrl) {
    return (
      <Link
        href={project.projectUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-0 flex-1 flex-col outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-ring)] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-900"
      >
        {imageBlock}
        {metaBlock}
      </Link>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {imageBlock}
      {metaBlock}
    </div>
  );
}
