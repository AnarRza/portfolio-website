/**
 * @file media.service.ts
 * @description Admin Media Library orchestration: validation, hashing, Sharp WebP, Supabase upload, Prisma rows, audit, ISR.
 *
 * WHY: Keeps API routes thin and centralizes storage + DB invariants (duplicate hash, MIME/size caps).
 * HOW: Zod query parse → repository keyset list; upload pipeline → hash → duplicate check → Sharp → `uploadToStorage` → `create` → `logAction` → `revalidatePath`.
 * ALTERNATIVES: Client-side direct Supabase upload (rejected: bypasses audit + validation).
 *
 * @dependencies sharp, crypto, zod, next/cache, @/lib/repositories/media.repository, @/lib/storage/supabase-storage
 * @sideEffects Supabase Storage, Prisma, audit log, revalidatePath
 */

import { createHash, randomBytes } from "crypto";
import { basename, extname } from "path";

import type { MediaFile, MediaFolder } from "@prisma/client";
import { revalidatePath } from "next/cache";
import sharp from "sharp";
import { ZodError } from "zod";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { blogRepository } from "@/lib/repositories/blog.repository";
import { caseStudyRepository } from "@/lib/repositories/case-study.repository";
import { mediaRepository } from "@/lib/repositories/media.repository";
import { testimonialRepository } from "@/lib/repositories/testimonial.repository";
import { sanitizeSvg } from "@/lib/utils/sanitize-html";
import {
  deleteFromStorage,
  getPublicUrl,
  isSupabaseStorageConfigured,
  uploadToStorage,
} from "@/lib/storage/supabase-storage";
import type { MediaFileDTO, MediaUsageLink } from "@/lib/types/media";
import {
  mediaListQuerySchema,
  mediaUpdateBodySchema,
  type MediaListQuery,
  type MediaUpdateBody,
} from "@/lib/validations/media.schema";

const IMAGE_MAX_BYTES = 10 * 1024 * 1024;
const PDF_MAX_BYTES = 50 * 1024 * 1024;

const ALLOWED_IMAGE_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/avif",
]);

const ALLOWED_IMAGE_EXT = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".svg",
  ".avif",
]);

const ALLOWED_DOC_MIME = new Set(["application/pdf"]);
const ALLOWED_DOC_EXT = new Set([".pdf"]);

export class MediaValidationError extends Error {
  constructor(public readonly zodError: ZodError) {
    super("Media validation failed");
    this.name = "MediaValidationError";
  }
}

export class MediaDuplicateError extends Error {
  constructor(public readonly existing: MediaFile) {
    super("Duplicate file hash");
    this.name = "MediaDuplicateError";
  }
}

export class MediaStorageConfigError extends Error {
  constructor() {
    super("Supabase Storage is not configured");
    this.name = "MediaStorageConfigError";
  }
}

function toDto(row: MediaFile): MediaFileDTO {
  return {
    id: row.id,
    filename: row.filename,
    storagePath: row.storagePath,
    publicUrl: row.publicUrl,
    folder: row.folder,
    mimeType: row.mimeType,
    size: row.size,
    width: row.width,
    height: row.height,
    altText: row.altText,
    hash: row.hash,
    usedIn: row.usedIn,
    uploadedBy: row.uploadedBy,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function revalidateMediaAdmin(): void {
  for (const loc of ["az", "en", "ru"] as const) {
    revalidatePath(`/${loc}/admin/media`);
  }
}

function folderToSlug(folder: MediaFolder): string {
  switch (folder) {
    case "BLOG":
      return "blog";
    case "TESTIMONIALS":
      return "testimonials";
    case "CASE_STUDIES":
      return "case-studies";
    case "ABOUT":
      return "about";
    case "TRUSTED_COMPANIES":
      return "trusted-companies";
    default:
      return "general";
  }
}

export function generateStoragePath(folder: MediaFolder, filename: string): string {
  const slug = folderToSlug(folder);
  const stamp = Date.now();
  const rand = randomBytes(6).toString("hex");
  const safe = sanitizeBase(filename);
  return `${slug}/${stamp}-${rand}-${safe}`;
}

function sanitizeBase(name: string): string {
  const base = basename(name).replace(/[^a-zA-Z0-9._-]+/g, "-").slice(0, 96);
  return base || "file";
}

function extFromName(name: string): string {
  return extname(basename(name)).toLowerCase();
}

function normalizeMime(
  clientMime: string,
  filename: string,
): { mime: string; maxBytes: number; category: "image" | "doc" } | null {
  const ext = extFromName(filename);
  let lower = clientMime.toLowerCase().split(";")[0]?.trim() ?? "";
  if (!lower && ext === ".jpg") lower = "image/jpeg";
  if (!lower && ext === ".jpeg") lower = "image/jpeg";
  if (!lower && ext === ".png") lower = "image/png";
  if (!lower && ext === ".webp") lower = "image/webp";
  if (!lower && ext === ".gif") lower = "image/gif";
  if (!lower && ext === ".svg") lower = "image/svg+xml";
  if (!lower && ext === ".avif") lower = "image/avif";
  if (!lower && ext === ".pdf") lower = "application/pdf";

  if (ALLOWED_IMAGE_MIME.has(lower) && ALLOWED_IMAGE_EXT.has(ext)) {
    return { mime: lower, maxBytes: IMAGE_MAX_BYTES, category: "image" };
  }
  if (ALLOWED_DOC_MIME.has(lower) && ALLOWED_DOC_EXT.has(ext)) {
    return { mime: lower, maxBytes: PDF_MAX_BYTES, category: "doc" };
  }
  return null;
}

function sha256Hex(buffer: Buffer): string {
  return createHash("sha256").update(buffer).digest("hex");
}

async function pipelineBuffer(
  buffer: Buffer,
  mime: string,
  originalFilename: string,
): Promise<{
  outBuffer: Buffer;
  outMime: string;
  ext: string;
  width: number | null;
  height: number | null;
}> {
  if (mime === "application/pdf") {
    return {
      outBuffer: buffer,
      outMime: mime,
      ext: ".pdf",
      width: null,
      height: null,
    };
  }
  if (mime === "image/svg+xml") {
    const cleaned = sanitizeSvg(buffer.toString("utf-8"));
    const outBuffer = Buffer.from(cleaned, "utf-8");
    let width: number | null = null;
    let height: number | null = null;
    try {
      const meta = await sharp(outBuffer).metadata();
      width = meta.width ?? null;
      height = meta.height ?? null;
    } catch {
      /* ignore — SVG may not rasterize for metadata */
    }
    return { outBuffer, outMime: mime, ext: ".svg", width, height };
  }
  if (mime === "image/gif") {
    let width: number | null = null;
    let height: number | null = null;
    try {
      const meta = await sharp(buffer, { animated: true }).metadata();
      width = meta.width ?? null;
      height = meta.height ?? null;
    } catch {
      /* ignore */
    }
    return { outBuffer: buffer, outMime: mime, ext: ".gif", width, height };
  }

  const img = sharp(buffer);
  const meta = await img.metadata();
  const width = meta.width ?? null;
  const height = meta.height ?? null;
  const outBuffer = await img.rotate().webp({ quality: 86 }).toBuffer();
  return {
    outBuffer,
    outMime: "image/webp",
    ext: ".webp",
    width,
    height,
  };
}

function blogTitleLabel(title: unknown): string {
  if (title && typeof title === "object") {
    const t = title as Record<string, unknown>;
    const az = t.az;
    if (typeof az === "string" && az.trim()) return az.trim();
    const en = t.en;
    if (typeof en === "string" && en.trim()) return en.trim();
    const ru = t.ru;
    if (typeof ru === "string" && ru.trim()) return ru.trim();
  }
  return "Blog post";
}

async function resolveUsedIn(usedIn: string[]): Promise<MediaUsageLink[]> {
  const out: MediaUsageLink[] = [];
  for (const token of usedIn) {
    const idx = token.indexOf(":");
    if (idx < 1) {
      out.push({ token, label: token, hrefPath: null });
      continue;
    }
    const kind = token.slice(0, idx).toLowerCase();
    const id = token.slice(idx + 1);
    if (!id) {
      out.push({ token, label: token, hrefPath: null });
      continue;
    }
    if (kind === "blog") {
      const post = await blogRepository.findById(id);
      const label = post ? `Blog: ${blogTitleLabel(post.title)}` : `Blog (${id})`;
      out.push({ token, label, hrefPath: `/admin/blog/${id}/edit` });
      continue;
    }
    if (kind === "case-study" || kind === "casestudy") {
      const cs = await caseStudyRepository.findById(id);
      const label = cs ? `Case study: ${cs.titleAz}` : `Case study (${id})`;
      out.push({ token, label, hrefPath: `/admin/case-studies/${id}/edit` });
      continue;
    }
    if (kind === "testimonial") {
      const row = await testimonialRepository.findById(id);
      const label = row ? `Rəy: ${row.nameAz}` : `Rəy (${id})`;
      out.push({ token, label, hrefPath: `/admin/testimonials` });
      continue;
    }
    out.push({ token, label: token, hrefPath: null });
  }
  return out;
}

async function getMediaFiles(
  raw: unknown,
): Promise<
  | { ok: true; data: MediaFileDTO[]; nextCursor: string | null; hasMore: boolean }
  | { ok: false; error: string }
> {
  const parsed = mediaListQuerySchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Invalid query" };
  }
  const q: MediaListQuery = parsed.data;
  const { rows, hasMore } = await mediaRepository.findMany(q);
  const data = rows.map(toDto);
  const nextCursor = hasMore && rows.length > 0 ? rows[rows.length - 1].id : null;
  return { ok: true, data, nextCursor, hasMore };
}

async function getMediaById(id: string): Promise<{
  file: MediaFileDTO;
  usage: MediaUsageLink[];
} | null> {
  const row = await mediaRepository.findById(id);
  if (!row) return null;
  const usage = await resolveUsedIn(row.usedIn);
  return { file: toDto(row), usage };
}

async function uploadFile(
  input: {
    buffer: Buffer;
    originalFilename: string;
    clientMimeType: string;
    folder: MediaFolder;
    altText?: string | null;
    adminId: string;
    ip?: string;
  },
): Promise<MediaFileDTO> {
  if (!isSupabaseStorageConfigured()) {
    throw new MediaStorageConfigError();
  }

  const norm = normalizeMime(input.clientMimeType, input.originalFilename);
  if (!norm) {
    throw new Error("Unsupported file type");
  }
  if (input.buffer.length > norm.maxBytes) {
    throw new Error(
      norm.category === "doc"
        ? "File too large (max 50MB for PDF)"
        : "File too large (max 10MB for images)",
    );
  }

  const hash = sha256Hex(input.buffer);
  const dup = await mediaRepository.findByHash(hash);
  if (dup) {
    throw new MediaDuplicateError(dup);
  }

  const piped = await pipelineBuffer(
    input.buffer,
    norm.mime,
    input.originalFilename,
  );

  const baseName = sanitizeBase(input.originalFilename).replace(
    /\.[a-zA-Z0-9]+$/,
    "",
  );
  const storagePath = generateStoragePath(
    input.folder,
    `${baseName}${piped.ext}`,
  );

  await uploadToStorage(storagePath, piped.outBuffer, piped.outMime);

  const publicUrl = getPublicUrl(storagePath);

  const row = await mediaRepository.create({
    filename: basename(input.originalFilename),
    storagePath,
    publicUrl,
    folder: input.folder,
    mimeType: piped.outMime,
    size: piped.outBuffer.length,
    width: piped.width,
    height: piped.height,
    altText: input.altText?.trim() ? input.altText.trim() : null,
    hash,
    usedIn: [],
    uploadedBy: input.adminId,
  });

  logAction(
    input.adminId,
    AuditAction.MEDIA_UPLOAD,
    row.id,
    undefined,
    { storagePath, folder: row.folder, mimeType: row.mimeType },
    input.ip,
  );
  revalidateMediaAdmin();
  return toDto(row);
}

async function updateMedia(
  id: string,
  body: unknown,
  adminId: string,
  ip?: string,
): Promise<MediaFileDTO> {
  const parsed = mediaUpdateBodySchema.safeParse(body);
  if (!parsed.success) {
    throw new MediaValidationError(parsed.error);
  }
  const data: MediaUpdateBody = parsed.data;
  const before = await mediaRepository.findById(id);
  if (!before) {
    throw new Error("Not found");
  }

  const row = await mediaRepository.update(id, {
    ...(data.altText !== undefined
      ? { altText: data.altText === null ? null : data.altText }
      : {}),
    ...(data.folder !== undefined ? { folder: data.folder } : {}),
  });

  logAction(
    adminId,
    AuditAction.MEDIA_UPDATE,
    id,
    { altText: before.altText, folder: before.folder },
    { altText: row.altText, folder: row.folder },
    ip,
  );
  revalidateMediaAdmin();
  return toDto(row);
}

async function deleteMedia(
  id: string,
  adminId: string,
  ip?: string,
): Promise<void> {
  const row = await mediaRepository.findById(id);
  if (!row) {
    throw new Error("Not found");
  }
  if (isSupabaseStorageConfigured()) {
    await deleteFromStorage([row.storagePath]);
  }
  await mediaRepository.delete(id);
  logAction(
    adminId,
    AuditAction.MEDIA_DELETE,
    id,
    { storagePath: row.storagePath },
    undefined,
    ip,
  );
  revalidateMediaAdmin();
}

async function bulkDeleteMedia(
  ids: string[],
  adminId: string,
  ip?: string,
): Promise<number> {
  const rows = await mediaRepository.findByIds(ids);
  if (rows.length === 0) return 0;
  if (isSupabaseStorageConfigured()) {
    const paths = rows.map((r) => r.storagePath);
    await deleteFromStorage(paths);
  }
  const deleted = await mediaRepository.bulkDelete(ids);
  logAction(
    adminId,
    AuditAction.MEDIA_BULK_DELETE,
    `count:${deleted}`,
    { ids },
    undefined,
    ip,
  );
  revalidateMediaAdmin();
  return deleted;
}

async function getMediaStats() {
  return mediaRepository.getStats();
}

export const mediaService = {
  getMediaFiles,
  getMediaById,
  uploadFile,
  updateMedia,
  deleteMedia,
  bulkDeleteMedia,
  getMediaStats,
  generateStoragePath,
};
