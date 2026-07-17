import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';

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

    const enhancedMessage = `
Consultation Request:
Company: ${company || 'N/A'}
Project Type: ${projectType}
Budget: ${budget}
Preferred Date: ${preferredDate || 'N/A'}
Preferred Time: ${preferredTime || 'N/A'}

Message:
${message || 'No additional message'}
    `.trim();

    await prisma.contactSubmission.create({
      data: {
        name,
        email,
        phone: phone || '',
        message: enhancedMessage,
        source: 'Consultation Form',
        status: 'NEW',
        priority: 'high'
      }
    });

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
