import { NextRequest, NextResponse } from 'next/server';
import { verifyAdmin } from '@/lib/admin/auth';
import { hasPermission } from '@/lib/auth/permissions';
import { getSession } from '@/lib/auth/session';
import { configService } from '@/lib/services/config.service';

function adminClientIp(req: NextRequest): string | undefined {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined;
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
    const faqData = await configService.getConfigValue("faq.items");
    return NextResponse.json(faqData || { title: {}, subtitle: {}, categories: [] });
  } catch (error) {
    return NextResponse.json({ message: 'Failed to load FAQ data' }, { status: 500 });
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
      "faq.items", 
      updatedData, 
      session?.adminId || "unknown", 
      adminClientIp(req),
      { group: "content", label: "FAQ", type: "json" }
    );
    return NextResponse.json({ message: 'FAQ data updated successfully' });
  } catch (error) {
    console.error('Error updating FAQ data:', error);
    return NextResponse.json({ message: 'Failed to update FAQ data' }, { status: 500 });
  }
}
