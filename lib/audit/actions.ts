
export const AuditAction = {
  AUTH_LOGIN: "auth.login",
  AUTH_LOGIN_FAILURE: "auth.login_failure",
  AUTH_LOGIN_RATE_LIMITED: "auth.login_rate_limited",
  AUTH_LOGOUT: "auth.logout",
  AUTH_PASSWORD_CHANGE: "auth.password_change",
  AUTH_PASSWORD_RESET: "auth.password_reset",
  AUTH_TWO_FACTOR_SETUP: "auth.two_factor_setup",
  AUTH_TWO_FACTOR_DISABLE: "auth.two_factor_disable",
  AUTH_TWO_FACTOR_LOGIN: "auth.two_factor_login",

  WEBHOOK_CONFIG_UPDATE: "webhook.config_update",

  BLOG_CREATE: "blog.create",
  BLOG_UPDATE: "blog.update",
  BLOG_DELETE: "blog.delete",

  CONFIG_UPDATE: "config.update",
  NAVBAR_UPDATE: "navbar.update",
  FOOTER_UPDATE: "footer.update",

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

  CASE_STUDY_CREATE: "case_study.create",
  CASE_STUDY_UPDATE: "case_study.update",
  CASE_STUDY_DELETE: "case_study.delete",
  CASE_STUDY_STATUS: "case_study.status",
  CASE_STUDY_REORDER: "case_study.reorder",

  TRUSTED_COMPANY_CREATE: "trusted_company.create",
  TRUSTED_COMPANY_UPDATE: "trusted_company.update",
  TRUSTED_COMPANY_DELETE: "trusted_company.delete",
  TRUSTED_COMPANY_REORDER: "trusted_company.reorder",
  TRUSTED_SECTION_SETTINGS_UPDATE: "trusted_section_settings.update",

  PROCESS_STEP_CREATE: "process_step.create",
  PROCESS_STEP_UPDATE: "process_step.update",
  PROCESS_STEP_DELETE: "process_step.delete",
  PROCESS_STEP_REORDER: "process_step.reorder",
  PROCESS_SECTION_SETTINGS_UPDATE: "process_section_settings.update",

  MEDIA_UPLOAD: "media.upload",
  MEDIA_UPDATE: "media.update",
  MEDIA_DELETE: "media.delete",
  MEDIA_BULK_DELETE: "media.bulk_delete",

  NEWSLETTER_SUBSCRIBER_CREATE: "newsletter.subscriber_create",
  NEWSLETTER_SUBSCRIBER_UPDATE: "newsletter.subscriber_update",
  NEWSLETTER_SUBSCRIBER_DELETE: "newsletter.subscriber_delete",
  NEWSLETTER_SUBSCRIBER_BULK: "newsletter.subscriber_bulk",
  NEWSLETTER_SUBSCRIBER_IMPORT: "newsletter.subscriber_import",
  NEWSLETTER_CAMPAIGN_CREATE: "newsletter.campaign_create",
  NEWSLETTER_CAMPAIGN_UPDATE: "newsletter.campaign_update",
  NEWSLETTER_CAMPAIGN_DELETE: "newsletter.campaign_delete",
  NEWSLETTER_CAMPAIGN_SEND: "newsletter.campaign_send",
  NEWSLETTER_CAMPAIGN_TEST: "newsletter.campaign_test",
  NEWSLETTER_CAMPAIGN_SCHEDULE: "newsletter.campaign_schedule",
  NEWSLETTER_CAMPAIGN_CANCEL_SCHEDULE: "newsletter.campaign_cancel_schedule",
  NEWSLETTER_CAMPAIGN_DUPLICATE: "newsletter.campaign_duplicate",
  NEWSLETTER_WEBHOOK: "newsletter.webhook_event",

  GDPR_CONFIG_UPDATE: "gdpr.config_update",

  TEAM_INVITE: "team.invite",
  TEAM_INVITE_RESEND: "team.invite_resend",
  TEAM_ACCEPT_INVITE: "team.accept_invite",
  TEAM_ROLE_UPDATE: "team.role_update",
  TEAM_DEACTIVATE: "team.deactivate",
  TEAM_REACTIVATE: "team.reactivate",
} as const;

export type AuditActionName = (typeof AuditAction)[keyof typeof AuditAction];

export const AUDIT_ACTOR_SYSTEM = "system";
