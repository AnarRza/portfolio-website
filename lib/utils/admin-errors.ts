/**
 * Centralized Azerbaijani copy for admin errors (what / why / fix).
 * Used by uploads, forms, and fetch surfaces — keep messages consistent.
 */

export const IMAGE_MAX_MB = 10;
export const PDF_MAX_MB = 50;

export type AdminErrorBlock = {
  /** What happened (short heading). */
  title: string;
  /** Why it happened. */
  description: string;
  /** What the user should do (shown in expandable toast details). */
  help: string;
};

const ACCEPTED_LINE =
  "Qəbul olunanlar: JPG, PNG, WEBP, GIF, SVG, PDF (şəkillər serverdə çox vaxt WebP-yə çevrilir).";
const HEIC_LINE =
  "iPhone fotosu (.heic / .heif) istifadə edirsinizsə, əvvəlcə JPG və ya PNG-ə çevirin.";

function block(title: string, description: string, help: string): AdminErrorBlock {
  return { title, description, help };
}

export const AdminErrors = {
  UNSUPPORTED_FILE_TYPE: (ext: string): AdminErrorBlock =>
    block(
      "Dəstəklənməyən fayl tipi",
      ext
        ? `“.${ext}” fayl tipi qəbul edilmir — server bu formatı təhlükəsiz şəkildə emal edə bilmir.`
        : "Fayl tipi qəbul edilmir — uzantı və ya MIME növü uyğun deyil.",
      `${ACCEPTED_LINE}\n${HEIC_LINE}`,
    ),

  FILE_TOO_LARGE: (sizeMb: number, maxMb: number, kind: "image" | "pdf"): AdminErrorBlock => {
    const capHint =
      kind === "pdf"
        ? `PDF üçün maksimum ${PDF_MAX_MB}MB təyin olunub.`
        : `Şəkillər üçün maksimum ${IMAGE_MAX_MB}MB təyin olunub (PDF üçün ${PDF_MAX_MB}MB).`;
    return block(
      "Fayl çox böyükdür",
      `Seçdiyiniz fayl təxminən ${sizeMb}MB-dir; icazə verilən maksimum bu növ üçün ${maxMb}MB-dır.`,
      `${capHint}\nÖlçünü azaltmaq üçün squoosh.app və ya OS alətindən istifadə edin.`,
    );
  },

  STORAGE_NOT_CONFIGURED: block(
    "Yükləmə xidməti işləmir",
    "Supabase Storage üçün lazımi environment dəyişənləri tapılmadı.",
    "Admin: NEXT_PUBLIC_SUPABASE_URL və SUPABASE_SERVICE_ROLE_KEY dəyərləri .env.local faylında mövcud olmalıdır (server yenidən başladılmalıdır).",
  ),

  SESSION_EXPIRED: block(
    "Sessiyanız başa çatıb",
    "Təhlükəsizlik səbəbindən sorğu icra olunmadı — cookie sessiyası etibarsızdır və ya vaxtı bitib.",
    "Yenidən daxil olun və əməliyyatı təkrarlayın.",
  ),

  DUPLICATE_SLUG: (slug: string): AdminErrorBlock =>
    block(
      "Bu slug artıq mövcuddur",
      `“${slug}” identifikatoru başqa yazıda istifadə olunur — verilənlər bazasında unikallıq pozulmaz.`,
      `Alternativ slug seçin, məsələn: “${slug}-2”, “${slug}-yeni” və ya başlığa uyğun qısa başqa ad.`,
    ),

  NETWORK_ERROR: block(
    "Şəbəkə xətası",
    "Brauzer serverə çata bilmədi — sorğu göndərilmədi və ya cavab alınmadı.",
    "İnternet bağlantınızı yoxlayın, VPN/proksi söndürün və səhifəni yeniləyib yenidən cəhd edin.",
  ),

  UPLOAD_FAILED_GENERIC: block(
    "Yükləmə uğursuz oldu",
    "Server gözlənilməz cavab qaytardı və ya əməliyyat tamamlanmadı.",
    "Bir az sonra yenidən cəhd edin. Problem davam edərsə administratorla əlaqə saxlayın.",
  ),

  DATA_SAVE_FAILED: block(
    "Məlumat saxlanılmadı",
    "Server məlumatı yazmaqdan imtina etdi və ya gözlənilməz xəta baş verdi.",
    "Bir az sonra yenidən cəhd edin. Problem davam edərsə administratorla əlaqə saxlayın.",
  ),

  DATA_LOAD_FAILED: block(
    "Məlumatlar yüklənmədi",
    "Siyahı və ya əlavə məlumat API-dən alınmadı — server xətası və ya sorğu rədd edildi.",
    "Səhifəni yeniləyin. Əgər təkrarlanırsa, sessiyanızı yoxlayın və ya administratorla əlaqə saxlayın.",
  ),

  VALIDATION_REQUIRED: (lines: string[]): AdminErrorBlock =>
    block(
      "Məcburi sahələr doldurulmayıb",
      "Formanı göndərmək üçün tələb olunan sahələr boşdur və ya formatı yanlışdır.",
      lines.length
        ? `Aşağıdakıları düzəldin:\n${lines.map((l) => `• ${l}`).join("\n")}`
        : "Bütün məcburi sahələri doldurun və formatı yoxlayın.",
    ),
} as const;

export function extensionFromFilename(filename: string): string {
  const base = filename.trim();
  const i = base.lastIndexOf(".");
  if (i < 0 || i === base.length - 1) return "";
  return base.slice(i + 1).toLowerCase();
}

export function fileSizeMbOneDecimal(file: File): number {
  return Math.round((file.size / (1024 * 1024)) * 10) / 10;
}

const ALLOWED_MEDIA_EXT = new Set([
  "jpg",
  "jpeg",
  "png",
  "webp",
  "gif",
  "svg",
  "avif",
  "pdf",
]);

const HEIC_EXT = new Set(["heic", "heif"]);

const ALLOWED_CLIENT_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/avif",
  "application/pdf",
]);

/** Client-side check before POST /api/admin/media (same rules as server, friendlier UX). */
export function validateClientMediaFile(file: File): AdminErrorBlock | null {
  const ext = extensionFromFilename(file.name);
  if (HEIC_EXT.has(ext)) {
    return AdminErrors.UNSUPPORTED_FILE_TYPE(ext);
  }

  const mime = file.type.toLowerCase().split(";")[0]?.trim() ?? "";
  const typeOk =
    (ext !== "" && ALLOWED_MEDIA_EXT.has(ext)) ||
    (mime !== "" && ALLOWED_CLIENT_MIME.has(mime));

  if (!typeOk) {
    return AdminErrors.UNSUPPORTED_FILE_TYPE(ext);
  }

  const isPdf = ext === "pdf" || mime === "application/pdf";
  const maxBytes = (isPdf ? PDF_MAX_MB : IMAGE_MAX_MB) * 1024 * 1024;
  if (file.size > maxBytes) {
    const mb = fileSizeMbOneDecimal(file);
    return AdminErrors.FILE_TOO_LARGE(mb, isPdf ? PDF_MAX_MB : IMAGE_MAX_MB, isPdf ? "pdf" : "image");
  }
  return null;
}

function extractSlugFromDuplicateMessage(raw: string): string | null {
  const m = raw.match(/Slug already exists:\s*(.+)\s*$/i);
  if (m?.[1]) return m[1].trim();
  const u = raw.match(/unique constraint.*`?slug`?/i);
  if (u) {
    const quoted = raw.match(/["']([a-z0-9-]{2,120})["']/i);
    return quoted?.[1] ?? "bu-slug";
  }
  return null;
}

/**
 * Map `/api/admin/media` (and same server messages from Sharp pipeline) to user-facing copy.
 */
export function mapMediaUploadApiError(
  raw: string,
  ctx: { httpStatus?: number; file?: File } = {},
): AdminErrorBlock {
  const msg = raw.trim();
  const lower = msg.toLowerCase();

  if (ctx.httpStatus === 409 || lower.includes("kitabxanada mövcuddur") || lower === "duplicate") {
    return block(
      "Bu fayl artıq mövcuddur",
      msg.length > 0 ? msg : "Eyni məzmunlu fayl əvvəlcədən Media kitabxanasına əlavə olunub.",
      "Mövcud faylı seçin və ya faylı dəyişdirib yenidən yükləyin.",
    );
  }

  if (ctx.httpStatus === 401 || lower === "unauthorized") {
    return AdminErrors.SESSION_EXPIRED;
  }

  if (
    lower.includes("storage not configured") ||
    lower.includes("supabase storage is not configured")
  ) {
    return AdminErrors.STORAGE_NOT_CONFIGURED;
  }

  if (lower === "unsupported file type" || lower.includes("unsupported")) {
    const ext = ctx.file ? extensionFromFilename(ctx.file.name) : "";
    return AdminErrors.UNSUPPORTED_FILE_TYPE(ext);
  }

  if (lower.includes("too large") || lower.includes("file too large")) {
    const isPdf =
      lower.includes("50mb") ||
      lower.includes("pdf") ||
      (ctx.file &&
        (extensionFromFilename(ctx.file.name) === "pdf" ||
          ctx.file.type === "application/pdf"));
    const max = isPdf ? PDF_MAX_MB : IMAGE_MAX_MB;
    const sizeMb = ctx.file ? fileSizeMbOneDecimal(ctx.file) : 0;
    return AdminErrors.FILE_TOO_LARGE(sizeMb || max + 1, max, isPdf ? "pdf" : "image");
  }

  if (lower === "network error" || lower.includes("failed to fetch")) {
    return AdminErrors.NETWORK_ERROR;
  }

  if (lower === "upload failed" || ctx.httpStatus === 500) {
    return AdminErrors.UPLOAD_FAILED_GENERIC;
  }

  if (msg.length > 0 && msg !== "Upload failed") {
    return block("Əməliyyat alınmadı", msg, AdminErrors.UPLOAD_FAILED_GENERIC.help);
  }

  return AdminErrors.UPLOAD_FAILED_GENERIC;
}

/**
 * Map blog / case study / generic admin save responses.
 */
export function mapFormSaveApiError(
  raw: string,
  ctx: { httpStatus?: number } = {},
): AdminErrorBlock {
  const msg = raw.trim();
  const lower = msg.toLowerCase();

  if (
    lower === "network error" ||
    lower.includes("failed to fetch") ||
    lower.includes("load failed")
  ) {
    return AdminErrors.NETWORK_ERROR;
  }

  if (ctx.httpStatus === 401 || lower === "unauthorized") {
    return AdminErrors.SESSION_EXPIRED;
  }

  const slug = extractSlugFromDuplicateMessage(msg);
  if (slug || lower.includes("slug already exists")) {
    return AdminErrors.DUPLICATE_SLUG(slug ?? "bu-slug");
  }

  if (
    lower.includes("unique constraint") ||
    lower.includes("p2002") ||
    lower.includes("duplicate")
  ) {
    return AdminErrors.DUPLICATE_SLUG(slug ?? "bu-slug");
  }

  if (
    lower === "server error" ||
    lower.includes("failed to save") ||
    ctx.httpStatus === 500 ||
    ctx.httpStatus === 503
  ) {
    return AdminErrors.DATA_SAVE_FAILED;
  }

  if (msg.length > 0) {
    return block("Saxlama alınmadı", msg, AdminErrors.DATA_SAVE_FAILED.help);
  }

  return AdminErrors.DATA_SAVE_FAILED;
}

export function mapDataFetchApiError(
  raw: string | undefined,
  httpStatus: number,
): AdminErrorBlock {
  if (httpStatus === 401) return AdminErrors.SESSION_EXPIRED;
  const msg = (raw ?? "").trim();
  if (httpStatus === 0 || msg.toLowerCase().includes("failed to fetch")) {
    return AdminErrors.NETWORK_ERROR;
  }
  if (msg.length > 0) {
    return block(
      AdminErrors.DATA_LOAD_FAILED.title,
      msg,
      AdminErrors.DATA_LOAD_FAILED.help,
    );
  }
  return AdminErrors.DATA_LOAD_FAILED;
}

export function flattenFieldErrors(issues: unknown): string[] {
  if (!issues || typeof issues !== "object") return [];
  const o = issues as Record<string, unknown>;
  const fe = o.fieldErrors;
  if (!fe || typeof fe !== "object") return [];
  const out: string[] = [];
  for (const [k, v] of Object.entries(fe as Record<string, unknown>)) {
    if (Array.isArray(v)) {
      for (const item of v) {
        if (typeof item === "string" && item.trim()) out.push(`${k}: ${item.trim()}`);
      }
    }
  }
  return out;
}

export function mapCaseStudyValidationError(issues: unknown): AdminErrorBlock {
  const lines = flattenFieldErrors(issues);
  const mapped =
    lines.length > 0
      ? lines
      : ["JSON gövdəsi server qaydalarına uyğun gəlmir — bütün məcburi sahələri yoxlayın."];
  return AdminErrors.VALIDATION_REQUIRED(mapped);
}

export function loginActionHref(locale: string): string {
  return `/${locale}/admin/login`;
}

/** Shape matches `ToastRichPayload` from `@/components/ToastProvider` (structural). */
export function adminErrorToastPayload(
  block: AdminErrorBlock,
  actionLink?: { label: string; href: string },
): {
  title: string;
  subtitle: string;
  details: string;
  actionLink?: { label: string; href: string };
} {
  return {
    title: block.title,
    subtitle: block.description,
    details: block.help,
    ...(actionLink ? { actionLink } : {}),
  };
}

export function adminErrorToastPayloadWithSession(
  block: AdminErrorBlock,
  opts: { httpStatus: number; locale: string },
): ReturnType<typeof adminErrorToastPayload> {
  if (opts.httpStatus === 401) {
    return adminErrorToastPayload(block, {
      label: "Daxil ol",
      href: loginActionHref(opts.locale),
    });
  }
  return adminErrorToastPayload(block);
}
