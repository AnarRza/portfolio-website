/**
 * @file lib/auth/admin-nav.ts
 * @description Canonical admin sidebar definitions + server-safe nav builder.
 *
 * WHY: Single source for `AdminLayout` and `/api/admin/nav-context`.
 * HOW: Filters with `isNavPathVisibleForRole` / `isNavPathReadOnly`, grouped nav metadata.
 *
 * @dependencies @/lib/auth/permissions
 * @sideEffects none
 */

import type { AdminRole } from "@prisma/client";

import {
  canAccess,
  isNavPathReadOnly,
  isNavPathVisibleForRole,
} from "@/lib/auth/permissions";

export type AdminNavIcon = "media" | undefined;

export type AdminNavGroupId =
  | "content"
  | "customers"
  | "design"
  | "settings"
  | "analytics";

export const ADMIN_NAV_GROUP_ORDER: readonly AdminNavGroupId[] = [
  "content",
  "customers",
  "design",
  "settings",
  "analytics",
] as const;

export const ADMIN_NAV_GROUP_LABELS: Record<AdminNavGroupId, string> = {
  content: "📊 MƏZMUN",
  customers: "📬 MÜŞTƏRİLƏR",
  design: "🎨 DİZAYN",
  settings: "⚙️ AYARLAR",
  analytics: "📈 ANALİTİKA",
};

export type AdminNavDef = {
  path: string;
  label: string;
  icon?: AdminNavIcon;
  group: AdminNavGroupId;
};

/**
 * Order defines sidebar order within each group.
 */
export const ADMIN_NAV_DEFS: AdminNavDef[] = [
  { path: "/admin/dashboard", label: "Dashboard", group: "content" },
  { path: "/admin/home", label: "Ana Səhifə", group: "content" },
  { path: "/admin/about", label: "Haqqımda", group: "content" },
  { path: "/admin/blog", label: "Blog", group: "content" },
  { path: "/admin/case-studies", label: "Keislər", group: "content" },
  { path: "/admin/testimonials", label: "Rəylər", group: "content" },
  { path: "/admin/trusted-companies", label: "Etibar edən şirkətlər", group: "content" },
  { path: "/admin/services", label: "Xidmətlər", group: "content" },
  { path: "/admin/projects", label: "Layihələr", group: "content" },
  { path: "/admin/selected-works", label: "Seçilmiş İşlər", group: "content" },
  { path: "/admin/faq", label: "FAQ", group: "content" },
  { path: "/admin/pricing", label: "Qiymətləndirmə", group: "content" },
  { path: "/admin/process", label: "Xidmət Prosesi", group: "content" },
  { path: "/admin/blog-settings", label: "Blog səhifəsi", group: "content" },
  { path: "/admin/leads", label: "Müraciətlər", group: "customers" },
  { path: "/admin/newsletter", label: "Newsletter", group: "customers" },
  { path: "/admin/hero", label: "Hero", group: "design" },
  { path: "/admin/media", label: "Media kitabxanası", icon: "media", group: "design" },
  { path: "/admin/cv-builder", label: "CV Builder", group: "design" },
  { path: "/admin/settings/navigation", label: "Naviqasiya", group: "settings" },
  { path: "/admin/settings", label: "Brand", group: "settings" },
  { path: "/admin/settings/gdpr", label: "GDPR", group: "settings" },
  { path: "/admin/settings/profile", label: "Profil", group: "settings" },
  { path: "/admin/settings/webhooks", label: "Webhooks", group: "settings" },
  { path: "/admin/settings/team", label: "Komanda", group: "settings" },
  { path: "/admin/contact-config", label: "Əlaqə Ayarları", group: "settings" },
  { path: "/admin/seo", label: "SEO", group: "settings" },
  { path: "/admin/marketing", label: "Marketing", group: "settings" },
  { path: "/admin/analytics", label: "Analitika", group: "analytics" },
  { path: "/admin/audit-log", label: "Audit Log", group: "analytics" },
];

export type AdminNavItemDto = {
  path: string;
  label: string;
  href: string;
  icon?: AdminNavIcon;
  group: AdminNavGroupId;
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
      group: d.group,
      readonly: isNavPathReadOnly(d.path, role),
    }),
  );
}
