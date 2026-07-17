import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { verifyAdmin } from '@/lib/admin/auth';
import { prisma } from '@/lib/db/prisma';

function revalidateProjectsSurfaces(): void {
  for (const loc of ['az', 'en', 'ru']) {
    revalidatePath(`/${loc}/projects`);
  }
}

export async function GET(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
  try {
    const projects = await prisma.project.findMany({
      orderBy: { sortOrder: 'asc' },
    });
    return NextResponse.json(projects);
  } catch (error) {
    console.error('Error fetching projects:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const data = await req.json();
    
    // Auto-calculate sortOrder
    const maxOrderProj = await prisma.project.findFirst({
      orderBy: { sortOrder: 'desc' },
      select: { sortOrder: true },
    });
    const nextOrder = (maxOrderProj?.sortOrder ?? 0) + 1;

    const newProject = await prisma.project.create({
      data: {
        titleAz: data.titleAz || '',
        titleEn: data.titleEn || null,
        titleRu: data.titleRu || null,
        descriptionAz: data.descriptionAz || null,
        descriptionEn: data.descriptionEn || null,
        descriptionRu: data.descriptionRu || null,
        technologies: data.technologies || [],
        status: data.status || 'completed',
        link: data.link || null,
        imageUrl: data.imageUrl || null,
        sortOrder: data.sortOrder ?? nextOrder,
      },
    });

    revalidateProjectsSurfaces();
    return NextResponse.json(newProject, { status: 201 });
  } catch (error) {
    console.error('Error creating project:', error);
    return NextResponse.json({ message: 'Failed to create project' }, { status: 500 });
  }
}
