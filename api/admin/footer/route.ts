import { NextRequest, NextResponse } from 'next/server';
import { verifyAdmin } from '@/lib/admin/auth';
import fs from 'fs';
import path from 'path';

const footerDataPath = path.join(process.cwd(), 'data', 'footer-data.json');

export async function GET(request: NextRequest) {
  try {
    const isAdmin = await verifyAdmin(request);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const footerData = JSON.parse(fs.readFileSync(footerDataPath, 'utf8'));
    return NextResponse.json(footerData);
  } catch (error) {
    console.error('Error fetching footer data:', error);
    return NextResponse.json({ error: 'Failed to fetch footer data' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const isAdmin = await verifyAdmin(request);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    const requiredSections = ['companyInfo', 'quickLinks', 'contactInfo', 'socialMedia', 'appearance', 'copyright'];
    for (const section of requiredSections) {
      if (!body[section]) {
        return NextResponse.json({ error: `Missing required section: ${section}` }, { status: 400 });
      }
    }

    fs.writeFileSync(footerDataPath, JSON.stringify(body, null, 2));

    return NextResponse.json({ success: true, data: body });
  } catch (error) {
    console.error('Error saving footer data:', error);
    return NextResponse.json({ error: 'Failed to save footer data' }, { status: 500 });
  }
}

