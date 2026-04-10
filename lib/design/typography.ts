// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Strict type scale (1.25 ratio) so marketing pages feel editorial — hierarchy is obvious without arbitrary font sizes.
// ⚡ DESIGN DECISION: Named text styles (h1–caption) map to utility classes in `globals.css` (`.ds-text-*`) for SSR-safe, zero-runtime typography.
// 🔄 ALTERNATIVES: Only Tailwind `text-lg` utilities (rejected: harder to enforce ratio + line-height pairing); fluid `clamp()` per breakpoint (Phase 2).
// ♿ ACCESSIBILITY: Line-height ≥ 1.4 on body sizes; display sizes use tighter leading but only for short headings (paired with `text-balance` in layout).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

/** Major third ratio ≈ 1.25 — sizes rounded to px for crisp rendering */
export const fontSizesPx = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  "2xl": 24,
  "3xl": 30,
  "4xl": 36,
  "5xl": 48,
  "6xl": 60,
  "7xl": 72,
} as const;

export type FontSizeToken = keyof typeof fontSizesPx;

export const lineHeights: Record<FontSizeToken, number> = {
  xs: 1.5,
  sm: 1.5,
  base: 1.55,
  lg: 1.55,
  xl: 1.45,
  "2xl": 1.35,
  "3xl": 1.25,
  "4xl": 1.2,
  "5xl": 1.1,
  "6xl": 1.05,
  "7xl": 1.05,
};

/** Tracking: display tighter, UI looser */
export const letterSpacingEm: Partial<Record<FontSizeToken, string>> & {
  overline: string;
  caption: string;
} = {
  "5xl": "-0.02em",
  "6xl": "-0.02em",
  "7xl": "-0.03em",
  overline: "0.08em",
  caption: "0.01em",
};

/**
 * Semantic roles → CSS class names (defined in `app/globals.css` @layer components).
 * Use on headings / paragraphs for consistent editorial rhythm.
 */
export const textStyles = {
  h1: "ds-text-h1",
  h2: "ds-text-h2",
  h3: "ds-text-h3",
  h4: "ds-text-h4",
  h5: "ds-text-h5",
  h6: "ds-text-h6",
  body: "ds-text-body",
  bodyLarge: "ds-text-body-lg",
  caption: "ds-text-caption",
  overline: "ds-text-overline",
  code: "ds-text-code",
} as const;

export type TextStyleName = keyof typeof textStyles;
