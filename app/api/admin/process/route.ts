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
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const authSession = await getSession(req);
  if (!authSession?.role || !hasPermission(authSession.role, "site", "update")) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const heading = await configService.getConfigValue("process.heading");
    const subtitle = await configService.getConfigValue("process.subtitle");
    const overline = await configService.getConfigValue("process.overline");
    const steps = await configService.getConfigValue("process.steps");
    
    return NextResponse.json({ heading, subtitle, overline, steps: steps || [] });
  } catch (error) {
    return NextResponse.json({ message: 'Failed to load process data' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const updatedData = await req.json();
    const session = await getSession(req);
    const adminId = session?.adminId || "unknown";
    const ip = adminClientIp(req);

    if (updatedData.heading) {
      await configService.updateConfig("process.heading", updatedData.heading, adminId, ip, { group: "content", label: "Process Heading", type: "json" });
    }
    if (updatedData.subtitle) {
      await configService.updateConfig("process.subtitle", updatedData.subtitle, adminId, ip, { group: "content", label: "Process Subtitle", type: "json" });
    }
    if (updatedData.overline) {
      await configService.updateConfig("process.overline", updatedData.overline, adminId, ip, { group: "content", label: "Process Overline", type: "json" });
    }
    if (updatedData.steps) {
      await configService.updateConfig("process.steps", updatedData.steps, adminId, ip, { group: "content", label: "Process Steps", type: "json" });
    }

    revalidateHomeSurfaces();
    return NextResponse.json({ message: 'Process data updated successfully' });
  } catch (error) {
    console.error('Error updating process data:', error);
    return NextResponse.json({ message: 'Failed to update process data' }, { status: 500 });
  }
}
