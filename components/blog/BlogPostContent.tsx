import Image from "next/image";
import Link from "next/link";

import ShareButtons from "@/components/blog/ShareButtons";
import TableOfContents, { type TocItem } from "@/components/blog/TableOfContents";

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

function SocialLink({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-xs text-primary hover:underline"
    >
      {label}
    </a>
  );
}

export type RelatedPostCard = {
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string;
  publishedAt: string;
};

type Props = {
  post: BlogPostForContent;
  locale: string;
  bodyHtml?: string;
  toc?: TocItem[];
  author?: AuthorInfo | null;
  relatedPosts?: RelatedPostCard[];
  /** Absolute URL for social / copy (Open Graph–friendly). */
  shareUrl?: string;
};

function pickLocale(locale: string): LocaleKey {
  return locale === "en" || locale === "ru" ? locale : "az";
}

export default function BlogPostContent({
  post,
  locale,
  bodyHtml,
  toc = [],
  author,
  relatedPosts = [],
  shareUrl,
}: Props) {
  const loc = pickLocale(locale);
  const title = post.title[loc];
  const excerpt = post.excerpt[loc];
  const relativePostPath = `/${locale}/blog/${post.slug[loc]}`;
  const resolvedShareUrl = shareUrl?.trim() || relativePostPath;

  return (
    <>
      <article className="mx-auto max-w-6xl px-4 py-12">
        {post.coverImage ? (
          <Image
            src={post.coverImage}
            alt={title}
            width={1200}
            height={630}
            unoptimized
            className="mb-8 max-h-[420px] w-full rounded-lg object-cover"
          />
        ) : null}

        <header className="mx-auto mb-10 max-w-3xl">
          {post.category ? (
            <p className="text-sm font-medium text-primary">{post.category}</p>
          ) : null}
          <h1 className="mt-2 text-4xl font-bold text-gray-900 dark:text-white">
            {title}
          </h1>
          <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">
            {excerpt}
          </p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400">
            <span>{post.author}</span>
            <time dateTime={post.publishedAt}>
              {new Date(post.publishedAt).toLocaleDateString(loc)}
            </time>
            {post.readTime != null ? (
              <span>{post.readTime} min read</span>
            ) : null}
          </div>
        </header>

        <div className="flex flex-col gap-10 lg:flex-row lg:items-start">
          {toc.length > 0 ? (
            <aside className="w-full shrink-0 lg:sticky lg:top-24 lg:w-56 lg:self-start">
              <TableOfContents items={toc} />
            </aside>
          ) : null}

          <div className="min-w-0 flex-1">
            {bodyHtml ? (
              <div
                className="prose prose-slate max-w-none dark:prose-invert prose-headings:scroll-mt-24"
                dangerouslySetInnerHTML={{ __html: bodyHtml }}
              />
            ) : (
              <div className="max-w-none whitespace-pre-wrap text-base leading-relaxed text-gray-800 dark:text-gray-200">
                {typeof post.body === "object"
                  ? JSON.stringify(post.body)
                  : String(post.body ?? "")}
              </div>
            )}

            {post.tags && post.tags.length > 0 ? (
              <ul className="mt-8 flex flex-wrap gap-2">
                {post.tags.map((t) => (
                  <li
                    key={t}
                    className="rounded-full bg-gray-100 px-3 py-1 text-xs dark:bg-gray-800"
                  >
                    {t}
                  </li>
                ))}
              </ul>
            ) : null}

            <hr className="my-8 border-border" />

            <ShareButtons url={resolvedShareUrl} title={title} />

            {author ? (
              <div className="mt-10 flex items-start gap-4 rounded-xl border border-border bg-gray-50 p-6 dark:bg-gray-900">
                {author.avatarUrl ? (
                  <Image
                    src={author.avatarUrl}
                    alt={author.name}
                    width={64}
                    height={64}
                    unoptimized
                    className="h-16 w-16 flex-shrink-0 rounded-full object-cover"
                  />
                ) : null}
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {author.name}
                  </p>
                  {author.bio ? (
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                      {author.bio}
                    </p>
                  ) : null}
                  <div className="mt-2 flex flex-wrap gap-3">
                    {author.social.twitter ? (
                      <SocialLink href={author.social.twitter} label="Twitter" />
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
          </div>
        </div>

        {relatedPosts.length > 0 ? (
          <section className="mt-16">
            <h2 className="mb-6 text-2xl font-bold text-gray-900 dark:text-white">
              {loc === "az" ? "Oxşar yazılar" : loc === "ru" ? "Похожие статьи" : "Related posts"}
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPosts.map((rp) => (
                <Link
                  key={rp.slug}
                  href={`/${locale}/blog/${rp.slug}`}
                  className="group overflow-hidden rounded-xl border border-border transition-shadow hover:shadow-ds"
                >
                  {rp.coverImage ? (
                    <Image
                      src={rp.coverImage}
                      alt={rp.title}
                      width={400}
                      height={220}
                      unoptimized
                      className="h-40 w-full object-cover transition-transform group-hover:scale-105"
                    />
                  ) : (
                    <div className="h-40 w-full bg-gray-200 dark:bg-gray-800" />
                  )}
                  <div className="p-4">
                    <p className="line-clamp-2 font-semibold text-gray-900 dark:text-white">
                      {rp.title}
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm text-gray-500 dark:text-gray-400">
                      {rp.excerpt}
                    </p>
                    <time
                      dateTime={rp.publishedAt}
                      className="mt-2 block text-xs text-gray-400"
                    >
                      {new Date(rp.publishedAt).toLocaleDateString(loc)}
                    </time>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </article>
    </>
  );
}
