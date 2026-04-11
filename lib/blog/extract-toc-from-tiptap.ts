

import type { JSONContent } from "@tiptap/core";

export type BlogTocItem = {
  id: string;
  level: 2 | 3;
  text: string;
};

function textFromNode(node: JSONContent): string {
  if (node.type === "text" && typeof node.text === "string") {
    return node.text;
  }
  if (!node.content?.length) return "";
  return node.content.map(textFromNode).join("");
}

function slugifyHeading(text: string, used: Set<string>): string {
  const base =
    text
      .normalize("NFKD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "section";
  let id = base;
  let n = 0;
  while (used.has(id)) {
    n += 1;
    id = `${base}-${n}`;
  }
  used.add(id);
  return id;
}

function walk(node: JSONContent, out: BlogTocItem[], usedIds: Set<string>): void {
  if (node.type === "heading") {
    const level = node.attrs?.level;
    if (level === 2 || level === 3) {
      const text = textFromNode(node).trim();
      if (text) {
        out.push({
          id: slugifyHeading(text, usedIds),
          level,
          text,
        });
      }
    }
  }
  for (const child of node.content ?? []) {
    walk(child, out, usedIds);
  }
}

function normalizeDoc(value: unknown): JSONContent | null {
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
  return null;
}

function pickDocForLocale(raw: unknown, locale: "az" | "en" | "ru"): JSONContent | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }
  if ((raw as JSONContent).type === "doc") {
    return normalizeDoc(raw);
  }
  const o = raw as Record<string, unknown>;
  if (locale in o) {
    return normalizeDoc(o[locale]);
  }
  return null;
}


export function extractTocFromBlogContent(
  contentJson: unknown,
  locale: string,
): BlogTocItem[] {
  const loc = locale === "en" || locale === "ru" ? locale : "az";
  const doc = pickDocForLocale(contentJson, loc);
  if (!doc) return [];
  const out: BlogTocItem[] = [];
  const usedIds = new Set<string>();
  walk(doc, out, usedIds);
  return out;
}
