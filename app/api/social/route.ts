import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

import { configService } from "@/lib/services/config.service";

const DATA_PATH = path.join(process.cwd(), "data", "social-data.json");

function isRecord(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

export async function GET() {
  let fileDoc: Record<string, unknown> = { links: [] };
  try {
    const file = await fs.readFile(DATA_PATH, "utf8");
    fileDoc = JSON.parse(file) as Record<string, unknown>;
  } catch {
    /* use defaults */
  }

  try {
    const fromDb = await configService.getConfigValue("social.links");
    if (Array.isArray(fromDb) && fromDb.length > 0) {
      return NextResponse.json({
        ...fileDoc,
        links: fromDb,
      });
    }
  } catch (e) {
    console.error("social DB read:", e);
  }

  return NextResponse.json(fileDoc);
}
