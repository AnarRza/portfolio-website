

import React from "react";
import { NextRequest, NextResponse } from "next/server";

import { CvDocument } from "@/lib/cv/CvDocument";
import { getEnv } from "@/lib/env";
import { cvTemplateRepository } from "@/lib/repositories/cv-template.repository";
import { buildCvPdfPayload } from "@/lib/services/cv-pdf.service";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  const expected = getEnv().PUBLIC_CV_TOKEN;
  if (!expected || token !== expected) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const localeParam = request.nextUrl.searchParams.get("locale");
  const locale =
    localeParam === "en" || localeParam === "ru" || localeParam === "az" ? localeParam : "az";

  await cvTemplateRepository.ensureDefault();
  const data = await buildCvPdfPayload(locale);

  const { renderToBuffer, Document } = await import("@react-pdf/renderer");
  const node = React.createElement(CvDocument, { data });
  const buf = await renderToBuffer(
    node as unknown as React.ReactElement<React.ComponentProps<typeof Document>>,
  );

  return new NextResponse(new Uint8Array(buf), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="cv-${locale}.pdf"`,
    },
  });
}
