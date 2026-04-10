import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { verifyAdmin } from '@/lib/admin/auth';

const SKILLS_DATA_PATH = path.join(process.cwd(), 'data', 'skills-data.json');

async function readSkillsData(): Promise<any> {
  try {
    const fileContents = await fs.readFile(SKILLS_DATA_PATH, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error reading skills data:', error);
    return {};
  }
}

async function writeSkillsData(data: any): Promise<void> {
  await fs.writeFile(SKILLS_DATA_PATH, JSON.stringify(data, null, 2), 'utf8');
}

export async function GET(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const skillsData = await readSkillsData();
    return NextResponse.json(skillsData);
  } catch (error) {
    return NextResponse.json({ message: 'Failed to load skills data' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const updatedData = await req.json();
    await writeSkillsData(updatedData);
    return NextResponse.json({ message: 'Skills data updated successfully' });
  } catch (error) {
    console.error('Error updating skills data:', error);
    return NextResponse.json({ message: 'Failed to update skills data' }, { status: 500 });
  }
}
