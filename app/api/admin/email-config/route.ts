import { NextRequest, NextResponse } from 'next/server';
import { verifyAdmin } from '@/lib/admin/auth';
import { configService } from '@/lib/services/config.service';
import { getSession } from '@/lib/auth/session';

function adminClientIp(req: NextRequest): string | undefined {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined;
}

export async function GET(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const config = await configService.getConfigValue("email.config") as any || {};

    if (config && config.smtp) {
      config.smtp.password = config.smtp.password ? '********' : '';
    }
    
    return NextResponse.json(config);
  } catch (error) {
    return NextResponse.json({ message: 'Failed to load email config' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { action, ...configData } = body;
    const session = await getSession(req);

    if (action === 'test') {
      const { sendEmail } = require('@/lib/email');
      const config = await configService.getConfigValue("email.config") as any || {};
      
      const testResult = await sendEmail({
        to: config.testEmail || 'test@example.com',
        subject: 'Test Email - Portfolio Newsletter',
        html: '<h1>Test Email</h1><p>Email konfiqurasiyası uğurla işləyir!</p>'
      });

      return NextResponse.json({ 
        message: testResult ? 'Test email uğurla göndərildi!' : 'Test email göndərilmədi!',
        success: testResult
      });
    }

    const currentConfig = await configService.getConfigValue("email.config") as any || {};
    if (configData.smtp && configData.smtp.password === '********') {
      configData.smtp.password = currentConfig?.smtp?.password || '';
    }

    await configService.updateConfig(
      "email.config", 
      configData, 
      session?.adminId || "unknown", 
      adminClientIp(req),
      { group: "settings", label: "Email Config", type: "json" }
    );
    return NextResponse.json({ message: 'Email config updated successfully' });

  } catch (error) {
    console.error('Error updating email config:', error);
    return NextResponse.json({ message: 'Failed to update email config' }, { status: 500 });
  }
}
