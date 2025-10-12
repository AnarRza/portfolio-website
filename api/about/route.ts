import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const ABOUT_DATA_PATH = path.join(process.cwd(), 'data', 'about.json');

export async function GET(req: NextRequest) {
  try {
    const fileContents = await fs.readFile(ABOUT_DATA_PATH, 'utf8');
    const aboutData = JSON.parse(fileContents);
    return NextResponse.json(aboutData);
  } catch (error) {
    console.error('Error reading about data:', error);
    return NextResponse.json({ message: 'Failed to load about data' }, { status: 500 });
  }
}
