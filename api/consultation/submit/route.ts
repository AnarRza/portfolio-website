import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const CONSULTATIONS_PATH = path.join(process.cwd(), 'data', 'consultations.json');

interface Consultation {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  projectType: string;
  budget: string;
  message: string;
  preferredDate?: string;
  preferredTime?: string;
  submittedAt: string;
  status: 'pending' | 'contacted' | 'scheduled' | 'completed';
}

async function readConsultations(): Promise<Consultation[]> {
  try {
    const fileContents = await fs.readFile(CONSULTATIONS_PATH, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    return [];
  }
}

async function writeConsultations(consultations: Consultation[]): Promise<void> {
  await fs.writeFile(CONSULTATIONS_PATH, JSON.stringify(consultations, null, 2), 'utf8');
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, phone, company, projectType, budget, message, preferredDate, preferredTime } = body;

    if (!name || !email || !phone || !projectType || !budget) {
      return NextResponse.json(
        { message: 'Required fields are missing' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { message: 'Invalid email format' },
        { status: 400 }
      );
    }

    const consultations = await readConsultations();

    const newConsultation: Consultation = {
      id: Date.now().toString(),
      name,
      email,
      phone,
      company: company || '',
      projectType,
      budget,
      message: message || '',
      preferredDate: preferredDate || '',
      preferredTime: preferredTime || '',
      submittedAt: new Date().toISOString(),
      status: 'pending'
    };

    consultations.push(newConsultation);
    await writeConsultations(consultations);

    console.log('📅 New consultation request:', newConsultation);

    return NextResponse.json({
      message: 'Consultation request submitted successfully',
      status: 'pending'
    });

  } catch (error) {
    console.error('Error submitting consultation:', error);
    return NextResponse.json(
      { message: 'Failed to submit consultation' },
      { status: 500 }
    );
  }
}
