import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const CONFIG_FILE = path.join(process.cwd(), 'data', 'footer-config.json');

export async function GET() {
  try {
    const fileContents = await fs.readFile(CONFIG_FILE, 'utf8');
    const config = JSON.parse(fileContents);
    return NextResponse.json(config);
  } catch (error) {
    console.error('Failed to read footer config:', error);
    return NextResponse.json({ error: 'Failed to load config' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    await fs.writeFile(CONFIG_FILE, JSON.stringify(body, null, 2), 'utf8');
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to save footer config:', error);
    return NextResponse.json({ error: 'Failed to save' }, { status: 500 });
  }
}

