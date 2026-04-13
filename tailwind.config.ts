import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--ds-color-bg)",
        foreground: "var(--ds-color-fg)",
        muted: "var(--ds-color-fg-muted)",
        subtle: "var(--ds-color-fg-subtle)",
        border: "var(--ds-color-border)",
        primary: "var(--ds-color-primary)",
        "primary-fg": "var(--ds-color-primary-fg)",
        accent: "var(--ds-color-accent)",
        "accent-fg": "var(--ds-color-accent-fg)",
        success: "var(--ds-color-success)",
        warning: "var(--ds-color-warning)",
        danger: "var(--ds-color-danger)",
        ring: "var(--ds-color-ring)",
        elevated: "var(--ds-color-bg-elevated)",
        /* legacy */
        secondary: "var(--ds-color-accent)",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-geist-sans)", "serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      spacing: {
        ds: "var(--ds-space-ds, 4px)",
      },
      borderRadius: {
        ds: "var(--ds-radius-md)",
        "ds-lg": "var(--ds-radius-lg)",
        "ds-xl": "var(--ds-radius-xl)",
        "ds-2xl": "var(--ds-radius-2xl)",
      },
      boxShadow: {
        ds: "var(--ds-shadow-md)",
        "ds-sm": "var(--ds-shadow-sm)",
        "ds-lg": "var(--ds-shadow-lg)",
        "ds-xl": "var(--ds-shadow-xl)",
      },
      transitionDuration: {
        fast: "150ms",
        base: "250ms",
        slow: "400ms",
      },
      zIndex: {
        dropdown: "var(--ds-z-dropdown)",
        sticky: "var(--ds-z-sticky)",
        overlay: "var(--ds-z-overlay)",
        modal: "var(--ds-z-modal)",
        toast: "var(--ds-z-toast)",
      },
      animation: {
        blob: "blob 7s infinite",
        shimmer: "shimmer 1.5s ease-in-out infinite",
      },
      keyframes: {
        blob: {
          "0%": { transform: "translate(0px, 0px) scale(1)" },
          "33%": { transform: "translate(30px, -50px) scale(1.1)" },
          "66%": { transform: "translate(-20px, 20px) scale(0.9)" },
          "100%": { transform: "translate(0px, 0px) scale(1)" },
        },
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
      },
    },
  },
  plugins: [typography],
};

export default config;
