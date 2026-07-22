/** Mirrors Prisma `MediaFolder` for client-safe DTOs (avoid importing `@prisma/client` in `"use client"` modules). */
export type MediaFolderDto =
  | "BLOG"
  | "TESTIMONIALS"
  | "CASE_STUDIES"
  | "ABOUT"
  | "GENERAL"
  | "TRUSTED_COMPANIES";

export type MediaFileDTO = {
  id: string;
  filename: string;
  storagePath: string;
  publicUrl: string;
  folder: MediaFolderDto;
  mimeType: string;
  size: number;
  width: number | null;
  height: number | null;
  altText: string | null;
  hash: string | null;
  usedIn: string[];
  uploadedBy: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MediaUsageLink = {
  token: string;
  label: string;
  hrefPath: string | null;
};

export type MediaStatsPayload = {
  totalCount: number;
  totalSize: number;
  thisMonth: number;
  folderCounts: Record<MediaFolderDto, number>;
};
