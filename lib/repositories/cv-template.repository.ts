import type { CvTemplate, Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

const DEFAULT_SECTIONS: Prisma.InputJsonValue = [
  { id: "personal", enabled: true, order: 0 },
  { id: "experience", enabled: true, order: 1 },
  { id: "education", enabled: true, order: 2 },
  { id: "skills", enabled: true, order: 3 },
  { id: "certifications", enabled: true, order: 4 },
  { id: "languages", enabled: true, order: 5 },
  { id: "portfolio", enabled: true, order: 6 },
];

async function findDefault(): Promise<CvTemplate | null> {
  return prisma.cvTemplate.findFirst({ where: { isDefault: true } });
}

async function ensureDefault(): Promise<CvTemplate> {
  const existing = await findDefault();
  if (existing) return existing;
  return prisma.cvTemplate.create({
    data: {
      name: "Default",
      isDefault: true,
      sections: DEFAULT_SECTIONS,
    },
  });
}

async function findById(id: string): Promise<CvTemplate | null> {
  return prisma.cvTemplate.findUnique({ where: { id } });
}

export const cvTemplateRepository = {
  findDefault,
  ensureDefault,
  findById,
};
