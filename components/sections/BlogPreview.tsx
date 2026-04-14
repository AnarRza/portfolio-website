// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Homepage blog preview — posts loaded on the server (parallel with other home data).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import Image from "next/image";
import Link from "next/link";
import {
  estimateReadingMinutesFromContent,
  pickLocaleString,
} from "@/lib/blog/locale-pick";
import type { BlogPostWithRelations } from "@/lib/repositories/blog.repository";

export default async function BlogPreview({
  locale,
  posts,
  sectionOverline,
  sectionHeading,
}: {
  locale: string;
  posts: BlogPostWithRelations[];
  /** CMS `blog_home.overline` — parent supplies resolved string */
  sectionOverline?: string;
  /** CMS `blog_home.heading` — parent supplies resolved string */
  sectionHeading?: string;
}) {
  const allLabel =
    locale === "en" ? "All articles" : locale === "ru" ? "Все статьи" : "Bütün məqalələr";

  if (posts.length === 0) {
    return (
      <section
        id="blog-preview"
        className="section-padding-x section-padding-y bg-white dark:bg-zinc-950"
        aria-labelledby="blog-preview-heading"
      >
        <div className="mx-auto max-w-6xl rounded-2xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] p-10 text-center dark:border-slate-700 dark:bg-zinc-900">
          <h2 id="blog-preview-heading" className="marketing-section-h2 mb-2">
            {locale === "en" ? "Blog" : locale === "ru" ? "Блог" : "Bloq"}
          </h2>
          <p className="mb-6 text-[var(--color-text-muted)]">
            {locale === "en"
              ? "New posts will show here when published."
              : locale === "ru"
                ? "Здесь появятся новые публикации."
                : "Yeni məqalələr dərc olunduqda burada görünəcək."}
          </p>
          <Link
            href={`/${locale}/blog`}
            className="mi-link inline-flex font-semibold text-[var(--ds-color-accent)]"
          >
            {allLabel} →
          </Link>
        </div>
      </section>
    );
  }

  const [featured, ...others] = posts;
  const fTitle = pickLocaleString(featured.title, locale);
  const fExcerpt = pickLocaleString(featured.excerpt, locale);
  const fRead =
    featured.readingTime && featured.readingTime > 0
      ? featured.readingTime
      : estimateReadingMinutesFromContent(featured.content, locale);
  const fDate = (featured.publishedAt ?? featured.createdAt).toLocaleDateString(
    locale,
    { year: "numeric", month: "short", day: "numeric" },
  );
  const fTag = featured.tags[0]?.name ?? "Blog";
  const fCover = featured.coverImage?.trim();

  return (
    <section
      id="blog-preview"
      className="section-padding-x section-padding-y bg-white dark:bg-zinc-950"
      aria-labelledby="blog-preview-heading"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="marketing-overline mb-3">
              {sectionOverline ??
                (locale === "en" ? "BLOG" : locale === "ru" ? "БЛОГ" : "BLOQ")}
            </p>
            <h2
              id="blog-preview-heading"
              className="marketing-section-h2 text-balance"
            >
              {sectionHeading ??
                (locale === "en"
                  ? "Latest insights"
                  : locale === "ru"
                    ? "Свежие материалы"
                    : "Son yazılar")}
            </h2>
          </div>
          <Link
            href={`/${locale}/blog`}
            className="mi-link text-sm font-semibold text-[var(--ds-color-accent)]"
          >
            {allLabel} →
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-5 lg:gap-10">
          <article className="flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] shadow-sm dark:border-slate-700 dark:bg-zinc-900 lg:col-span-3">
            <Link
              href={`/${locale}/blog/${featured.slug}`}
              className="relative aspect-video overflow-hidden"
            >
              {fCover ? (
                <Image
                  src={fCover}
                  alt=""
                  fill
                  className="object-cover transition duration-500 hover:scale-[1.02]"
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  unoptimized={!fCover.includes("unsplash.com")}
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-gradient-to-br from-violet-100 to-cyan-100 text-sm font-medium text-slate-600 dark:from-violet-950 dark:to-slate-900 dark:text-slate-300">
                  {fTitle}
                </div>
              )}
              <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--ds-color-accent)] dark:bg-zinc-900">
                {fTag}
              </span>
            </Link>
            <div className="flex flex-1 flex-col p-6 md:p-8">
              <h3 className="text-2xl font-bold leading-tight text-[var(--color-primary)] dark:text-white md:text-3xl">
                <Link
                  href={`/${locale}/blog/${featured.slug}`}
                  className="hover:text-[var(--ds-color-accent)]"
                >
                  {fTitle}
                </Link>
              </h3>
              <p className="mt-3 line-clamp-2 text-sm text-[var(--color-text-muted)] md:text-base">
                {fExcerpt}
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-[var(--color-text-muted)] md:text-sm">
                <span>{fDate}</span>
                <span aria-hidden>·</span>
                <span>
                  {fRead}{" "}
                  {locale === "en" ? "min read" : locale === "ru" ? "мин" : "dəq oxu"}
                </span>
              </div>
              <Link
                href={`/${locale}/blog/${featured.slug}`}
                className="mi-btn mt-6 inline-flex w-fit rounded-xl bg-[var(--ds-color-accent)] px-5 py-2.5 text-sm font-semibold text-[var(--ds-color-accent-fg)]"
              >
                {locale === "en" ? "Read" : locale === "ru" ? "Читать" : "Oxu"} →
              </Link>
            </div>
          </article>

          <div className="flex flex-col gap-6 lg:col-span-2">
            {others.map((post) => {
              const t = pickLocaleString(post.title, locale);
              const c = post.coverImage?.trim();
              const rd =
                post.readingTime && post.readingTime > 0
                  ? post.readingTime
                  : estimateReadingMinutesFromContent(post.content, locale);
              const d = (post.publishedAt ?? post.createdAt).toLocaleDateString(
                locale,
                { month: "short", day: "numeric" },
              );
              return (
                <article
                  key={post.id}
                  className="group flex gap-4 overflow-hidden rounded-xl border border-[#E2E8F0] bg-white p-3 shadow-sm dark:border-slate-700 dark:bg-zinc-900"
                >
                  <Link
                    href={`/${locale}/blog/${post.slug}`}
                    className="relative h-24 w-28 shrink-0 overflow-hidden rounded-lg"
                  >
                    {c ? (
                      <Image
                        src={c}
                        alt=""
                        fill
                        className="object-cover transition group-hover:scale-105"
                        sizes="112px"
                        unoptimized={!c.includes("unsplash.com")}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-slate-100 text-xs text-slate-500 dark:bg-slate-800">
                        Blog
                      </div>
                    )}
                  </Link>
                  <div className="min-w-0 flex-1 py-1">
                    <h4 className="font-bold leading-snug text-[var(--color-primary)] dark:text-white">
                      <Link
                        href={`/${locale}/blog/${post.slug}`}
                        className="hover:text-[var(--ds-color-accent)]"
                      >
                        {t}
                      </Link>
                    </h4>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                      {d} · {rd} min
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
