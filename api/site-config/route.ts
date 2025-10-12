import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const CONFIG_PATH = path.join(process.cwd(), 'data', 'site-config.json');

export async function GET(req: NextRequest) {
  try {
    const fileContents = await fs.readFile(CONFIG_PATH, 'utf8');
    const config = JSON.parse(fileContents);
    return NextResponse.json(config);
  } catch (error) {
    console.error('Error reading site config:', error);
    return NextResponse.json({ message: 'Failed to load site config' }, { status: 500 });
  }
}

