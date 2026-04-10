// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Single source of truth for spacing, elevation, motion, and z-index so admin “brand settings” can map to CSS variables without magic numbers in JSX.
// ⚡ DESIGN DECISION: 4px grid + semantic color roles (not raw hex in components) → “Refined Editorial / Modern SaaS” consistency.
// 🔄 ALTERNATIVES: Tailwind-only config (rejected: harder to drive from JSON admin later); CSS-in-JS theme object (rejected: this stack is Tailwind + CSS vars).
// ♿ ACCESSIBILITY: Semantic tokens for success/warning/danger keep status UI distinguishable beyond hue (pair with icons/text in components).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

/** 4px base grid — use for padding, gap, layout rhythm */
export const spacingPx = [4, 8, 12, 16, 24, 32, 48, 64, 96, 128] as const;
export type SpacingStep = (typeof spacingPx)[number];

/** Maps step → Tailwind-like key (1 = 4px … 10 = 128px) */
export const spacingScale = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 24,
  6: 32,
  7: 48,
  8: 64,
  9: 96,
  10: 128,
} as const;

/** CSS custom property names — values live in `app/globals.css` (:root / .dark) */
export const cssVars = {
  color: {
    bg: "--ds-color-bg",
    bgMuted: "--ds-color-bg-muted",
    bgElevated: "--ds-color-bg-elevated",
    fg: "--ds-color-fg",
    fgMuted: "--ds-color-fg-muted",
    fgSubtle: "--ds-color-fg-subtle",
    border: "--ds-color-border",
    borderStrong: "--ds-color-border-strong",
    primary: "--ds-color-primary",
    primaryFg: "--ds-color-primary-fg",
    accent: "--ds-color-accent",
    accentFg: "--ds-color-accent-fg",
    success: "--ds-color-success",
    successFg: "--ds-color-success-fg",
    warning: "--ds-color-warning",
    warningFg: "--ds-color-warning-fg",
    danger: "--ds-color-danger",
    dangerFg: "--ds-color-danger-fg",
    ring: "--ds-color-ring",
    overlay: "--ds-color-overlay",
  },
  radius: {
    sm: "--ds-radius-sm",
    md: "--ds-radius-md",
    lg: "--ds-radius-lg",
    xl: "--ds-radius-xl",
    "2xl": "--ds-radius-2xl",
    full: "--ds-radius-full",
  },
  shadow: {
    none: "--ds-shadow-none",
    sm: "--ds-shadow-sm",
    md: "--ds-shadow-md",
    lg: "--ds-shadow-lg",
    xl: "--ds-shadow-xl",
  },
  motion: {
    fast: "--ds-duration-fast",
    base: "--ds-duration-base",
    slow: "--ds-duration-slow",
    easeOut: "--ds-ease-out",
    easeInOut: "--ds-ease-in-out",
  },
  z: {
    base: "--ds-z-base",
    dropdown: "--ds-z-dropdown",
    sticky: "--ds-z-sticky",
    overlay: "--ds-z-overlay",
    modal: "--ds-z-modal",
    toast: "--ds-z-toast",
  },
} as const;

export const radiiPx = { sm: 4, md: 8, lg: 12, xl: 16, "2xl": 24, full: 9999 } as const;

export const shadows = ["none", "sm", "md", "lg", "xl"] as const;
export type ShadowToken = (typeof shadows)[number];

export const transitionsMs = { fast: 150, base: 250, slow: 400 } as const;

export const zLayers = {
  base: 0,
  dropdown: 50,
  sticky: 100,
  overlay: 200,
  modal: 300,
  toast: 400,
} as const;

/**
 * @description Helper for admin settings UI: list of human-readable token keys that map to CSS vars.
 */
export const brandColorKeys = ["primary", "accent", "success", "warning", "danger"] as const;
