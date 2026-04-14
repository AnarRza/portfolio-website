/**
 * @file lib/auth/admin-nav.ts
 * @description Canonical admin sidebar definitions + server-safe nav builder.
 *
 * WHY: Single source for `AdminLayout` and `/api/admin/nav-context`.
 * HOW: Filters with `isNavPathVisibleForRole` / `isNavPathReadOnly`.
 *
 * @dependencies @/lib/auth/permissions
 * @sideEffects none
 */

import type { AdminRole } from "@prisma/client";

import { isNavPathReadOnly, isNavPathVisibleForRole } from "@/lib/auth/permissions";

export type AdminNavIcon = "media" | undefined;

export type AdminNavDef = {
  path: string;
  label: string;
  icon?: AdminNavIcon;
};

export const ADMIN_NAV_DEFS: AdminNavDef[] = [
  { path: "/admin/dashboard", label: "Dashboard" },
  { path: "/admin/home", label: "Ana Səhifə" },
  { path: "/admin/analytics", label: "Analitika" },
  { path: "/admin/cv-builder", label: "CV Builder" },
  { path: "/admin/hero", label: "Hero" },
  { path: "/admin/about", label: "Haqqımda" },
  { path: "/admin/skills", label: "Bacarıqlar" },
  { path: "/admin/projects", label: "Layihələr" },
  { path: "/admin/selected-works", label: "Seçilmiş İşlər" },
  { path: "/admin/testimonials", label: "Rəylər" },
  { path: "/admin/case-studies", label: "Case Studies" },
  { path: "/admin/faq", label: "FAQ" },
  { path: "/admin/media", label: "Media", icon: "media" },
  { path: "/admin/blog", label: "Blog" },
  { path: "/admin/blog-settings", label: "Blog səhifəsi" },
  { path: "/admin/leads", label: "Leads" },
  { path: "/admin/newsletter", label: "Newsletter" },
  { path: "/admin/contact-config", label: "Əlaqə Ayarları" },
  { path: "/admin/settings/navigation", label: "Naviqasiya" },
  { path: "/admin/seo", label: "SEO" },
  { path: "/admin/marketing", label: "Marketing" },
  { path: "/admin/settings/gdpr", label: "GDPR" },
  { path: "/admin/settings", label: "Ayarlar" },
  { path: "/admin/settings/profile", label: "Profil" },
  { path: "/admin/settings/webhooks", label: "Webhooks" },
  { path: "/admin/settings/team", label: "Komanda" },
];

export type AdminNavItemDto = {
  path: string;
  label: string;
  href: string;
  icon?: AdminNavIcon;
  /** UI badge only — links stay clickable for read-only areas. */
  readonly: boolean;
};

export function buildAdminNavItems(
  locale: string,
  role: AdminRole,
): AdminNavItemDto[] {
  return ADMIN_NAV_DEFS.filter((d) => isNavPathVisibleForRole(d.path, role)).map(
    (d) => ({
      path: d.path,
      label: d.label,
      href: `/${locale}${d.path}`,
      icon: d.icon,
      readonly: isNavPathReadOnly(d.path, role),
    }),
  );
}
