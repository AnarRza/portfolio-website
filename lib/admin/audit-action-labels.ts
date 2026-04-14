import { AuditAction, type AuditActionName } from "@/lib/audit/actions";

const ACTION_VALUES = new Set<string>(Object.values(AuditAction));

function isKnownAction(a: string): a is AuditActionName {
  return ACTION_VALUES.has(a);
}

/**
 * Short Azerbaijani label + emoji for audit log rows (search + dashboard).
 */
export function formatAuditActionAz(action: string): { icon: string; text: string } {
  if (!isKnownAction(action)) {
    return { icon: "📋", text: action };
  }
  switch (action) {
    case AuditAction.BLOG_CREATE:
      return { icon: "📝", text: "Blog yazısı yaradıldı" };
    case AuditAction.BLOG_UPDATE:
      return { icon: "📝", text: "Blog yazısı yeniləndi" };
    case AuditAction.BLOG_DELETE:
      return { icon: "🗑", text: "Blog yazısı silindi" };
    case AuditAction.TESTIMONIAL_CREATE:
      return { icon: "💬", text: "Rəy əlavə edildi" };
    case AuditAction.TESTIMONIAL_UPDATE:
      return { icon: "💬", text: "Rəy yeniləndi" };
    case AuditAction.TESTIMONIAL_DELETE:
      return { icon: "🗑", text: "Rəy silindi" };
    case AuditAction.TESTIMONIAL_STATUS:
      return { icon: "✅", text: "Rəy statusu dəyişdi" };
    case AuditAction.TESTIMONIAL_REORDER:
      return { icon: "↕️", text: "Rəylər sıralandı" };
    case AuditAction.TESTIMONIAL_PUBLIC_SUBMIT:
      return { icon: "📩", text: "Yeni rəy təqdimi" };
    case AuditAction.CASE_STUDY_CREATE:
      return { icon: "💼", text: "Case study yaradıldı" };
    case AuditAction.CASE_STUDY_UPDATE:
      return { icon: "💼", text: "Case study yeniləndi" };
    case AuditAction.CASE_STUDY_DELETE:
      return { icon: "🗑", text: "Case study silindi" };
    case AuditAction.CASE_STUDY_STATUS:
      return { icon: "🏷", text: "Case study statusu dəyişdi" };
    case AuditAction.CASE_STUDY_REORDER:
      return { icon: "↕️", text: "Case study sıralandı" };
    case AuditAction.CONTACT_STATUS_UPDATE:
      return { icon: "📧", text: "Müraciət statusu yeniləndi" };
    case AuditAction.CONTACT_PATCH:
      return { icon: "📧", text: "Müraciət redaktə edildi" };
    case AuditAction.CONTACT_DELETE:
      return { icon: "🗑", text: "Müraciət silindi" };
    case AuditAction.CONTACT_BULK:
      return { icon: "📧", text: "Müraciətlər toplu əməliyyat" };
    case AuditAction.CONTACT_SOFT_ARCHIVE:
      return { icon: "📦", text: "Müraciət arxivləndi" };
    case AuditAction.AUTH_LOGIN:
      return { icon: "🔐", text: "Giriş" };
    case AuditAction.AUTH_LOGOUT:
      return { icon: "🚪", text: "Çıxış" };
    case AuditAction.AUTH_PASSWORD_CHANGE:
      return { icon: "🔒", text: "Şifrə dəyişdirildi" };
    case AuditAction.AUTH_PASSWORD_RESET:
      return { icon: "🔑", text: "Şifrə sıfırlama linki ilə yeniləndi" };
    case AuditAction.AUTH_TWO_FACTOR_SETUP:
      return { icon: "🛡", text: "2FA aktivləşdi" };
    case AuditAction.AUTH_TWO_FACTOR_DISABLE:
      return { icon: "🛡", text: "2FA söndürüldü" };
    case AuditAction.NAVBAR_UPDATE:
      return { icon: "🧭", text: "Navbar yeniləndi" };
    case AuditAction.FOOTER_UPDATE:
      return { icon: "⬇️", text: "Footer yeniləndi" };
    case AuditAction.CONFIG_UPDATE:
      return { icon: "⚙️", text: "Konfiqurasiya yeniləndi" };
    case AuditAction.SEO_UPDATE:
      return { icon: "🔎", text: "SEO yeniləndi" };
    case AuditAction.MEDIA_UPLOAD:
      return { icon: "🖼", text: "Media yükləndi" };
    case AuditAction.MEDIA_UPDATE:
      return { icon: "🖼", text: "Media yeniləndi" };
    case AuditAction.MEDIA_DELETE:
      return { icon: "🗑", text: "Media silindi" };
    case AuditAction.MEDIA_BULK_DELETE:
      return { icon: "🗑", text: "Media toplu silindi" };
    case AuditAction.GDPR_CONFIG_UPDATE:
      return { icon: "🍪", text: "GDPR ayarları yeniləndi" };
    case AuditAction.WEBHOOK_CONFIG_UPDATE:
      return { icon: "🔗", text: "Webhook konfiqurasiyası" };
    default:
      return { icon: "📋", text: action };
  }
}
