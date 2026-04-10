import { NextResponse } from "next/server";

import { DEFAULT_CASE_STUDIES } from "@/lib/marketing/default-home-data";
import { getCaseStudiesResolved } from "@/lib/marketing/site-config-marketing";

export async function GET() {
  try {
    const data = await getCaseStudiesResolved();
    return NextResponse.json(data);
  } catch (e) {
    console.error("case-studies API", e);
    return NextResponse.json(DEFAULT_CASE_STUDIES, { status: 200 });
  }
}
