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
    const skillsData = await configService.getConfigValue("skills.items");
    return NextResponse.json(skillsData || { categories: [] });
  } catch (error) {
    return NextResponse.json({ message: 'Failed to load skills data' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const updatedData = await req.json();
    const session = await getSession(req);
    await configService.updateConfig(
      "skills.items", 
      updatedData, 
      session?.adminId || "unknown", 
      adminClientIp(req),
      { group: "content", label: "Skills", type: "json" }
    );
    revalidateHomeSurfaces();
    return NextResponse.json({ message: 'Skills data updated successfully' });
  } catch (error) {
    console.error('Error updating skills data:', error);
    return NextResponse.json({ message: 'Failed to update skills data' }, { status: 500 });
  }
}
