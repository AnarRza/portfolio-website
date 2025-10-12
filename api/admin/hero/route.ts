import { NextRequest, NextResponse } from 'next/server';
import { verifyAdmin } from '@/lib/admin/auth';
import fs from 'fs';
import path from 'path';

const heroDataPath = path.join(process.cwd(), 'data', 'hero-data.json');

export async function GET(request: NextRequest) {
  try {
    const isAdmin = await verifyAdmin(request);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const heroData = JSON.parse(fs.readFileSync(heroDataPath, 'utf8'));
    return NextResponse.json(heroData);
  } catch (error) {
    console.error('Error fetching hero data:', error);
    return NextResponse.json({ error: 'Failed to fetch hero data' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const isAdmin = await verifyAdmin(request);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    const requiredSections = ['profile', 'content', 'socialMedia', 'appearance'];
    for (const section of requiredSections) {
      if (!body[section]) {
        return NextResponse.json({ error: `Missing required section: ${section}` }, { status: 400 });
      }
    }

    fs.writeFileSync(heroDataPath, JSON.stringify(body, null, 2));

    return NextResponse.json({ success: true, data: body });
  } catch (error) {
    console.error('Error saving hero data:', error);
    return NextResponse.json({ error: 'Failed to save hero data' }, { status: 500 });
  }
}
