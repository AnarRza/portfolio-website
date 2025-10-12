import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const sliderDataPath = path.join(process.cwd(), 'data', 'slider-data.json');

export async function GET() {
  try {
    const sliderData = JSON.parse(fs.readFileSync(sliderDataPath, 'utf8'));

    const activeSlides = sliderData
      .filter((slide: any) => slide.isActive)
      .sort((a: any, b: any) => a.order - b.order);

    return NextResponse.json(activeSlides);
  } catch (error) {
    console.error('Error fetching slider data:', error);
    return NextResponse.json({ error: 'Failed to fetch slider data' }, { status: 500 });
  }
}

