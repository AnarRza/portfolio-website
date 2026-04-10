import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { verifyAdmin } from '@/lib/admin/auth';

const SEO_CONFIG_PATH = path.join(process.cwd(), 'data', 'seo-config.json');

async function readSEOConfig() {
  try {
    const fileContents = await fs.readFile(SEO_CONFIG_PATH, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error reading SEO config:', error);
    return null;
  }
}

async function writeSEOConfig(config: any) {
  await fs.writeFile(SEO_CONFIG_PATH, JSON.stringify(config, null, 2), 'utf8');
}

export async function GET(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const config = await readSEOConfig();
    return NextResponse.json(config);
  } catch (error) {
    return NextResponse.json({ message: 'Failed to load SEO config' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    await writeSEOConfig(body);
    return NextResponse.json({ message: 'SEO config updated successfully' });
  } catch (error) {
    console.error('Error updating SEO config:', error);
    return NextResponse.json({ message: 'Failed to update SEO config' }, { status: 500 });
  }
}
