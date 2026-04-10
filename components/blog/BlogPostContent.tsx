import Image from "next/image";

type LocaleKey = "az" | "en" | "ru";

type LocalizedStrings = Record<LocaleKey, string>;

export type BlogPostForContent = {
  title: LocalizedStrings;
  excerpt: LocalizedStrings;
  body: LocalizedStrings;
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

type Props = {
  post: BlogPostForContent;
  locale: string;
};

function pickLocale(locale: string): LocaleKey {
  return locale === "en" || locale === "ru" ? locale : "az";
}

export default function BlogPostContent({ post, locale }: Props) {
  const loc = pickLocale(locale);
  const title = post.title[loc];
  const excerpt = post.excerpt[loc];
  const body = post.body[loc];

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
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
      <header className="mb-8">
        {post.category ? (
          <p className="text-sm font-medium text-primary">{post.category}</p>
        ) : null}
        <h1 className="mt-2 text-4xl font-bold text-gray-900 dark:text-white">
          {title}
        </h1>
        <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">{excerpt}</p>
        <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400">
          <span>{post.author}</span>
          <time dateTime={post.publishedAt}>
            {new Date(post.publishedAt).toLocaleDateString(loc)}
          </time>
          {post.readTime != null ? (
            <span>{post.readTime} min read</span>
          ) : null}
        </div>
        {post.tags && post.tags.length > 0 ? (
          <ul className="mt-4 flex flex-wrap gap-2">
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
      </header>
      <div className="max-w-none whitespace-pre-wrap text-base leading-relaxed text-gray-800 dark:text-gray-200">
        {body}
      </div>
    </article>
  );
}
