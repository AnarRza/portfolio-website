

export type FontOption = {
  key: string;
  label: string;
  googleName?: string;
  cssVar: string;
  fallback: string;
};

export const HEADING_FONTS: readonly FontOption[] = [
  {
    key: "instrument-serif",
    label: "Instrument Serif",
    cssVar: "--font-display",
    fallback: "ui-serif, Georgia, serif",
  },
  {
    key: "playfair-display",
    label: "Playfair Display",
    googleName: "Playfair_Display",
    cssVar: "--font-playfair-display",
    fallback: "ui-serif, serif",
  },
  {
    key: "merriweather",
    label: "Merriweather",
    googleName: "Merriweather",
    cssVar: "--font-merriweather",
    fallback: "ui-serif, serif",
  },
  {
    key: "space-grotesk",
    label: "Space Grotesk",
    googleName: "Space_Grotesk",
    cssVar: "--font-space-grotesk",
    fallback: "sans-serif",
  },
  {
    key: "poppins",
    label: "Poppins",
    googleName: "Poppins",
    cssVar: "--font-poppins",
    fallback: "sans-serif",
  },
  {
    key: "montserrat",
    label: "Montserrat",
    googleName: "Montserrat",
    cssVar: "--font-montserrat",
    fallback: "sans-serif",
  },
] as const;

export const BODY_FONTS: readonly FontOption[] = [
  {
    key: "geist-sans",
    label: "Geist Sans",
    cssVar: "--font-geist-sans",
    fallback: "system-ui, sans-serif",
  },
  {
    key: "inter",
    label: "Inter",
    googleName: "Inter",
    cssVar: "--font-inter",
    fallback: "sans-serif",
  },
  {
    key: "dm-sans",
    label: "DM Sans",
    googleName: "DM_Sans",
    cssVar: "--font-dm-sans",
    fallback: "sans-serif",
  },
  {
    key: "manrope",
    label: "Manrope",
    googleName: "Manrope",
    cssVar: "--font-manrope",
    fallback: "sans-serif",
  },
  {
    key: "work-sans",
    label: "Work Sans",
    googleName: "Work_Sans",
    cssVar: "--font-work-sans",
    fallback: "sans-serif",
  },
  {
    key: "nunito-sans",
    label: "Nunito Sans",
    googleName: "Nunito_Sans",
    cssVar: "--font-nunito-sans",
    fallback: "sans-serif",
  },
] as const;

export type FontSelection = { heading: string; body: string };

export const DEFAULT_FONTS: FontSelection = {
  heading: "instrument-serif",
  body: "geist-sans",
};

export function findFontOption(
  list: readonly FontOption[],
  key: string | undefined,
): FontOption {
  return list.find((f) => f.key === key) ?? list[0];
}
