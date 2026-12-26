import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";

const bodySchema = z.object({
  metric: z.string().min(1),
  value: z.number(),
  page: z.string().optional(),
  rating: z.string().optional(),
  id: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const json = (await req.json()) as unknown;
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
    }

    // Replace with DB / OpenTelemetry / APM later.
    console.log("[analytics/vitals]", JSON.stringify(parsed.data));

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "bad_json" }, { status: 400 });
  }
}
