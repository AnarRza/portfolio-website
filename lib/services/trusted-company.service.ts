/**
 * @file trusted-company.service.ts
 * @description "Trusted by" section CRM: logos CRUD/reorder + singleton section settings.
 *
 * WHY: Routes stay thin; mutations stay consistent with `AuditAction` + revalidation at edges.
 * HOW: Zod at boundaries → repository → `logAction` on admin writes.
 * ALTERNATIVES: Reuse generic `SiteConfig` JSON blob (rejected: no per-row validation/reorder/CRUD).
 *
 * @dependencies @prisma/client, @/lib/repositories/trusted-company.repository, @/lib/audit/*
 * @sideEffects Prisma writes, AuditLog
 */

import type {
  Prisma,
  TrustedCompany,
  TrustedSectionSettings,
} from "@prisma/client";
import { ZodError } from "zod";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { trustedCompanyRepository } from "@/lib/repositories/trusted-company.repository";
import {
  trustedCompanyCreateSchema,
  trustedCompanyReorderSchema,
  trustedCompanyUpdateSchema,
  trustedSectionSettingsUpdateSchema,
  type TrustedCompanyCreateInput,
} from "@/lib/validations/trusted-company.schema";

export class TrustedCompanyValidationError extends Error {
  constructor(public readonly zodError: ZodError) {
    super("Trusted company validation failed");
    this.name = "TrustedCompanyValidationError";
  }
}

export type TrustedCompanyDto = {
  id: string;
  nameAz: string;
  nameEn: string | null;
  nameRu: string | null;
  altTextAz: string | null;
  altTextEn: string | null;
  altTextRu: string | null;
  logoLight: string;
  logoDark: string | null;
  websiteUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type TrustedSectionSettingsDto = {
  titleAz: string;
  titleEn: string | null;
  titleRu: string | null;
  subtitleAz: string | null;
  subtitleEn: string | null;
  subtitleRu: string | null;
  isSectionVisible: boolean;
  displayMode: "MARQUEE" | "GRID";
  marqueeSpeed: number;
  marqueeDirection: "LEFT" | "RIGHT";
  pauseOnHover: boolean;
  grayscale: boolean;
  logosPerRowDesktop: number;
  logosPerRowTablet: number;
  logosPerRowMobile: number;
  headingPositionDesktop: "SIDE" | "TOP";
  containerStyleDesktop: "PLAIN" | "BAND";
  containerStyleMobile: "PLAIN" | "BAND";
  showCount: boolean;
  minCountForCount: number;
};

function toDto(row: TrustedCompany): TrustedCompanyDto {
  return {
    id: row.id,
    nameAz: row.nameAz,
    nameEn: row.nameEn,
    nameRu: row.nameRu,
    altTextAz: row.altTextAz,
    altTextEn: row.altTextEn,
    altTextRu: row.altTextRu,
    logoLight: row.logoLight,
    logoDark: row.logoDark,
    websiteUrl: row.websiteUrl,
    sortOrder: row.sortOrder,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toSettingsDto(row: TrustedSectionSettings): TrustedSectionSettingsDto {
  return {
    titleAz: row.titleAz,
    titleEn: row.titleEn,
    titleRu: row.titleRu,
    subtitleAz: row.subtitleAz,
    subtitleEn: row.subtitleEn,
    subtitleRu: row.subtitleRu,
    isSectionVisible: row.isSectionVisible,
    displayMode: row.displayMode,
    marqueeSpeed: row.marqueeSpeed,
    marqueeDirection: row.marqueeDirection,
    pauseOnHover: row.pauseOnHover,
    grayscale: row.grayscale,
    logosPerRowDesktop: row.logosPerRowDesktop,
    logosPerRowTablet: row.logosPerRowTablet,
    logosPerRowMobile: row.logosPerRowMobile,
    headingPositionDesktop: row.headingPositionDesktop,
    containerStyleDesktop: row.containerStyleDesktop,
    containerStyleMobile: row.containerStyleMobile,
    showCount: row.showCount,
    minCountForCount: row.minCountForCount,
  };
}

async function getTrustedCompaniesForAdmin(): Promise<TrustedCompanyDto[]> {
  const rows = await trustedCompanyRepository.findMany();
  return rows.map(toDto);
}

async function getTrustedCompanyByIdAdmin(
  id: string,
): Promise<TrustedCompanyDto | null> {
  const row = await trustedCompanyRepository.findById(id);
  return row ? toDto(row) : null;
}

function createInput(v: TrustedCompanyCreateInput): Prisma.TrustedCompanyCreateInput {
  return {
    nameAz: v.nameAz,
    nameEn: v.nameEn ?? null,
    nameRu: v.nameRu ?? null,
    altTextAz: v.altTextAz ?? null,
    altTextEn: v.altTextEn ?? null,
    altTextRu: v.altTextRu ?? null,
    logoLight: v.logoLight,
    logoDark: v.logoDark ?? null,
    websiteUrl: v.websiteUrl ?? null,
    isActive: v.isActive ?? true,
  };
}

async function createTrustedCompanyFromAdmin(
  raw: unknown,
  adminId: string,
  ip?: string,
): Promise<TrustedCompanyDto> {
  const parsed = trustedCompanyCreateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new TrustedCompanyValidationError(parsed.error);
  }
  const row = await trustedCompanyRepository.create(createInput(parsed.data));
  logAction(
    adminId,
    AuditAction.TRUSTED_COMPANY_CREATE,
    row.id,
    undefined,
    { nameAz: row.nameAz, isActive: row.isActive },
    ip,
  );
  return toDto(row);
}

function stripUndefined<T extends Record<string, unknown>>(o: T): Partial<T> {
  const out: Partial<T> = {};
  for (const k of Object.keys(o) as (keyof T)[]) {
    if (o[k] !== undefined) out[k] = o[k];
  }
  return out;
}

async function updateTrustedCompanyFromAdmin(
  id: string,
  raw: unknown,
  adminId: string,
  ip?: string,
): Promise<TrustedCompanyDto | null> {
  const parsed = trustedCompanyUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new TrustedCompanyValidationError(parsed.error);
  }
  const before = await trustedCompanyRepository.findById(id);
  if (!before) return null;
  const patch = { ...parsed.data };
  if (patch.logoDark === "") patch.logoDark = null;
  if (patch.websiteUrl === "") patch.websiteUrl = null;
  const data = stripUndefined(patch) as Prisma.TrustedCompanyUpdateInput;
  const updated = await trustedCompanyRepository.update(id, data);
  logAction(
    adminId,
    AuditAction.TRUSTED_COMPANY_UPDATE,
    id,
    toDto(before),
    toDto(updated),
    ip,
  );
  return toDto(updated);
}

async function deleteTrustedCompanyFromAdmin(
  id: string,
  adminId: string,
  ip?: string,
): Promise<boolean> {
  const before = await trustedCompanyRepository.findById(id);
  if (!before) return false;
  await trustedCompanyRepository.delete(id);
  logAction(
    adminId,
    AuditAction.TRUSTED_COMPANY_DELETE,
    id,
    { nameAz: before.nameAz },
    undefined,
    ip,
  );
  return true;
}

async function reorderTrustedCompanies(
  raw: unknown,
  adminId: string,
  ip?: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = trustedCompanyReorderSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Invalid body" };
  }
  const ids = parsed.data.ids;
  const all = await trustedCompanyRepository.findMany();
  const expected = all.map((r) => r.id);
  if (expected.length !== ids.length) {
    return { ok: false, error: "ID list must match all trusted companies" };
  }
  const setExp = new Set(expected);
  for (const id of ids) {
    if (!setExp.has(id)) {
      return { ok: false, error: "Invalid id in list" };
    }
  }
  await trustedCompanyRepository.updateSortOrders(ids);
  logAction(
    adminId,
    AuditAction.TRUSTED_COMPANY_REORDER,
    "trusted-companies",
    { order: expected },
    { order: ids },
    ip,
  );
  return { ok: true };
}

async function getSectionSettingsAdmin(): Promise<TrustedSectionSettingsDto> {
  const row = await trustedCompanyRepository.getSettings();
  return toSettingsDto(row);
}

async function updateSectionSettingsFromAdmin(
  raw: unknown,
  adminId: string,
  ip?: string,
): Promise<TrustedSectionSettingsDto> {
  const parsed = trustedSectionSettingsUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new TrustedCompanyValidationError(parsed.error);
  }
  const before = await trustedCompanyRepository.getSettings();
  const data = stripUndefined(parsed.data) as Prisma.TrustedSectionSettingsUpdateInput;
  const updated = await trustedCompanyRepository.updateSettings(data);
  logAction(
    adminId,
    AuditAction.TRUSTED_SECTION_SETTINGS_UPDATE,
    "trusted_section",
    toSettingsDto(before),
    toSettingsDto(updated),
    ip,
  );
  return toSettingsDto(updated);
}

export type TrustedSectionPublicPayload = {
  settings: TrustedSectionSettingsDto;
  companies: Array<{
    id: string;
    name: { az: string; en: string; ru: string };
    altText: { az: string; en: string; ru: string };
    logoLight: string;
    logoDark: string | null;
    websiteUrl: string | null;
  }>;
};

async function getTrustedSectionForPublic(): Promise<TrustedSectionPublicPayload> {
  const [settingsRow, rows] = await Promise.all([
    trustedCompanyRepository.getSettings(),
    trustedCompanyRepository.findManyActive(),
  ]);
  return {
    settings: toSettingsDto(settingsRow),
    companies: rows.map((r) => ({
      id: r.id,
      name: {
        az: r.nameAz,
        en: r.nameEn || r.nameAz,
        ru: r.nameRu || r.nameAz,
      },
      altText: {
        az: r.altTextAz || r.nameAz,
        en: r.altTextEn || r.nameEn || r.altTextAz || r.nameAz,
        ru: r.altTextRu || r.nameRu || r.altTextAz || r.nameAz,
      },
      logoLight: r.logoLight,
      logoDark: r.logoDark,
      websiteUrl: r.websiteUrl,
    })),
  };
}

export const trustedCompanyService = {
  getTrustedCompaniesForAdmin,
  getTrustedSectionForPublic,
  getTrustedCompanyByIdAdmin,
  createTrustedCompanyFromAdmin,
  updateTrustedCompanyFromAdmin,
  deleteTrustedCompanyFromAdmin,
  reorderTrustedCompanies,
  getSectionSettingsAdmin,
  updateSectionSettingsFromAdmin,
};
