export const PREVIEW_MESSAGE_SOURCE = "portfolio-preview" as const;

export type PreviewParentToChild =
  | { type: "HIGHLIGHT_SECTION"; section: string; source: typeof PREVIEW_MESSAGE_SOURCE }
  | { type: "SCROLL_TO_SECTION"; section: string; source: typeof PREVIEW_MESSAGE_SOURCE };

export type PreviewChildToParent =
  | { type: "READY"; source: typeof PREVIEW_MESSAGE_SOURCE }
  | { type: "SCROLL_POSITION"; y: number; source: typeof PREVIEW_MESSAGE_SOURCE };

export function isPreviewParentMessage(
  data: unknown,
): data is PreviewParentToChild {
  if (data === null || typeof data !== "object") return false;
  const o = data as Record<string, unknown>;
  if (o.source !== PREVIEW_MESSAGE_SOURCE) return false;
  if (o.type === "HIGHLIGHT_SECTION" && typeof o.section === "string")
    return true;
  if (o.type === "SCROLL_TO_SECTION" && typeof o.section === "string")
    return true;
  return false;
}

export function isPreviewChildMessage(
  data: unknown,
): data is PreviewChildToParent {
  if (data === null || typeof data !== "object") return false;
  const o = data as Record<string, unknown>;
  if (o.source !== PREVIEW_MESSAGE_SOURCE) return false;
  if (o.type === "READY") return true;
  if (
    o.type === "SCROLL_POSITION" &&
    typeof o.y === "number" &&
    Number.isFinite(o.y)
  )
    return true;
  return false;
}
