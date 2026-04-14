

export const HOME_ADMIN_SECTIONS = [
  "hero",
  "social_proof",
  "metrics",
  "skills",
  "process",
  "pricing",
  "testimonials",
  "blog",
  "faq",
  "contact",
  "seo",
] as const;

export type HomeAdminSection = (typeof HOME_ADMIN_SECTIONS)[number];

export function isHomeAdminSection(s: string): s is HomeAdminSection {
  return (HOME_ADMIN_SECTIONS as readonly string[]).includes(s);
}

export type SiteConfigWriteMeta = {
  key: string;
  group: string;
  label: string;
};

export function listWriteTargetsForSection(
  section: HomeAdminSection,
): SiteConfigWriteMeta[] {
  switch (section) {
    case "hero":
      return [
        { key: "hero.availability", group: "hero", label: "Hero availability" },
        { key: "hero.name", group: "hero", label: "Hero name" },
        { key: "hero.roles", group: "hero", label: "Hero roles" },
        { key: "hero.bio", group: "hero", label: "Hero bio" },
        { key: "hero.stats", group: "hero", label: "Hero stats" },
        { key: "hero.photo", group: "hero", label: "Hero photo URL" },
        { key: "hero.cta", group: "hero", label: "Hero CTAs" },
        { key: "hero.floatingCards", group: "hero", label: "Hero floating cards" },
      ];
    case "social_proof":
      return [{ key: "social_proof", group: "marketing", label: "Social proof" }];
    case "metrics":
      return [
        { key: "metrics.counters", group: "marketing", label: "Home metrics" },
      ];
    case "skills":
      return [
        { key: "skills.heading", group: "skills", label: "Skills heading" },
        { key: "skills.subtitle", group: "skills", label: "Skills subtitle" },
        { key: "skills.overline", group: "skills", label: "Skills overline" },
        { key: "skills.items", group: "skills", label: "Skills items" },
      ];
    case "process":
      return [
        { key: "process.steps", group: "process", label: "Process steps" },
        { key: "process.heading", group: "process", label: "Process heading" },
        { key: "process.subtitle", group: "process", label: "Process subtitle" },
        { key: "process.overline", group: "process", label: "Process overline" },
      ];
    case "pricing":
      return [
        { key: "pricing.tiers", group: "pricing", label: "Pricing tiers" },
        { key: "pricing.heading", group: "pricing", label: "Pricing heading" },
        { key: "pricing.guarantee", group: "pricing", label: "Pricing guarantee" },
      ];
    case "testimonials":
      return [
        {
          key: "testimonials.meta",
          group: "testimonials",
          label: "Testimonials meta",
        },
      ];
    case "blog":
      return [
        { key: "blog_home.heading", group: "blog", label: "Blog home heading" },
        { key: "blog_home.overline", group: "blog", label: "Blog home overline" },
        {
          key: "blog_home.postsLimit",
          group: "blog",
          label: "Blog home posts count",
        },
      ];
    case "faq":
      return [
        { key: "faq.items", group: "faq", label: "FAQ items" },
        { key: "faq.categories", group: "faq", label: "FAQ categories" },
        { key: "faq.heading", group: "faq", label: "FAQ heading" },
        { key: "faq.subtitle", group: "faq", label: "FAQ subtitle" },
        { key: "faq.title", group: "faq", label: "FAQ title (legacy)" },
      ];
    case "contact":
      return [
        { key: "contact.heading", group: "contact", label: "Contact heading" },
        { key: "contact.subtitle", group: "contact", label: "Contact subtitle" },
        { key: "contact.subjects", group: "contact", label: "Contact subjects" },
        {
          key: "contact.responseTime",
          group: "contact",
          label: "Contact response time",
        },
        {
          key: "contact.miniProof",
          group: "contact",
          label: "Contact mini proof",
        },
      ];
    case "seo":
      return [];
    default:
      return [];
  }
}
