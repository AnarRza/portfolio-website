import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { serviceRepository } from "@/lib/repositories/service.repository";
import { z } from "zod";

const settingsSchema = z.object({
  eyebrowAz: z.string(),
  eyebrowEn: z.string().nullable().optional(),
  eyebrowRu: z.string().nullable().optional(),
  headingAz: z.string(),
  headingEn: z.string().nullable().optional(),
  headingRu: z.string().nullable().optional(),
  subheadingAz: z.string().nullable().optional(),
  subheadingEn: z.string().nullable().optional(),
  subheadingRu: z.string().nullable().optional(),
  isSectionVisible: z.boolean(),
  columnsDesktop: z.number().int().min(1).max(6),
  columnsTablet: z.number().int().min(1).max(4),
  cardStyle: z.string(),
  showBadges: z.boolean(),
  showBullets: z.boolean(),
  featuredEnabled: z.boolean(),
});

export async function GET(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.adminId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  
  try {
    const settings = await serviceRepository.getSettings();
    return NextResponse.json(settings);
  } catch (error) {
    console.error("GET service settings error", error);
    return NextResponse.json({ error: "Failed to get settings" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.adminId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.role, "site", "update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await request.json();
    const data = settingsSchema.parse(body);
    const settings = await serviceRepository.updateSettings(data);
    return NextResponse.json(settings);
  } catch (error) {
    console.error("PUT service settings error", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation error", details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
