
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
