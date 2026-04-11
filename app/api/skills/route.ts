import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

import { configService } from "@/lib/services/config.service";

const SKILLS_DATA_PATH = path.join(process.cwd(), "data", "skills-data.json");

function isRecord(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

export async function GET() {
  try {
    const fromDb = await configService.getConfigValue("skills.items");
    if (isRecord(fromDb) && Array.isArray(fromDb.skills)) {
      return NextResponse.json(fromDb);
    }
    if (Array.isArray(fromDb)) {
      return NextResponse.json({ skills: fromDb });
    }
  } catch (e) {
    console.error("skills DB read:", e);
  }

  try {
    const fileContents = await fs.readFile(SKILLS_DATA_PATH, "utf8");
    return NextResponse.json(JSON.parse(fileContents));
  } catch (error) {
    console.error("Error reading skills data:", error);
    return NextResponse.json(
      { message: "Failed to load skills data" },
      { status: 500 },
    );
  }
}
