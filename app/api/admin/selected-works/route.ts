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
    const selectedWorksData = await configService.getConfigValue("selected_works");
    if (Object.keys(selectedWorksData || {}).length === 0) {
      return NextResponse.json({ projects: [] }); // return initial empty structure
    }
    return NextResponse.json(selectedWorksData);
  } catch (error) {
    return NextResponse.json({ message: 'Failed to load selected works data' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
  const session = await getSession(req);
  if (!session?.adminId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const updatedData = await req.json();
    await configService.updateConfig("selected_works", updatedData, session.adminId, adminClientIp(req));
    revalidateHomeSurfaces();
    return NextResponse.json({ message: 'Selected works data updated successfully' });
  } catch (error) {
    console.error('Error updating selected works data:', error);
    return NextResponse.json({ message: 'Failed to update selected works data' }, { status: 500 });
  }
}
