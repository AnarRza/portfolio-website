import fs from "fs";
import path from "path";

const CONFIG_PATH = path.join(process.cwd(), "data", "site-config.json");

const defaultConfig: Record<string, unknown> = { version: 1 };

export function getSiteConfig(): Record<string, unknown> {
  try {
    const raw = fs.readFileSync(CONFIG_PATH, "utf8");
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return { ...defaultConfig };
  }
}

export function updateSiteConfig(data: unknown): void {
  fs.mkdirSync(path.dirname(CONFIG_PATH), { recursive: true });
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(data, null, 2), "utf8");
}
