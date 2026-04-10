import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { verifyAdmin } from '@/lib/admin/auth';

const CONSULTATIONS_PATH = path.join(process.cwd(), 'data', 'consultations.json');

async function readConsultations() {
  try {
    const fileContents = await fs.readFile(CONSULTATIONS_PATH, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    return [];
  }
}

export async function GET(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const consultations = await readConsultations();
    return NextResponse.json({ consultations });
  } catch (error) {
    return NextResponse.json({ message: 'Failed to load consultations' }, { status: 500 });
  }
}
