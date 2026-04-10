import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const TESTIMONIALS_DATA_PATH = path.join(process.cwd(), 'data', 'testimonials-data.json');

export async function GET(req: NextRequest) {
  try {
    const fileContents = await fs.readFile(TESTIMONIALS_DATA_PATH, 'utf8');
    const testimonialsData = JSON.parse(fileContents);
    return NextResponse.json(testimonialsData);
  } catch (error) {
    console.error('Error reading testimonials data:', error);
    return NextResponse.json({ message: 'Failed to load testimonials data' }, { status: 500 });
  }
}
