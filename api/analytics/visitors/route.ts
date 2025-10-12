import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const CONFIG_PATH = path.join(process.cwd(), 'data', 'site-config.json');

export async function GET(req: NextRequest) {
  try {
    const fileContents = await fs.readFile(CONFIG_PATH, 'utf8');
    const config = JSON.parse(fileContents);
    
    return NextResponse.json(config.analytics || {
      enabled: true,
      currentVisitors: Math.floor(Math.random() * 20) + 5,
      totalVisitors: 5847,
      todayVisitors: 234,
      position: 'top-right'
    });
  } catch (error) {
    console.error('Error reading analytics config:', error);
    return NextResponse.json({ message: 'Failed to load analytics' }, { status: 500 });
  }
}
