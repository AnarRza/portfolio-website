import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { verifyAdmin } from '@/lib/admin/auth';

const ABOUT_DATA_PATH = path.join(process.cwd(), 'data', 'about-data.json');

async function readAboutData(): Promise<any> {
  try {
    const fileContents = await fs.readFile(ABOUT_DATA_PATH, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error reading about data:', error);
    return {};
  }
}

async function writeAboutData(data: any): Promise<void> {
  await fs.writeFile(ABOUT_DATA_PATH, JSON.stringify(data, null, 2), 'utf8');
}

export async function GET(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const aboutData = await readAboutData();
    return NextResponse.json(aboutData);
  } catch (error) {
    return NextResponse.json({ message: 'Failed to load about data' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    await writeAboutData(body);
    return NextResponse.json({ message: 'About data updated successfully' });
  } catch (error) {
    console.error('Error updating about data:', error);
    return NextResponse.json({ message: 'Failed to update about data' }, { status: 500 });
  }
}
