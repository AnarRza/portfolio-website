import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { verifyAdmin } from '@/lib/admin/auth';

const FAQ_DATA_PATH = path.join(process.cwd(), 'data', 'faq-data.json');

async function readFAQData(): Promise<any> {
  try {
    const fileContents = await fs.readFile(FAQ_DATA_PATH, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error reading FAQ data:', error);
    return {};
  }
}

async function writeFAQData(data: any): Promise<void> {
  await fs.writeFile(FAQ_DATA_PATH, JSON.stringify(data, null, 2), 'utf8');
}

export async function GET(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const faqData = await readFAQData();
    return NextResponse.json(faqData);
  } catch (error) {
    return NextResponse.json({ message: 'Failed to load FAQ data' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const updatedData = await req.json();
    await writeFAQData(updatedData);
    return NextResponse.json({ message: 'FAQ data updated successfully' });
  } catch (error) {
    console.error('Error updating FAQ data:', error);
    return NextResponse.json({ message: 'Failed to update FAQ data' }, { status: 500 });
  }
}
