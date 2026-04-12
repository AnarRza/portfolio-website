/**
 * @file nav-footer-public.ts
 * @description Public DTO shapes for navbar/footer (shared by server service + client layout components).
 *
 * WHY: `nav-footer.service` imports Prisma; client components should import types from here only.
 * HOW: Mirror of `PublicNavbarDto` / `PublicFooterDto` in service — keep in sync manually.
 * ALTERNATIVES: z.infer from Zod public schema (rejected: extra parse layer on hot path).
 *
 * @dependencies none
 * @sideEffects none
 */

export type PublicNavLink = {
  id: string;
  label: string;
  url: string;
  newTab: boolean;
  icon?: string;
  children?: PublicNavLink[];
};

export type PublicNavbarDto = {
  logoType: "text" | "image";
  logoLabel: string;
  logoImageUrl: string | null;
  logoAlt: string | null;
  links: PublicNavLink[];
  cta: {
    label: string;
    url: string | null;
    style: "primary" | "secondary" | "ghost";
    visible: boolean;
  };
  announcement: {
    active: boolean;
    text: string;
    url: string | null;
    color: string | null;
    closable: boolean;
  };
  isSticky: boolean;
  transparentHero: boolean;
};

export type PublicFooterLink = {
  id: string;
  label: string;
  url: string;
  newTab: boolean;
};

export type PublicFooterColumn = {
  id: string;
  title: string;
  links: PublicFooterLink[];
};

export type PublicSocialLink = {
  id: string;
  platform: string;
  icon: string;
  url: string;
};

export type PublicFooterDto = {
  logoType: "text" | "image";
  logoLabel: string;
  logoImageUrl: string | null;
  about: string;
  columns: PublicFooterColumn[];
  socialLinks: PublicSocialLink[];
  newsletter: {
    show: boolean;
    title: string;
    placeholder: string;
  };
  copyright: string;
  bottomLinks: PublicFooterLink[];
  footerStyle: "dark" | "light" | "brand";
};
