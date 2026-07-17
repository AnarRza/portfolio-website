import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/middleware';
import { requirePermission } from '@/lib/auth/require-permission';
import { prisma } from '@/lib/db/prisma';

async function handleGET(req: NextRequest) {
  try {
    const submissions = await prisma.contactSubmission.findMany({
      where: { source: 'Consultation Form' },
      orderBy: { createdAt: 'desc' }
    });

    const consultations = submissions.map(sub => {
      const lines = sub.message.split('\n');
      const getLine = (prefix: string) => lines.find(l => l.startsWith(prefix))?.replace(prefix, '').trim() || '';

      return {
        id: sub.id,
        name: sub.name,
        email: sub.email,
        phone: sub.phone,
        company: getLine('Company: '),
        projectType: getLine('Project Type: '),
        budget: getLine('Budget: '),
        preferredDate: getLine('Preferred Date: '),
        preferredTime: getLine('Preferred Time: '),
        message: sub.message,
        status: sub.status === 'NEW' ? 'pending' : (sub.status === 'ARCHIVED' ? 'completed' : 'contacted'),
        submittedAt: sub.createdAt.toISOString()
      };
    });

    return NextResponse.json({ consultations });
  } catch (error) {
    console.error('Failed to load consultations:', error);
    return NextResponse.json({ message: 'Failed to load consultations' }, { status: 500 });
  }
}

export const GET = requireAdmin(requirePermission("leads", "read")(handleGET));
