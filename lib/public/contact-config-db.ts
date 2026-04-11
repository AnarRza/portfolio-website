import { configRepository } from "@/lib/repositories/config.repository";

export async function loadContactConfigFromDb(): Promise<Record<string, unknown> | null> {
  const rows = await configRepository.getGroup("contact");
  if (rows.length === 0) return null;
  const out: Record<string, unknown> = {};
  for (const row of rows) {
    const suffix = row.key.startsWith("contact.") ? row.key.slice(8) : row.key;
    out[suffix] = row.value as unknown;
  }
  return out;
}
