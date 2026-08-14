/**
 * @file lib/auth/permissions.ts
 * @description Pure RBAC matrix: resources, actions, `hasPermission`, `canAccess`.
 *
 * WHY: Centralize role rules so API routes and nav stay consistent without DB reads.
 * HOW: `PERMISSION_MATRIX` keyed by Prisma `AdminRole`; helpers are pure functions.
 * ALTERNATIVES: DB-stored permissions (rejected: overkill for fixed staff matrix).
 *
 * @dependencies `@prisma/client` enum `AdminRole` (values only; no Prisma queries)
 * @sideEffects none
 */

import type { AdminRole } from "@prisma/client";

export type Resource =
  | "blog"
  | "case-studies"
  | "media"
  | "testimonials"
  | "trusted-companies"
  | "process"
  | "leads"
  | "newsletter"
  | "about"
  | "settings"
  | "team"
  | "audit"
  | "analytics"
  /** CMS slices not named in the matrix; same access as `settings` for ADMIN+. */
  | "site";

export type Action = "read" | "create" | "update" | "delete";

const S = (xs: readonly Action[]) => [...xs] as Action[];

/** Full CRUD */
const CRUD = S(["read", "create", "update", "delete"]);
const R = S(["read"]);
const RU = S(["read", "update"]);

type Matrix = Record<AdminRole, Record<Resource, readonly Action[]>>;

/**
 * Matrix matches product spec. `testimonials` for EDITOR: read + update (approve / status / featured only enforced in routes).
 */
export const PERMISSION_MATRIX: Matrix = {
  SUPER_ADMIN: {
    blog: CRUD,
    "case-studies": CRUD,
    media: CRUD,
    testimonials: CRUD,
    "trusted-companies": CRUD,
    process: CRUD,
    leads: CRUD,
    newsletter: CRUD,
    about: CRUD,
    settings: CRUD,
    team: CRUD,
    audit: R,
    analytics: R,
    site: CRUD,
  },
  ADMIN: {
    blog: CRUD,
    "case-studies": CRUD,
    media: CRUD,
    testimonials: CRUD,
    "trusted-companies": CRUD,
    process: CRUD,
    leads: CRUD,
    newsletter: CRUD,
    about: CRUD,
    settings: CRUD,
    team: [],
    audit: R,
    analytics: R,
    site: CRUD,
  },
  EDITOR: {
    blog: CRUD,
    "case-studies": CRUD,
    media: CRUD,
    testimonials: RU,
    "trusted-companies": CRUD,
    process: CRUD,
    leads: R,
    newsletter: R,
    about: R,
    settings: [],
    team: [],
    audit: [],
    analytics: R,
    site: RU,
  },
  VIEWER: {
    blog: R,
    "case-studies": R,
    media: R,
    testimonials: R,
    "trusted-companies": R,
    process: R,
    leads: R,
    newsletter: R,
    about: R,
    settings: [],
    team: [],
    audit: [],
    analytics: R,
    site: R,
  },
};

export function hasPermission(
  role: AdminRole,
  resource: Resource,
  action: Action,
): boolean {
  const allowed = PERMISSION_MATRIX[role]?.[resource];
  if (!allowed || allowed.length === 0) return false;
  return allowed.includes(action);
}

export function canAccess(role: AdminRole, resource: Resource): boolean {
  const allowed = PERMISSION_MATRIX[role]?.[resource];
  return !!allowed && allowed.length > 0;
}

/** UI: EDITOR sees only content modules per spec (leads/newsletter hidden). */
export function isNavPathVisibleForRole(
  path: string,
  role: AdminRole,
): boolean {
  if (path === "/admin/login") return false;
  if (path === "/admin/audit-log") return canAccess(role, "audit");
  if (path === "/admin/dashboard") return true;
  if (path === "/admin/settings/team") return role === "SUPER_ADMIN";

  const editorVisible = new Set([
    "/admin/blog",
    "/admin/blog-settings",
    "/admin/case-studies",
    "/admin/media",
    "/admin/testimonials",
    "/admin/trusted-companies",
    "/admin/process",
    "/admin/home",
    "/admin/analytics",
  ]);

  if (role === "EDITOR") {
    return editorVisible.has(path);
  }

  if (role === "VIEWER") {
    if (path.startsWith("/admin/settings")) return false;
    return true;
  }

  if (role === "ADMIN" || role === "SUPER_ADMIN") {
    return true;
  }

  return false;
}

/**
 * When the nav link is shown but all mutations should be treated as read-only in UI.
 */
export function isNavPathReadOnly(path: string, role: AdminRole): boolean {
  if (role === "VIEWER") {
    if (path === "/admin/dashboard") return false;
    return true;
  }
  if (role === "EDITOR") {
    return path === "/admin/testimonials";
  }
  return false;
}
