/**
 * @file BlogIndexClient.tsx
 * @description Blog index: filters, debounced search, sort, grid with stagger, newsletter CTA, load more.
 */

"use client";

import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import type { BlogIndexPost } from "@/lib/blog/blog-index-post";
import type { LocalizedBlogCopy } from "@/lib/blog/blog-page-settings.shared";
import { pickLocalized } from "@/lib/blog/blog-page-settings.shared";

import { BlogIndexFilters } from "@/components/public/blog/BlogIndexFilters";
import { BlogIndexHero } from "@/components/public/blog/BlogIndexHero";
import { BlogNewsletterCta } from "@/components/public/blog/BlogNewsletterCta";
import { BlogPostCard } from "@/components/public/blog/BlogPostCard";
import { BlogPostCardSkeleton } from "@/components/public/blog/BlogPostCardSkeleton";

type SortMode = "new" | "popular";

type LocaleKey = "az" | "en" | "ru";

function pickLocale(locale: string): LocaleKey {
  return locale === "en" || locale === "ru" ? locale : "az";
}

type Props = {
  locale: string;
  posts: BlogIndexPost[];
  settings: {
    heroOverline: LocalizedBlogCopy;
    heroSubtitle: LocalizedBlogCopy;
    newsletterTitle: LocalizedBlogCopy;
    newsletterSubtitle: LocalizedBlogCopy;
  };
  labels: Record<string, string>;
};

export function BlogIndexClient({ locale, posts, settings, labels }: Props) {
  const t = useTranslations("blog");
  const loc = pickLocale(locale);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [tag, setTag] = useState("");
  const [sort, setSort] = useState<SortMode>("new");
  const [displayCount, setDisplayCount] = useState(9);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedSearch(search.trim()), 380);
    return () => window.clearTimeout(id);
  }, [search]);

  const allTags = useMemo(() => {
    const s = new Set<string>();
    for (const p of posts) for (const tg of p.tags) s.add(tg);
    return [...s].sort((a, b) => a.localeCompare(b));
  }, [posts]);

  const filteredSorted = useMemo(() => {
    let rows = [...posts];
    const q = debouncedSearch.toLowerCase();
    if (q) {
      rows = rows.filter((p) => {
        const t = (p.title[loc] || p.title.az).toLowerCase();
        const e = (p.excerpt[loc] || p.excerpt.az).toLowerCase();
        return t.includes(q) || e.includes(q);
      });
    }
    if (tag) {
      rows = rows.filter((p) => p.tags.includes(tag));
    }
    rows.sort((a, b) => {
      if (sort === "popular") {
        return (b.viewCount ?? 0) - (a.viewCount ?? 0);
      }
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    });
    return rows;
  }, [posts, debouncedSearch, tag, sort, loc]);

  const visible = useMemo(
    () => filteredSorted.slice(0, displayCount),
    [filteredSorted, displayCount],
  );

  const featuredHero = useMemo(() => {
    const f = posts.filter((p) => p.featured);
    f.sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
    return f[0] ?? null;
  }, [posts]);

  const overline =
    pickLocalized(settings.heroOverline, loc) || labels.defaultOverline;
  const heroSubtitle =
    pickLocalized(settings.heroSubtitle, loc) || labels.defaultHeroSubtitle;
  const nlTitle =
    pickLocalized(settings.newsletterTitle, loc) || labels.defaultNewsletterTitle;
  const nlSub =
    pickLocalized(settings.newsletterSubtitle, loc) ||
    labels.defaultNewsletterSubtitle;

  const hasMore = displayCount < filteredSorted.length;

  const loadMore = () => {
    if (!hasMore) return;
    setLoadingMore(true);
    window.setTimeout(() => {
      setDisplayCount((n) => n + 9);
      setLoadingMore(false);
    }, 320);
  };

  useEffect(() => {
    setDisplayCount(9);
  }, [debouncedSearch, tag, sort]);

  let newsletterInserted = false;
  const cells: ReactNode[] = [];
  visible.forEach((post, i) => {
    if (!newsletterInserted && i >= 6) {
      newsletterInserted = true;
      cells.push(
        <BlogNewsletterCta
          key="newsletter-cta"
          locale={loc}
          title={nlTitle}
          subtitle={nlSub}
          emailPlaceholder={labels.emailPlaceholder}
          submitLabel={labels.subscribe}
          successMessage={labels.subscribeOk}
          errorMessage={labels.subscribeErr}
        />,
      );
    }
    cells.push(
      <BlogPostCard
        key={post.id}
        post={post}
        locale={locale}
        readLabel={labels.readLabel}
        readSuffix={labels.readSuffix}
        ctaRead={labels.ctaRead}
        featuredBadge={labels.featuredBadge}
        index={i}
      />,
    );
  });
  if (!newsletterInserted && visible.length > 0) {
    cells.push(
      <BlogNewsletterCta
        key="newsletter-cta-end"
        locale={loc}
        title={nlTitle}
        subtitle={nlSub}
        emailPlaceholder={labels.emailPlaceholder}
        submitLabel={labels.subscribe}
        successMessage={labels.subscribeOk}
        errorMessage={labels.subscribeErr}
      />,
    );
  }

  return (
    <div>
      <BlogIndexHero
        locale={locale}
        overline={overline}
        heading={labels.indexHeading}
        subtitle={heroSubtitle}
        countBadge={t("postCountBadge", { count: posts.length })}
        featured={featuredHero}
        featuredEyebrow={labels.featuredEyebrow}
        readLabel={labels.readLabel}
        readSuffix={labels.readSuffix}
      />

      <div className="section-padding-x mx-auto max-w-7xl pb-20 pt-4">
        <BlogIndexFilters
          tags={allTags}
          activeTag={tag}
          onTag={setTag}
          search={search}
          onSearchChange={setSearch}
          sort={sort}
          onSort={setSort}
          labels={{
            allTags: labels.allTags,
            sortNew: labels.sortNew,
            sortPopular: labels.sortPopular,
            searchPlaceholder: labels.searchPlaceholder,
            tagScrollHint: labels.tagScrollHint,
          }}
        />

        {visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--color-border)] py-20 text-center dark:border-white/15">
            <p className="text-4xl" aria-hidden>
              📝
            </p>
            <p className="mt-4 font-heading text-lg font-semibold text-[var(--color-text)]">
              {labels.emptyTitle}
            </p>
            <p className="mt-2 text-[var(--color-text-muted)]">{labels.emptyDesc}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">{cells}</div>
        )}

        {hasMore ? (
          <div className="mt-12 flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={() => loadMore()}
              disabled={loadingMore}
              className="inline-flex min-h-[48px] min-w-[12rem] items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-8 text-sm font-semibold text-[var(--color-text)] shadow-sm transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] disabled:opacity-50 dark:border-white/15 dark:bg-white/5"
            >
              {loadingMore ? labels.loadingMore : labels.loadMore}
            </button>
            {loadingMore ? (
              <div className="grid w-full max-w-4xl grid-cols-1 gap-6 md:grid-cols-3">
                {[0, 1, 2].map((k) => (
                  <BlogPostCardSkeleton key={k} />
                ))}
              </div>
            ) : null}
          </div>
        ) : filteredSorted.length > 0 ? (
          <p className="mt-12 text-center text-sm font-medium text-[var(--color-text-muted)]">
            {labels.allLoaded}
          </p>
        ) : null}
      </div>
    </div>
  );
}
