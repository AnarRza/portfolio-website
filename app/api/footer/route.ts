import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const footerDataPath = path.join(process.cwd(), 'data', 'footer-data.json');

export async function GET() {
  try {
    const footerData = JSON.parse(fs.readFileSync(footerDataPath, 'utf8'));
    return NextResponse.json(footerData);
  } catch (error) {
    console.error('Error fetching footer data:', error);
    return NextResponse.json({ error: 'Failed to fetch footer data' }, { status: 500 });
  }
}

