import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const FAQ_DATA_PATH = path.join(process.cwd(), 'data', 'faq-data.json');

export async function GET(req: NextRequest) {
  try {
    const fileContents = await fs.readFile(FAQ_DATA_PATH, 'utf8');
    const faqData = JSON.parse(fileContents);
    return NextResponse.json(faqData);
  } catch (error) {
    console.error('Error reading FAQ data:', error);
    return NextResponse.json({ message: 'Failed to load FAQ data' }, { status: 500 });
  }
}
