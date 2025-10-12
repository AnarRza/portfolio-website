import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const submissionsPath = path.join(process.cwd(), 'data', 'contact-submissions.json');

export async function GET() {
  try {
    if (!fs.existsSync(submissionsPath)) {
      return NextResponse.json([]);
    }

    const data = fs.readFileSync(submissionsPath, 'utf8');
    const submissions = JSON.parse(data);
    
    return NextResponse.json(submissions);
  } catch (error) {
    console.error('Contact submissions read error:', error);
    return NextResponse.json([]);
  }
}

export async function PATCH(request: Request) {
  try {
    const { id, status, read } = await request.json();

    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    if (!fs.existsSync(submissionsPath)) {
      return NextResponse.json(
        { message: 'Submissions not found' },
        { status: 404 }
      );
    }

    const data = fs.readFileSync(submissionsPath, 'utf8');
    let submissions = JSON.parse(data);
    
    const index = submissions.findIndex((s: any) => s.id === id);
    if (index === -1) {
      return NextResponse.json(
        { message: 'Submission not found' },
        { status: 404 }
      );
    }

    if (status !== undefined) {
      submissions[index].status = status;
    }
    if (read !== undefined) {
      submissions[index].read = read;
    }

    fs.writeFileSync(submissionsPath, JSON.stringify(submissions, null, 2));
    
    return NextResponse.json({ 
      message: 'Status yeniləndi',
      submission: submissions[index]
    });
  } catch (error) {
    console.error('Contact submission update error:', error);
    return NextResponse.json(
      { message: 'Xəta baş verdi' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    if (!fs.existsSync(submissionsPath)) {
      return NextResponse.json(
        { message: 'Submissions not found' },
        { status: 404 }
      );
    }

    const data = fs.readFileSync(submissionsPath, 'utf8');
    let submissions = JSON.parse(data);
    
    submissions = submissions.filter((s: any) => s.id !== id);
    
    fs.writeFileSync(submissionsPath, JSON.stringify(submissions, null, 2));
    
    return NextResponse.json({ 
      message: 'Müraciət silindi'
    });
  } catch (error) {
    console.error('Contact submission delete error:', error);
    return NextResponse.json(
      { message: 'Xəta baş verdi' },
      { status: 500 }
    );
  }
}
