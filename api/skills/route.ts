import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const SKILLS_DATA_PATH = path.join(process.cwd(), 'data', 'skills-data.json');

export async function GET(req: NextRequest) {
  try {
    const fileContents = await fs.readFile(SKILLS_DATA_PATH, 'utf8');
    const skillsData = JSON.parse(fileContents);
    return NextResponse.json(skillsData);
  } catch (error) {
    console.error('Error reading skills data:', error);
    return NextResponse.json({ message: 'Failed to load skills data' }, { status: 500 });
  }
}
