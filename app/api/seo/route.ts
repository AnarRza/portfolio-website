import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const SEO_CONFIG_PATH = path.join(process.cwd(), 'data', 'seo-config.json');

export async function GET(req: NextRequest) {
  try {
    const fileContents = await fs.readFile(SEO_CONFIG_PATH, 'utf8');
    const seoConfig = JSON.parse(fileContents);
    return NextResponse.json(seoConfig);
  } catch (error) {
    console.error('Error reading SEO config:', error);
    return NextResponse.json({ message: 'Failed to load SEO config' }, { status: 500 });
  }
}
