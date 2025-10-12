import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { verifyAdmin } from '@/lib/admin/auth';

const SELECTED_WORKS_DATA_PATH = path.join(process.cwd(), 'data', 'selected-works-data.json');

async function readSelectedWorksData(): Promise<any> {
  try {
    const fileContents = await fs.readFile(SELECTED_WORKS_DATA_PATH, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error reading selected works data:', error);
    return {};
  }
}

async function writeSelectedWorksData(data: any): Promise<void> {
  await fs.writeFile(SELECTED_WORKS_DATA_PATH, JSON.stringify(data, null, 2), 'utf8');
}

export async function GET(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const selectedWorksData = await readSelectedWorksData();
    return NextResponse.json(selectedWorksData);
  } catch (error) {
    return NextResponse.json({ message: 'Failed to load selected works data' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const updatedData = await req.json();
    await writeSelectedWorksData(updatedData);
    return NextResponse.json({ message: 'Selected works data updated successfully' });
  } catch (error) {
    console.error('Error updating selected works data:', error);
    return NextResponse.json({ message: 'Failed to update selected works data' }, { status: 500 });
  }
}
