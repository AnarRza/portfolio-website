import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const DATA_PATH = path.join(process.cwd(), 'data', 'projects-data.json');

export async function GET() {
  try {
    const file = await fs.readFile(DATA_PATH, 'utf8');
    return NextResponse.json(JSON.parse(file));
  } catch {
    return NextResponse.json({ projects: [] });
  }
}
