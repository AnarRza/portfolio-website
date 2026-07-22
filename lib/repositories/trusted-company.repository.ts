

import type { Prisma, TrustedCompany, TrustedSectionSettings } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

const SETTINGS_ID = "trusted_section";

async function findMany(): Promise<TrustedCompany[]> {
  return prisma.trustedCompany.findMany({
    orderBy: { sortOrder: "asc" },
  });
}

async function findManyActive(): Promise<TrustedCompany[]> {
  return prisma.trustedCompany.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
}

async function findById(id: string): Promise<TrustedCompany | null> {
  return prisma.trustedCompany.findUnique({ where: { id } });
}

async function create(
  data: Prisma.TrustedCompanyCreateInput,
): Promise<TrustedCompany> {
  const max = await prisma.trustedCompany.aggregate({
    _max: { sortOrder: true },
  });
  const nextSortOrder = (max._max.sortOrder ?? -1) + 1;
  return prisma.trustedCompany.create({
    data: { ...data, sortOrder: nextSortOrder },
  });
}

async function update(
  id: string,
  data: Prisma.TrustedCompanyUpdateInput,
): Promise<TrustedCompany> {
  return prisma.trustedCompany.update({ where: { id }, data });
}

async function deleteById(id: string): Promise<TrustedCompany> {
  return prisma.trustedCompany.delete({ where: { id } });
}

async function updateSortOrders(orderedIds: string[]): Promise<void> {
  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.trustedCompany.update({
        where: { id },
        data: { sortOrder: index },
      }),
    ),
  );
}

async function getSettings(): Promise<TrustedSectionSettings> {
  return prisma.trustedSectionSettings.upsert({
    where: { id: SETTINGS_ID },
    create: { id: SETTINGS_ID },
    update: {},
  });
}

async function updateSettings(
  data: Prisma.TrustedSectionSettingsUpdateInput,
): Promise<TrustedSectionSettings> {
  return prisma.trustedSectionSettings.upsert({
    where: { id: SETTINGS_ID },
    create: { id: SETTINGS_ID, ...(data as Prisma.TrustedSectionSettingsCreateInput) },
    update: data,
  });
}

export const trustedCompanyRepository = {
  findMany,
  findManyActive,
  findById,
  create,
  update,
  delete: deleteById,
  updateSortOrders,
  getSettings,
  updateSettings,
};
