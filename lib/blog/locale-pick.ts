export function pickLocaleString(json: unknown, locale: string): string {
  if (typeof json === "string") return json;
  if (!json || typeof json !== "object" || Array.isArray(json)) return "";
  const o = json as Record<string, unknown>;
  const val = o[locale] ?? o.en ?? o.az ?? o.ru ?? "";
  return typeof val === "string" ? val : String(val ?? "");
}

export function estimateReadingMinutesFromContent(
  content: unknown,
  locale: string,
): number {
  const text = pickLocaleString(content, locale);
  if (!text) return 5;
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
