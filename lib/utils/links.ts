/**
 * @file lib/utils/links.ts
 * @description Central link constants for marketing pages.
 * WHY: Avoid duplicated hardcoded URLs and keep anchors aligned with section ids.
 * HOW: Import `SITE_LINKS` in components; use `next-intl` `Link` with pathnames only (no locale prefix).
 */

export const SITE_LINKS = {
  home: "/",
  about: "/about",
  blog: "/blog",
  caseStudies: "/case-studies",
  testimonials: "/testimonials",
  contact: "/contact",
  cookiePolicy: "/cookie-policy",
  privacy: "/privacy-policy",

  anchors: {
    projects: "#case-studies",
    contact: "#contact",
    services: "#services",
    process: "#process",
    pricing: "#pricing",
    testimonials: "#testimonials",
    blog: "#blog",
    faq: "#faq",
  },
} as const;
