// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Turn stored per-locale TipTap JSON into HTML for public blog pages (SSR).
// ⚡ WHY THIS APPROACH: `@tiptap/html` `generateHTML` + the same extension stack as the editor.
// 🔄 ALTERNATIVES: Client TipTap `EditorContent` read-only (rejected: layout shift, SEO); hand-written JSON walker (rejected: high bug surface).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import type { JSONContent } from "@tiptap/core";
import { generateHTML } from "@tiptap/html/server";

import type { BlogTocItem } from "@/lib/blog/extract-toc-from-tiptap";
import { extractTocFromBlogContent } from "@/lib/blog/extract-toc-from-tiptap";
import { getBlogTiptapServerExtensions } from "@/lib/blog/tiptap-server-extensions";

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

/**
 * @description Adds `id` attributes to H2/H3 tags in document order so TOC hash links work.
 */
export function injectHeadingIdsIntoHtml(
  html: string,
  toc: BlogTocItem[],
): string {
  let idx = 0;
  return html.replace(
    /<h([23])([^>]*)>/gi,
    (_full, levStr: string, attrs: string) => {
      const lev = Number(levStr) as 2 | 3;
      const item = toc[idx];
      if (item && item.level === lev) {
        idx += 1;
        if (/\bid\s*=/.test(attrs)) {
          return `<h${lev}${attrs}>`;
        }
        return `<h${lev} id="${escapeHtmlAttr(item.id)}"${attrs}>`;
      }
      return `<h${lev}${attrs}>`;
    },
  );
}

const EMPTY_DOC: JSONContent = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

function normalizeDoc(value: unknown): JSONContent {
  if (
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    (value as JSONContent).type === "doc"
  ) {
    return value as JSONContent;
  }
  if (typeof value === "string") {
    return {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: value ? [{ type: "text", text: value }] : [],
        },
      ],
    };
  }
  return EMPTY_DOC;
}

function pickDocForLocale(raw: unknown, locale: "az" | "en" | "ru"): JSONContent {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return EMPTY_DOC;
  }
  if ((raw as JSONContent).type === "doc") {
    return normalizeDoc(raw);
  }
  const o = raw as Record<string, unknown>;
  if (locale in o) {
    return normalizeDoc(o[locale]);
  }
  return EMPTY_DOC;
}

/**
 * @description Renders blog `content` JSON (localized object or single doc) to an HTML fragment for one locale.
 */
export function renderBlogBodyHtml(
  contentJson: unknown,
  locale: string,
): string {
  const loc = locale === "en" || locale === "ru" ? locale : "az";
  const doc = pickDocForLocale(contentJson, loc);
  return generateHTML(doc, getBlogTiptapServerExtensions());
}

/**
 * @description Renders HTML and returns TOC + HTML with matching `id` anchors on headings.
 */
export function renderBlogBodyHtmlForPublic(
  contentJson: unknown,
  locale: string,
): { html: string; toc: BlogTocItem[] } {
  const toc = extractTocFromBlogContent(contentJson, locale);
  const html = injectHeadingIdsIntoHtml(
    renderBlogBodyHtml(contentJson, locale),
    toc,
  );
  return { html, toc };
}
