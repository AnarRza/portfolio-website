/**
 * @file process.service.ts
 * @description "Necə işləyirəm?" process-steps CRM: steps CRUD/reorder + singleton section settings.
 *
 * WHY: Routes stay thin; mutations stay consistent with `AuditAction` + cache invalidation at edges.
 * HOW: Zod at boundaries → repository → `logAction` on admin writes → `revalidateTag("process")`.
 * ALTERNATIVES: Reuse generic `SiteConfig` JSON blob (rejected: no per-row validation/reorder/CRUD;
 * this replaces the old `process.steps` SiteConfig key entirely).
 *
 * @dependencies @prisma/client, next/cache, @/lib/repositories/process.repository, @/lib/audit/*
 * @sideEffects Prisma writes, AuditLog, `revalidateTag("process")`
 */

import type {
  Prisma,
  ProcessStep,
  ProcessSectionSettings,
} from "@prisma/client";
import { revalidateTag } from "next/cache";
import { ZodError } from "zod";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { processRepository } from "@/lib/repositories/process.repository";
import {
  processStepCreateSchema,
  processReorderSchema,
  processStepUpdateSchema,
  processSectionSettingsUpdateSchema,
  type ProcessStepCreateInput,
} from "@/lib/validations/process.schema";

export class ProcessValidationError extends Error {
  constructor(public readonly zodError: ZodError) {
    super("Process validation failed");
    this.name = "ProcessValidationError";
  }
}

export type ProcessStepDto = {
  id: string;
  number: number;
  titleAz: string;
  titleEn: string | null;
  titleRu: string | null;
  descriptionAz: string;
  descriptionEn: string | null;
  descriptionRu: string | null;
  iconKey: string;
  durationAz: string | null;
  durationEn: string | null;
  durationRu: string | null;
  deliverableAz: string | null;
  deliverableEn: string | null;
  deliverableRu: string | null;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ProcessSectionSettingsDto = {
  eyebrowAz: string;
  eyebrowEn: string | null;
  eyebrowRu: string | null;
  headingAz: string;
  headingEn: string | null;
  headingRu: string | null;
  subheadingAz: string | null;
  subheadingEn: string | null;
  subheadingRu: string | null;
  isSectionVisible: boolean;
  layoutMode: "TIMELINE" | "STEPPER";
  showConnector: boolean;
  showStepNumbers: boolean;
  showDuration: boolean;
  showDeliverable: boolean;
  columnsDesktop: number;
  ctaLabelAz: string | null;
  ctaLabelEn: string | null;
  ctaLabelRu: string | null;
  ctaUrl: string | null;
};

function toDto(row: ProcessStep, numberInList: number): ProcessStepDto {
  return {
    id: row.id,
    number: numberInList,
    titleAz: row.titleAz,
    titleEn: row.titleEn,
    titleRu: row.titleRu,
    descriptionAz: row.descriptionAz,
    descriptionEn: row.descriptionEn,
    descriptionRu: row.descriptionRu,
    iconKey: row.iconKey,
    durationAz: row.durationAz,
    durationEn: row.durationEn,
    durationRu: row.durationRu,
    deliverableAz: row.deliverableAz,
    deliverableEn: row.deliverableEn,
    deliverableRu: row.deliverableRu,
    order: row.order,
    isActive: row.isActive,
    // `findAll`/`findAllActive` are `unstable_cache`-wrapped: Next.js's Data Cache
    // round-trips the return value through JSON, so `Date` fields come back as
    // strings on cache hits. `new Date(x)` normalizes both cases.
    createdAt: new Date(row.createdAt).toISOString(),
    updatedAt: new Date(row.updatedAt).toISOString(),
  };
}

function toSettingsDto(row: ProcessSectionSettings): ProcessSectionSettingsDto {
  return {
    eyebrowAz: row.eyebrowAz,
    eyebrowEn: row.eyebrowEn,
    eyebrowRu: row.eyebrowRu,
    headingAz: row.headingAz,
    headingEn: row.headingEn,
    headingRu: row.headingRu,
    subheadingAz: row.subheadingAz,
    subheadingEn: row.subheadingEn,
    subheadingRu: row.subheadingRu,
    isSectionVisible: row.isSectionVisible,
    layoutMode: row.layoutMode,
    showConnector: row.showConnector,
    showStepNumbers: row.showStepNumbers,
    showDuration: row.showDuration,
    showDeliverable: row.showDeliverable,
    columnsDesktop: row.columnsDesktop,
    ctaLabelAz: row.ctaLabelAz,
    ctaLabelEn: row.ctaLabelEn,
    ctaLabelRu: row.ctaLabelRu,
    ctaUrl: row.ctaUrl,
  };
}

/** Numbering is derived from list position (1-based), never stored — matches "order dəyişəndə nömrələr özü yenilənir". */
function toDtoList(rows: ProcessStep[]): ProcessStepDto[] {
  return rows.map((r, i) => toDto(r, i + 1));
}

async function getStepsForAdmin(): Promise<ProcessStepDto[]> {
  const rows = await processRepository.findAll();
  return toDtoList(rows);
}

async function getStepByIdAdmin(id: string): Promise<ProcessStepDto | null> {
  const rows = await processRepository.findAll();
  const idx = rows.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  return toDto(rows[idx], idx + 1);
}

function createInput(v: ProcessStepCreateInput): Prisma.ProcessStepCreateInput {
  return {
    titleAz: v.titleAz,
    titleEn: v.titleEn ?? null,
    titleRu: v.titleRu ?? null,
    descriptionAz: v.descriptionAz,
    descriptionEn: v.descriptionEn ?? null,
    descriptionRu: v.descriptionRu ?? null,
    iconKey: v.iconKey,
    durationAz: v.durationAz ?? null,
    durationEn: v.durationEn ?? null,
    durationRu: v.durationRu ?? null,
    deliverableAz: v.deliverableAz ?? null,
    deliverableEn: v.deliverableEn ?? null,
    deliverableRu: v.deliverableRu ?? null,
    isActive: v.isActive ?? true,
  };
}

async function createStepFromAdmin(
  raw: unknown,
  adminId: string,
  ip?: string,
): Promise<ProcessStepDto> {
  const parsed = processStepCreateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ProcessValidationError(parsed.error);
  }
  const row = await processRepository.create(createInput(parsed.data));
  logAction(
    adminId,
    AuditAction.PROCESS_STEP_CREATE,
    row.id,
    undefined,
    { titleAz: row.titleAz, isActive: row.isActive },
    ip,
  );
  revalidateTag("process");
  return (await getStepByIdAdmin(row.id))!;
}

function stripUndefined<T extends Record<string, unknown>>(o: T): Partial<T> {
  const out: Partial<T> = {};
  for (const k of Object.keys(o) as (keyof T)[]) {
    if (o[k] !== undefined) out[k] = o[k];
  }
  return out;
}

async function updateStepFromAdmin(
  id: string,
  raw: unknown,
  adminId: string,
  ip?: string,
): Promise<ProcessStepDto | null> {
  const parsed = processStepUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ProcessValidationError(parsed.error);
  }
  const before = await processRepository.findById(id);
  if (!before) return null;
  const data = stripUndefined(parsed.data) as Prisma.ProcessStepUpdateInput;
  const updated = await processRepository.update(id, data);
  logAction(
    adminId,
    AuditAction.PROCESS_STEP_UPDATE,
    id,
    { titleAz: before.titleAz, isActive: before.isActive },
    { titleAz: updated.titleAz, isActive: updated.isActive },
    ip,
  );
  revalidateTag("process");
  return getStepByIdAdmin(id);
}

async function deleteStepFromAdmin(
  id: string,
  adminId: string,
  ip?: string,
): Promise<boolean> {
  const before = await processRepository.findById(id);
  if (!before) return false;
  await processRepository.delete(id);
  logAction(
    adminId,
    AuditAction.PROCESS_STEP_DELETE,
    id,
    { titleAz: before.titleAz },
    undefined,
    ip,
  );
  revalidateTag("process");
  return true;
}

async function reorderSteps(
  raw: unknown,
  adminId: string,
  ip?: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = processReorderSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Invalid body" };
  }
  const ids = parsed.data.ids;
  const all = await processRepository.findAll();
  const expected = all.map((r) => r.id);
  if (expected.length !== ids.length) {
    return { ok: false, error: "ID list must match all process steps" };
  }
  const setExp = new Set(expected);
  for (const id of ids) {
    if (!setExp.has(id)) {
      return { ok: false, error: "Invalid id in list" };
    }
  }
  await processRepository.updateOrders(ids);
  logAction(
    adminId,
    AuditAction.PROCESS_STEP_REORDER,
    "process-steps",
    { order: expected },
    { order: ids },
    ip,
  );
  revalidateTag("process");
  return { ok: true };
}

async function getSectionSettingsAdmin(): Promise<ProcessSectionSettingsDto> {
  const row = await processRepository.getSettings();
  return toSettingsDto(row);
}

async function updateSectionSettingsFromAdmin(
  raw: unknown,
  adminId: string,
  ip?: string,
): Promise<ProcessSectionSettingsDto> {
  const parsed = processSectionSettingsUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ProcessValidationError(parsed.error);
  }
  const before = await processRepository.getSettings();
  const data = stripUndefined(parsed.data) as Prisma.ProcessSectionSettingsUpdateInput;
  const updated = await processRepository.updateSettings(data);
  logAction(
    adminId,
    AuditAction.PROCESS_SECTION_SETTINGS_UPDATE,
    "process_section",
    toSettingsDto(before),
    toSettingsDto(updated),
    ip,
  );
  revalidateTag("process");
  return toSettingsDto(updated);
}

export type ProcessSectionPublicPayload = {
  settings: ProcessSectionSettingsDto;
  steps: ProcessStepDto[];
};

async function getProcessSectionForPublic(): Promise<ProcessSectionPublicPayload> {
  const [settingsRow, rows] = await Promise.all([
    processRepository.getSettings(),
    processRepository.findAllActive(),
  ]);
  return {
    settings: toSettingsDto(settingsRow),
    steps: toDtoList(rows),
  };
}

export const processService = {
  getStepsForAdmin,
  getStepByIdAdmin,
  createStepFromAdmin,
  updateStepFromAdmin,
  deleteStepFromAdmin,
  reorderSteps,
  getSectionSettingsAdmin,
  updateSectionSettingsFromAdmin,
  getProcessSectionForPublic,
};
