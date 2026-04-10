import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const APPEARANCE_FILE = path.join(process.cwd(), 'data', 'blog-appearance.json');

export async function GET() {
  try {
    const data = await fs.readFile(APPEARANCE_FILE, 'utf-8');
    return NextResponse.json(JSON.parse(data));
  } catch (error) {
    
    const defaultAppearance = {
      titleFont: { family: 'Inter', size: 32, weight: '700', color: '#1F2937' },
      contentFont: { family: 'Inter', size: 16, weight: '400', color: '#4B5563' },
      accentColor: '#3B82F6',
      backgroundColor: '#FFFFFF',
      cardBackground: '#F9FAFB'
    };
    return NextResponse.json(defaultAppearance);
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
    
    await fs.writeFile(APPEARANCE_FILE, JSON.stringify(body, null, 2));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to save appearance:', error);
    return NextResponse.json({ error: 'Failed to save appearance' }, { status: 500 });
  }
}

