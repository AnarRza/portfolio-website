import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { verifyAdmin } from '@/lib/admin/auth';
import { prisma } from '@/lib/db/prisma';

function revalidateProjectsSurfaces(): void {
  for (const loc of ['az', 'en', 'ru']) {
    revalidatePath(`/${loc}/projects`);
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const data = await req.json();
    const updatedProject = await prisma.project.update({
      where: { id: params.id },
      data: {
        titleAz: data.titleAz,
        titleEn: data.titleEn,
        titleRu: data.titleRu,
        descriptionAz: data.descriptionAz,
        descriptionEn: data.descriptionEn,
        descriptionRu: data.descriptionRu,
        technologies: data.technologies,
        status: data.status,
        link: data.link,
        imageUrl: data.imageUrl,
        sortOrder: data.sortOrder,
      },
    });

    revalidateProjectsSurfaces();
    return NextResponse.json(updatedProject);
  } catch (error) {
    console.error('Error updating project:', error);
    return NextResponse.json({ message: 'Failed to update project' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    await prisma.project.delete({
      where: { id: params.id },
    });
    revalidateProjectsSurfaces();
    return NextResponse.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Error deleting project:', error);
    return NextResponse.json({ message: 'Failed to delete project' }, { status: 500 });
  }
}
