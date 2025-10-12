import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const SELECTED_WORKS_DATA_PATH = path.join(process.cwd(), 'data', 'selected-works-data.json');

export async function GET(req: NextRequest) {
  try {
    const fileContents = await fs.readFile(SELECTED_WORKS_DATA_PATH, 'utf8');
    const selectedWorksData = JSON.parse(fileContents);
    return NextResponse.json(selectedWorksData);
  } catch (error) {
    console.error('Error reading selected works data:', error);
    return NextResponse.json({ message: 'Failed to load selected works data' }, { status: 500 });
  }
}
