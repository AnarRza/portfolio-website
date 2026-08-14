import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { serviceRepository } from "@/lib/repositories/service.repository";
import { z } from "zod";

const serviceSchema = z.object({
  titleAz: z.string().min(1),
  titleEn: z.string().nullable().optional(),
  titleRu: z.string().nullable().optional(),
  descriptionAz: z.string().min(1),
  descriptionEn: z.string().nullable().optional(),
  descriptionRu: z.string().nullable().optional(),
  iconKey: z.string().min(1),
  iconAccent: z.enum(["primary", "neutral"]).default("neutral"),
  badgeLabelAz: z.string().nullable().optional(),
  badgeLabelEn: z.string().nullable().optional(),
  badgeLabelRu: z.string().nullable().optional(),
  bulletsAz: z.array(z.string()).default([]),
  bulletsEn: z.array(z.string()).default([]),
  bulletsRu: z.array(z.string()).default([]),
  categoryAz: z.string().nullable().optional(),
  categoryEn: z.string().nullable().optional(),
  categoryRu: z.string().nullable().optional(),
  emphasis: z.string().default("standard"),
  isFeatured: z.boolean().default(false),
  metricValue: z.string().nullable().optional(),
  metricLabelAz: z.string().nullable().optional(),
  metricLabelEn: z.string().nullable().optional(),
  metricLabelRu: z.string().nullable().optional(),
  linkUrl: z.string().nullable().optional(),
  linkLabelAz: z.string().nullable().optional(),
  linkLabelEn: z.string().nullable().optional(),
  linkLabelRu: z.string().nullable().optional(),
  isActive: z.boolean().default(true),
});

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession(request);
  if (!session?.adminId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.role, "site", "update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await request.json();
    const data = serviceSchema.parse(body);
    const service = await serviceRepository.updateService(params.id, data);
    return NextResponse.json(service);
  } catch (error) {
    console.error("PUT service error", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation error", details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to update service" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession(request);
  if (!session?.adminId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.role, "site", "update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    await serviceRepository.deleteService(params.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE service error", error);
    return NextResponse.json({ error: "Failed to delete service" }, { status: 500 });
  }
}
