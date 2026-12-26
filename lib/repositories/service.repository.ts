import { createOrGetExisting, prisma } from "../db/prisma";
import { unstable_cache } from "next/cache";

export const serviceRepository = {
  getServices: unstable_cache(
    async (onlyActive = false) => {
      return prisma.service.findMany({
        where: onlyActive ? { isActive: true } : undefined,
        orderBy: { order: "asc" },
      });
    },
    ["services_list"],
    { tags: ["services"] }
  ),

  getSettings: unstable_cache(
    async () => {
      let settings = await prisma.servicesSectionSettings.findUnique({
        where: { id: "services_section" },
      });
      if (!settings) {
        settings = await createOrGetExisting(
          () => prisma.servicesSectionSettings.create({ data: { id: "services_section" } }),
          () => prisma.servicesSectionSettings.findUniqueOrThrow({ where: { id: "services_section" } }),
        );
      }
      return settings;
    },
    ["services_settings"],
    { tags: ["services"] }
  ),

  async updateService(id: string, data: any) {
    if (data.emphasis !== undefined) {
      data.isFeatured = data.emphasis === "featured";
    }
    
    if (data.isFeatured) {
      return prisma.$transaction(async (tx) => {
        await tx.service.updateMany({
          where: { isFeatured: true },
          data: { isFeatured: false, emphasis: "standard" },
        });
        return tx.service.update({
          where: { id },
          data,
        });
      });
    }
    return prisma.service.update({
      where: { id },
      data,
    });
  },

  async createService(data: any) {
    if (data.emphasis !== undefined) {
      data.isFeatured = data.emphasis === "featured";
    }

    if (data.isFeatured) {
      return prisma.$transaction(async (tx) => {
        await tx.service.updateMany({
          where: { isFeatured: true },
          data: { isFeatured: false, emphasis: "standard" },
        });
        return tx.service.create({ data });
      });
    }
    return prisma.service.create({ data });
  },

  async deleteService(id: string) {
    return prisma.service.delete({ where: { id } });
  },

  async getServiceById(id: string) {
    return prisma.service.findUnique({ where: { id } });
  },

  async updateSettings(data: any) {
    return prisma.servicesSectionSettings.upsert({
      where: { id: "services_section" },
      create: { ...data, id: "services_section" },
      update: data,
    });
  },
};
