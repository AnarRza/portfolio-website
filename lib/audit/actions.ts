
export const AuditAction = {
  AUTH_LOGIN: "auth.login",
  AUTH_LOGIN_FAILURE: "auth.login_failure",
  AUTH_LOGIN_RATE_LIMITED: "auth.login_rate_limited",
  AUTH_LOGOUT: "auth.logout",

  BLOG_CREATE: "blog.create",
  BLOG_UPDATE: "blog.update",
  BLOG_DELETE: "blog.delete",

  CONFIG_UPDATE: "config.update",
  NAVBAR_UPDATE: "navbar.update",

  SEO_UPDATE: "seo.update",

  CONTACT_STATUS_UPDATE: "contact.status_update",
  CONTACT_PATCH: "contact.patch",
  CONTACT_DELETE: "contact.delete",
  CONTACT_BULK: "contact.bulk",
  CONTACT_SOFT_ARCHIVE: "contact.soft_archive",

  TESTIMONIAL_CREATE: "testimonial.create",
  TESTIMONIAL_UPDATE: "testimonial.update",
  TESTIMONIAL_DELETE: "testimonial.delete",
  TESTIMONIAL_STATUS: "testimonial.status",
  TESTIMONIAL_REORDER: "testimonial.reorder",
  TESTIMONIAL_PUBLIC_SUBMIT: "testimonial.public_submit",
} as const;

export type AuditActionName = (typeof AuditAction)[keyof typeof AuditAction];

export const AUDIT_ACTOR_SYSTEM = "system";
