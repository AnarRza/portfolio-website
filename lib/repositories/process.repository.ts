/**
 * @file process.repository.ts
 * @description Prisma persistence for `ProcessStep` rows and the `ProcessSectionSettings` singleton.
 *
 * WHY: Keeps SQL/Prisma out of route handlers; mirrors the `service.repository.ts` read-cache shape.
 * HOW: `unstable_cache(fn, [key], { tags: ["process"] })` for reads; mutations call
 * `revalidateTag("process")` from the service layer, not here (repository stays cache-agnostic on writes).
 *
 * @dependencies @prisma/client, next/cache, @/lib/db/prisma
 * @sideEffects database reads/writes
 */

import type { Prisma, ProcessStep, ProcessSectionSettings } from "@prisma/client";
import { unstable_cache } from "next/cache";

import { prisma } from "@/lib/db/prisma";

const SETTINGS_ID = "process_section";

const getSteps = unstable_cache(
  async (onlyActive: boolean): Promise<ProcessStep[]> => {
    return prisma.processStep.findMany({
      where: onlyActive ? { isActive: true } : undefined,
      orderBy: { order: "asc" },
    });
  },
  ["process_steps_list"],
  { tags: ["process"] },
);

const getSettingsCached = unstable_cache(
  async (): Promise<ProcessSectionSettings> => {
    return prisma.processSectionSettings.upsert({
      where: { id: SETTINGS_ID },
      create: { id: SETTINGS_ID },
      update: {},
    });
  },
  ["process_settings"],
  { tags: ["process"] },
);

async function findAll(): Promise<ProcessStep[]> {
  return getSteps(false);
}

async function findAllActive(): Promise<ProcessStep[]> {
  return getSteps(true);
}

async function findById(id: string): Promise<ProcessStep | null> {
  return prisma.processStep.findUnique({ where: { id } });
}

async function create(
  data: Prisma.ProcessStepCreateInput,
): Promise<ProcessStep> {
  const max = await prisma.processStep.aggregate({ _max: { order: true } });
  const nextOrder = (max._max.order ?? -1) + 1;
  return prisma.processStep.create({ data: { ...data, order: nextOrder } });
}

async function update(
  id: string,
  data: Prisma.ProcessStepUpdateInput,
): Promise<ProcessStep> {
  return prisma.processStep.update({ where: { id }, data });
}

async function deleteById(id: string): Promise<ProcessStep> {
  return prisma.processStep.delete({ where: { id } });
}

async function updateOrders(orderedIds: string[]): Promise<void> {
  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.processStep.update({ where: { id }, data: { order: index } }),
    ),
  );
}

async function getSettings(): Promise<ProcessSectionSettings> {
  return getSettingsCached();
}

async function updateSettings(
  data: Prisma.ProcessSectionSettingsUpdateInput,
): Promise<ProcessSectionSettings> {
  return prisma.processSectionSettings.upsert({
    where: { id: SETTINGS_ID },
    create: { id: SETTINGS_ID, ...(data as Prisma.ProcessSectionSettingsCreateInput) },
    update: data,
  });
}

export const processRepository = {
  findAll,
  findAllActive,
  findById,
  create,
  update,
  delete: deleteById,
  updateOrders,
  getSettings,
  updateSettings,
};
