import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { verifyAdmin } from '@/lib/admin/auth';

const EMAIL_CONFIG_PATH = path.join(process.cwd(), 'data', 'email-config.json');

async function readEmailConfig() {
  try {
    const fileContents = await fs.readFile(EMAIL_CONFIG_PATH, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error reading email config:', error);
    return null;
  }
}

async function writeEmailConfig(config: any) {
  await fs.writeFile(EMAIL_CONFIG_PATH, JSON.stringify(config, null, 2), 'utf8');
}

export async function GET(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const config = await readEmailConfig();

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

    if (action === 'test') {
      
      const { sendEmail } = require('@/lib/email');
      const config = await readEmailConfig();
      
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

    const currentConfig = await readEmailConfig();
    if (configData.smtp && configData.smtp.password === '********') {
      
      configData.smtp.password = currentConfig.smtp.password;
    }

    await writeEmailConfig(configData);
    return NextResponse.json({ message: 'Email config updated successfully' });

  } catch (error) {
    console.error('Error updating email config:', error);
    return NextResponse.json({ message: 'Failed to update email config' }, { status: 500 });
  }
}
