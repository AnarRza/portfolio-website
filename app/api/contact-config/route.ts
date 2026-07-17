import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { loadContactConfigFromDb } from "@/lib/public/contact-config-db";
import { requireAdmin } from "@/lib/auth/middleware";
import { configService } from "@/lib/services/config.service";
import { getSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

function adminClientIp(req: NextRequest): string | undefined {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined;
}

function revalidateContactSurfaces(): void {
  for (const loc of ["az", "en", "ru"]) {
    revalidatePath(`/${loc}/contact`);
    revalidatePath(`/${loc}`);
  }
}

export async function GET() {
  try {
    const fromDb = await loadContactConfigFromDb();
    return NextResponse.json(fromDb);
  } catch (error) {
    console.error("Contact config read error:", error);
    return NextResponse.json({ message: "Failed to load config" }, { status: 500 });
  }
}

async function handlePOST(request: NextRequest) {
  try {
    const session = await getSession(request);
    if (!session?.adminId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = await request.json();
    
    // The body contains nested objects. We'll store the top level keys.
    const keys = Object.keys(body);
    for (const key of keys) {
      await configService.updateConfig(`contact.${key}`, body[key], session.adminId, adminClientIp(request));
    }
    revalidateContactSurfaces();

    return NextResponse.json({
      message: "Contact konfiqurasiyası yeniləndi",
      data: body,
    });
  } catch (error) {
    console.error("Contact config update error:", error);
    return NextResponse.json({ message: "Xəta baş verdi" }, { status: 500 });
  }
}

export const POST = requireAdmin(handlePOST);
