// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Ingest Core Web Vitals from the client (`WebVitals` component) for RUM-style logging.
// ⚡ WHY THIS APPROACH: Thin POST handler + Zod validation — swap `console.log` for DB/analytics later without changing the client.
// 🔄 ALTERNATIVES: Edge function (rejected: unnecessary); auth on vitals (rejected: adds cookie weight + complexity for public metrics).
// 🔍 SEO IMPACT: Operational visibility into LCP/INP/CLS; correlates deploys with CWV regressions that affect rankings.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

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
