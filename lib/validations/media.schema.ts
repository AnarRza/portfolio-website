/**
 * @file media.schema.ts
 * @description Zod schemas for admin Media Library query/body validation (server + shared shapes).
 *
 * WHY: Single source of truth for filters and mutations; routes call `.safeParse` / `.parse`.
 * HOW: Native enums aligned with Prisma `MediaFolder`; cursor pagination via optional `cursor` id.
 * ALTERNATIVES: JSON Schema (rejected: stack uses Zod).
 *
 * @dependencies zod, @prisma/client
 * @sideEffects none
 */

import { MediaFolder } from "@prisma/client";
import { z } from "zod";

export const mediaFolderZod = z.nativeEnum(MediaFolder);

export const mediaUploadFormSchema = z.object({
  folder: mediaFolderZod,
  altText: z.string().max(500).optional(),
});

export const mediaUpdateBodySchema = z.object({
  altText: z.string().max(500).nullable().optional(),
  folder: mediaFolderZod.optional(),
});

const mediaTypeFilter = z.enum(["image", "video", "doc"]).optional();

export const mediaListQuerySchema = z.object({
  folder: mediaFolderZod.optional(),
  type: mediaTypeFilter,
  search: z.string().max(200).optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
  sortBy: z.enum(["createdAt", "filename", "size"]).default("createdAt"),
  sortDir: z.enum(["asc", "desc"]).default("desc"),
  cursor: z.string().cuid().optional(),
  limit: z.coerce.number().int().min(1).max(48).default(24),
});

export const mediaBulkDeleteBodySchema = z.object({
  ids: z.array(z.string().cuid()).min(1).max(200),
});

export type MediaListQuery = z.infer<typeof mediaListQuerySchema>;
export type MediaUpdateBody = z.infer<typeof mediaUpdateBodySchema>;
export type MediaBulkDeleteBody = z.infer<typeof mediaBulkDeleteBodySchema>;
