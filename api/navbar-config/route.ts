import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const CONFIG_FILE = path.join(process.cwd(), 'data', 'navbar-config.json');

export async function GET() {
  try {
    const fileContents = await fs.readFile(CONFIG_FILE, 'utf8');
    const config = JSON.parse(fileContents);
    return NextResponse.json(config);
  } catch (error) {
    console.error('Failed to read navbar config:', error);
    
    return NextResponse.json({
      brand: { az: 'Portfolio', en: 'Portfolio', ru: 'Портфолио' },
      menuItems: [],
      cta: { text: { az: 'İşə başlayaq', en: 'Get Started', ru: 'Начать' }, href: '/contact', enabled: true }
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const dataDir = path.join(process.cwd(), 'data');
    try {
      await fs.access(dataDir);
    } catch {
      await fs.mkdir(dataDir, { recursive: true });
    }
    
    await fs.writeFile(CONFIG_FILE, JSON.stringify(body, null, 2), 'utf8');
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to save navbar config:', error);
    return NextResponse.json({ error: 'Failed to save' }, { status: 500 });
  }
}

