import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { verifyAdmin } from '@/lib/admin/auth';
import { hasPermission } from '@/lib/auth/permissions';
import { configService } from '@/lib/services/config.service';
import { getSession } from '@/lib/auth/session';

function adminClientIp(req: NextRequest): string | undefined {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined;
}

function revalidateHomeSurfaces(): void {
  revalidatePath("/");
  revalidatePath("/az");
  revalidatePath("/en");
  revalidatePath("/ru");
}

export async function GET(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const heading = await configService.getConfigValue("pricing.heading");
    const guarantee = await configService.getConfigValue("pricing.guarantee");
    const tiers = await configService.getConfigValue("pricing.tiers");
    
    return NextResponse.json({ heading, guarantee, tiers: tiers || [] });
  } catch (error) {
    return NextResponse.json({ message: 'Failed to load pricing data' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
  const authSession = await getSession(req);
  if (!authSession?.role || !hasPermission(authSession.role, "site", "update")) {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  try {
    const updatedData = await req.json();
    const session = await getSession(req);
    const adminId = session?.adminId || "unknown";
    const ip = adminClientIp(req);

    if (updatedData.heading) {
      await configService.updateConfig("pricing.heading", updatedData.heading, adminId, ip, { group: "content", label: "Pricing Heading", type: "json" });
    }
    if (updatedData.guarantee) {
      await configService.updateConfig("pricing.guarantee", updatedData.guarantee, adminId, ip, { group: "content", label: "Pricing Guarantee", type: "json" });
    }
    if (updatedData.tiers) {
      await configService.updateConfig("pricing.tiers", updatedData.tiers, adminId, ip, { group: "content", label: "Pricing Tiers", type: "json" });
    }

    revalidateHomeSurfaces();
    return NextResponse.json({ message: 'Pricing data updated successfully' });
  } catch (error) {
    console.error('Error updating pricing data:', error);
    return NextResponse.json({ message: 'Failed to update pricing data' }, { status: 500 });
  }
}
