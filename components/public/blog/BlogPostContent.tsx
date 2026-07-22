/**
 * @file BlogPostContent.tsx
 * @description Public blog article layout: progress bar, two-column shell, prose, share, related.
 */

import Image from "next/image";
import Link from "next/link";

import ShareButtons from "@/components/blog/ShareButtons";
import TableOfContents, { type TocItem } from "@/components/blog/TableOfContents";
import { BlogReadingProgress } from "@/components/public/blog/BlogReadingProgress";
import { BlogSidebarNewsletter } from "@/components/public/blog/BlogSidebarNewsletter";
import { cn } from "@/lib/cn";
import { isRemoteHttpSrc } from "@/lib/image/remote-src";

type LocaleKey = "az" | "en" | "ru";

type LocalizedStrings = Record<LocaleKey, string>;

export type BlogPostForContent = {
  id?: string;
  title: LocalizedStrings;
  excerpt: LocalizedStrings;
  body: unknown;
  slug: LocalizedStrings;
  coverImage: string;
  publishedAt: string;
  updatedAt: string;
  readTime?: number;
  viewCount?: number;
  author: string;
  category?: string;
  tags?: string[];
  seo?: {
    metaTitle?: LocalizedStrings;
    metaDescription?: LocalizedStrings;
    keywords?: string[];
  };
};

export type AuthorInfo = {
  name: string;
  bio: string;
  avatarUrl: string;
  social: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    instagram?: string;
  };
};

export type RelatedPostCard = {
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string;
  publishedAt: string;
};

type ArticleLabels = {
  breadcrumbHome: string;
  breadcrumbBlog: string;
  tocHeading: string;
  shareHeading: string;
  sidebarShare: string;
  sidebarNewsletter: string;
  readSuffix: string;
  relatedTitle: string;
  byPrefix: string;
  emailPlaceholder: string;
  subscribe: string;
  subscribeOk: string;
  subscribeErr: string;
  viewsLabel: string;
};

type Props = {
  post: BlogPostForContent;
  locale: string;
  bodyHtml?: string;
  toc?: TocItem[];
  author?: AuthorInfo | null;
  relatedPosts?: RelatedPostCard[];
  shareUrl?: string;
  labels: ArticleLabels;
};

function pickLocale(locale: string): LocaleKey {
  return locale === "en" || locale === "ru" ? locale : "az";
}

function SocialLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-xs font-medium text-[var(--color-accent)] underline-offset-2 hover:underline"
    >
      {label}
    </a>
  );
}

const proseArticle = cn(
  "prose prose-lg max-w-none dark:prose-invert",
  "prose-headings:scroll-mt-28 prose-headings:font-heading prose-headings:text-[var(--color-text)]",
  "prose-h2:border-l-4 prose-h2:border-[var(--color-accent)] prose-h2:pl-3 prose-h2:font-semibold",
  "prose-blockquote:border-l-4 prose-blockquote:border-[var(--color-accent)] prose-blockquote:bg-[var(--color-accent-muted)]/30 prose-blockquote:py-1 prose-blockquote:italic",
  "prose-code:rounded-md prose-code:bg-[var(--color-primary)] prose-code:px-1.5 prose-code:py-0.5 prose-code:text-[0.9em] prose-code:text-[var(--ds-color-primary-fg)] dark:prose-code:bg-[#1e293b] dark:prose-code:text-[var(--color-text)]",
  "prose-pre:rounded-xl prose-pre:border prose-pre:border-[var(--color-border)] prose-pre:bg-[var(--color-primary)] dark:prose-pre:bg-[#0f172a]",
  "prose-img:rounded-xl prose-img:shadow-lg prose-img:border prose-img:border-[var(--color-border)]/60",
  "prose-a:text-[var(--color-accent)] prose-a:font-medium prose-a:underline prose-a:decoration-[var(--color-accent)]/40 prose-a:underline-offset-4 hover:prose-a:decoration-[var(--color-accent)]",
);

export default function BlogPostContent({
  post,
  locale,
  bodyHtml,
  toc = [],
  author,
  relatedPosts = [],
  shareUrl,
  labels,
}: Props) {
  const loc = pickLocale(locale);
  const title = post.title[loc];
  const excerpt = post.excerpt[loc];
  const relativePostPath = `/${locale}/blog/${post.slug[loc]}`;
  const resolvedShareUrl = shareUrl?.trim() || relativePostPath;

  return (
    <>
      <BlogReadingProgress />
      <article className="bg-[var(--color-bg)] pb-20 pt-6 md:pt-10">
        <div className="section-padding-x mx-auto max-w-7xl">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-[var(--color-text-muted)]">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link
                  href={`/${locale}`}
                  className="font-medium text-[var(--color-accent)] hover:underline"
                >
                  {labels.breadcrumbHome}
                </Link>
              </li>
              <li aria-hidden className="text-[var(--color-text-muted)]">
                /
              </li>
              <li>
                <Link
                  href={`/${locale}/blog`}
                  className="font-medium text-[var(--color-accent)] hover:underline"
                >
                  {labels.breadcrumbBlog}
                </Link>
              </li>
              <li aria-hidden className="text-[var(--color-text-muted)]">
                /
              </li>
              <li className="line-clamp-1 text-[var(--color-text)]">{title}</li>
            </ol>
          </nav>

          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 lg:col-span-8">
              {toc.length > 0 ? (
                <div className="mb-8 lg:hidden">
                  <TableOfContents items={toc} heading={labels.tocHeading} />
                </div>
              ) : null}

              <header>
                {post.tags && post.tags.length > 0 ? (
                  <ul className="flex flex-wrap gap-2">
                    {post.tags.map((tg) => (
                      <li key={tg}>
                        <span className="rounded-full bg-[var(--color-accent-muted)] px-2.5 py-1 text-xs font-semibold text-[var(--color-accent)]">
                          {tg}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-[var(--color-text-muted)]">
                  <time dateTime={post.publishedAt}>
                    {new Date(post.publishedAt).toLocaleDateString(loc, {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </time>
                  {post.readTime != null ? (
                    <>
                      <span aria-hidden>·</span>
                      <span>
                        {post.readTime} {labels.readSuffix}
                      </span>
                    </>
                  ) : null}
                  {typeof post.viewCount === "number" ? (
                    <>
                      <span aria-hidden>·</span>
                      <span>
                        {post.viewCount.toLocaleString(loc)} {labels.viewsLabel}
                      </span>
                    </>
                  ) : null}
                </div>
                <h1
                  className="mt-4 font-heading font-bold tracking-tight text-[var(--color-text)] text-balance"
                  style={{ fontSize: "clamp(1.8rem, 3vw, 2.8rem)", lineHeight: 1.12 }}
                >
                  {title}
                </h1>
                <p
                  className="mt-4 text-pretty text-[var(--color-text-muted)]"
                  style={{ fontSize: "clamp(1rem, 1.6vw, 1.2rem)", lineHeight: 1.6 }}
                >
                  {excerpt}
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border)] pb-6 dark:border-white/10">
                  <div className="flex items-center gap-3">
                    {author?.avatarUrl ? (
                      <Image
                        src={author.avatarUrl}
                        alt=""
                        width={48}
                        height={48}
                        unoptimized
                        className="h-12 w-12 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-accent-muted)] text-sm font-bold text-[var(--color-accent)]">
                        {post.author.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                    <div>
                      <p className="text-sm text-[var(--color-text-muted)]">{labels.byPrefix}</p>
                      <p className="font-semibold text-[var(--color-text)]">{post.author}</p>
                    </div>
                  </div>
                  <ShareButtons url={resolvedShareUrl} title={title} />
                </div>
              </header>

              {post.coverImage ? (
                <div className="mt-8 overflow-hidden rounded-xl shadow-lg">
                  <Image
                    src={post.coverImage}
                    alt={title}
                    width={1200}
                    height={630}
                    unoptimized={isRemoteHttpSrc(post.coverImage)}
                    className="max-h-[min(70vh,520px)] w-full object-cover"
                    priority
                  />
                </div>
              ) : null}

              <div className="mt-10">
                {bodyHtml ? (
                  <div className={proseArticle} dangerouslySetInnerHTML={{ __html: bodyHtml }} />
                ) : (
                  <div className="whitespace-pre-wrap text-[var(--color-text)]">
                    {typeof post.body === "object"
                      ? JSON.stringify(post.body)
                      : String(post.body ?? "")}
                  </div>
                )}
              </div>

              {post.tags && post.tags.length > 0 ? (
                <ul className="mt-10 flex flex-wrap gap-2 border-t border-[var(--color-border)] pt-8 dark:border-white/10">
                  {post.tags.map((tg) => (
                    <li key={`f-${tg}`}>
                      <span className="rounded-full border border-[var(--color-border)] px-3 py-1 text-xs font-medium text-[var(--color-text-muted)] dark:border-white/15">
                        {tg}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}

              <div className="mt-8 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 dark:border-white/10 dark:bg-white/[0.04]">
                <p className="text-sm font-semibold text-[var(--color-text)]">{labels.shareHeading}</p>
                <div className="mt-3">
                  <ShareButtons url={resolvedShareUrl} title={title} />
                </div>
              </div>

              {author ? (
                <div className="mt-10 flex items-start gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/80 p-6 dark:border-white/10 dark:bg-white/[0.04]">
                  {author.avatarUrl ? (
                    <Image
                      src={author.avatarUrl}
                      alt={author.name}
                      width={72}
                      height={72}
                      unoptimized
                      className="h-[4.5rem] w-[4.5rem] shrink-0 rounded-full object-cover"
                    />
                  ) : null}
                  <div>
                    <p className="font-heading text-lg font-semibold text-[var(--color-text)]">
                      {author.name}
                    </p>
                    {author.bio ? (
                      <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">
                        {author.bio}
                      </p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap gap-3">
                      {author.social.twitter ? (
                        <SocialLink href={author.social.twitter} label="X / Twitter" />
                      ) : null}
                      {author.social.linkedin ? (
                        <SocialLink href={author.social.linkedin} label="LinkedIn" />
                      ) : null}
                      {author.social.github ? (
                        <SocialLink href={author.social.github} label="GitHub" />
                      ) : null}
                      {author.social.instagram ? (
                        <SocialLink href={author.social.instagram} label="Instagram" />
                      ) : null}
                    </div>
                  </div>
                </div>
              ) : null}

              {relatedPosts.length > 0 ? (
                <section className="mt-14">
                  <h2 className="font-heading text-xl font-bold text-[var(--color-text)] md:text-2xl">
                    {labels.relatedTitle}
                  </h2>
                  <div className="mt-6 grid gap-6 sm:grid-cols-2">
                    {relatedPosts.map((rp) => (
                      <Link
                        key={rp.slug}
                        href={`/${locale}/blog/${rp.slug.replace(/^\/+/, "")}`}
                        className="group overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] transition-shadow hover:shadow-xl dark:border-white/10 dark:bg-white/[0.04]"
                      >
                        {rp.coverImage ? (
                          <div className="relative aspect-[16/9] w-full overflow-hidden">
                            <Image
                              src={rp.coverImage}
                              alt={rp.title}
                              fill
                              className="object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:group-hover:scale-100"
                              sizes="(max-width:768px) 100vw, 50vw"
                              unoptimized={isRemoteHttpSrc(rp.coverImage)}
                            />
                          </div>
                        ) : (
                          <div className="aspect-[16/9] w-full bg-gradient-to-br from-[var(--color-accent)]/40 to-[var(--color-primary)]/60" />
                        )}
                        <div className="p-4">
                          <p className="line-clamp-2 font-semibold text-[var(--color-text)]">{rp.title}</p>
                          <p className="mt-1 line-clamp-2 text-sm text-[var(--color-text-muted)]">
                            {rp.excerpt}
                          </p>
                          <time
                            dateTime={rp.publishedAt}
                            className="mt-2 block text-xs text-[var(--color-text-muted)]"
                          >
                            {new Date(rp.publishedAt).toLocaleDateString(loc)}
                          </time>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              ) : null}
            </div>

            <aside className="hidden min-w-0 lg:col-span-4 lg:block">
              <div className="sticky top-24 space-y-8">
                {toc.length > 0 ? (
                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/90 p-4 dark:border-white/10 dark:bg-white/[0.04]">
                    <TableOfContents items={toc} heading={labels.tocHeading} />
                  </div>
                ) : null}
                <div>
                  <p className="mb-3 text-sm font-semibold text-[var(--color-text)]">
                    {labels.sidebarShare}
                  </p>
                  <ShareButtons url={resolvedShareUrl} title={title} />
                </div>
                <BlogSidebarNewsletter
                  locale={loc}
                  title={labels.sidebarNewsletter}
                  emailPlaceholder={labels.emailPlaceholder}
                  submitLabel={labels.subscribe}
                  successMessage={labels.subscribeOk}
                  errorMessage={labels.subscribeErr}
                />
                {relatedPosts.length > 0 ? (
                  <div>
                    <p className="mb-3 text-sm font-semibold text-[var(--color-text)]">
                      {labels.relatedTitle}
                    </p>
                    <ul className="space-y-3">
                      {relatedPosts.map((rp) => (
                        <li key={rp.slug}>
                          <Link
                            href={`/${locale}/blog/${rp.slug.replace(/^\/+/, "")}`}
                            className="block rounded-lg border border-[var(--color-border)] p-3 text-sm transition-colors hover:border-[var(--color-accent)]/40 dark:border-white/10"
                          >
                            <span className="line-clamp-2 font-medium text-[var(--color-text)]">
                              {rp.title}
                            </span>
                            <time
                              className="mt-1 block text-xs text-[var(--color-text-muted)]"
                              dateTime={rp.publishedAt}
                            >
                              {new Date(rp.publishedAt).toLocaleDateString(loc)}
                            </time>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </aside>
          </div>
        </div>
      </article>
    </>
  );
}
