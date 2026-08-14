"use server";

import { z } from "zod";
import { statsRepository } from "@/lib/repositories/stats.repository";
import { getSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { revalidateTag } from "next/cache";

const statItemSchema = z.object({
  value: z.coerce.number().min(0).max(1_000_000_000),
  decimals: z.coerce.number().min(0).max(2).default(0),
  useGrouping: z.boolean().default(false),
  icon: z.string().nullable().optional(),
  order: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
  
  labelAz: z.string().min(1, "Label (AZ) tələb olunur").max(60),
  labelEn: z.string().max(60).nullable().optional(),
  labelRu: z.string().max(60).nullable().optional(),
  
  prefixAz: z.string().max(4).nullable().optional(),
  prefixEn: z.string().max(4).nullable().optional(),
  prefixRu: z.string().max(4).nullable().optional(),
  
  suffixAz: z.string().max(6).nullable().optional(),
  suffixEn: z.string().max(6).nullable().optional(),
  suffixRu: z.string().max(6).nullable().optional(),
});

const statsSectionSchema = z.object({
  isActive: z.boolean().default(true),
  eyebrowAz: z.string().nullable().optional(),
  eyebrowEn: z.string().nullable().optional(),
  eyebrowRu: z.string().nullable().optional(),
  titleAz: z.string().max(120).nullable().optional(),
  titleEn: z.string().max(120).nullable().optional(),
  titleRu: z.string().max(120).nullable().optional(),
  descriptionAz: z.string().max(240).nullable().optional(),
  descriptionEn: z.string().max(240).nullable().optional(),
  descriptionRu: z.string().max(240).nullable().optional(),
});

export async function createStatItemAction(data: any) {
  const session = await getSession();
  if (!session?.adminId || !hasPermission(session.role, "site", "update")) {
    throw new Error("Unauthorized");
  }
  
  const parsed = statItemSchema.parse(data);
  const items = await statsRepository.getStatItems();
  parsed.order = items.length > 0 ? Math.max(...items.map(i => i.order)) + 1 : 1;

  const result = await statsRepository.createStatItem(parsed);
  revalidateTag("stats");
  return result;
}

export async function updateStatItemAction(id: string, data: any) {
  const session = await getSession();
  if (!session?.adminId || !hasPermission(session.role, "site", "update")) {
    throw new Error("Unauthorized");
  }
  
  const parsed = statItemSchema.parse(data);
  const result = await statsRepository.updateStatItem(id, parsed);
  revalidateTag("stats");
  return result;
}

export async function deleteStatItemAction(id: string) {
  const session = await getSession();
  if (!session?.adminId || !hasPermission(session.role, "site", "delete")) {
    throw new Error("Unauthorized");
  }
  
  const result = await statsRepository.deleteStatItem(id);
  revalidateTag("stats");
  return result;
}

export async function reorderStatItemsAction(items: { id: string; order: number }[]) {
  const session = await getSession();
  if (!session?.adminId || !hasPermission(session.role, "site", "update")) {
    throw new Error("Unauthorized");
  }
  
  const result = await statsRepository.updateStatItemOrders(items);
  revalidateTag("stats");
  return result;
}

export async function updateStatsSectionAction(data: any) {
  const session = await getSession();
  if (!session?.adminId || !hasPermission(session.role, "site", "update")) {
    throw new Error("Unauthorized");
  }
  
  const parsed = statsSectionSchema.parse(data);
  const result = await statsRepository.updateStatsSection(parsed);
  revalidateTag("stats");
  return result;
}
