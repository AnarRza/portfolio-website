/**
 * @file Stream PDF CV for admins (`@react-pdf/renderer`).
 */

import React from "react";
import { NextRequest, NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { CvDocument } from "@/lib/cv/CvDocument";
import { cvTemplateRepository } from "@/lib/repositories/cv-template.repository";
import { buildCvPdfPayload } from "@/lib/services/cv-pdf.service";

export const runtime = "nodejs";

async function handleGET(request: NextRequest) {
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

export const GET = requireAdmin(requirePermission("settings", "read")(handleGET));
