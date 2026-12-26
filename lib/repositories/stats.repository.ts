import { createOrGetExisting, prisma } from "../db/prisma";
import { unstable_cache } from "next/cache";

export const statsRepository = {
  getStatsSection: unstable_cache(
    async () => {
      let section = await prisma.statsSection.findUnique({
        where: { id: "stats_section" },
      });
      if (!section) {
        section = await createOrGetExisting(
          () => prisma.statsSection.create({ data: { id: "stats_section" } }),
          () => prisma.statsSection.findUniqueOrThrow({ where: { id: "stats_section" } }),
        );
      }
      return section;
    },
    ["stats_section"],
    { tags: ["stats"] }
  ),

  getStatItems: unstable_cache(
    async (onlyActive = false) => {
      return prisma.statItem.findMany({
        where: onlyActive ? { isActive: true } : undefined,
        orderBy: { order: "asc" },
      });
    },
    ["stats_items"],
    { tags: ["stats"] }
  ),

  async updateStatsSection(data: any) {
    return prisma.statsSection.upsert({
      where: { id: "stats_section" },
      create: { ...data, id: "stats_section" },
      update: data,
    });
  },

  async updateStatItem(id: string, data: any) {
    return prisma.statItem.update({
      where: { id },
      data,
    });
  },

  async createStatItem(data: any) {
    return prisma.statItem.create({ data });
  },

  async deleteStatItem(id: string) {
    return prisma.statItem.delete({ where: { id } });
  },

  async updateStatItemOrders(items: { id: string; order: number }[]) {
    return prisma.$transaction(
      items.map((item) =>
        prisma.statItem.update({
          where: { id: item.id },
          data: { order: item.order },
        })
      )
    );
  }
};
