import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const PENDING_REVIEWS_PATH = path.join(process.cwd(), 'data', 'pending-reviews.json');

interface ReviewSubmission {
  id: string;
  name: string;
  email: string;
  role: string;
  company: string;
  rating: number;
  text: string;
  submittedAt: string;
  status: 'pending';
}

async function readPendingReviews(): Promise<ReviewSubmission[]> {
  try {
    const fileContents = await fs.readFile(PENDING_REVIEWS_PATH, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    
    return [];
  }
}

async function writePendingReviews(reviews: ReviewSubmission[]): Promise<void> {
  await fs.writeFile(PENDING_REVIEWS_PATH, JSON.stringify(reviews, null, 2), 'utf8');
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, role, company, rating, text } = body;

    if (!name || !email || !text || !rating) {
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

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { message: 'Rating must be between 1 and 5' },
        { status: 400 }
      );
    }

    const pendingReviews = await readPendingReviews();

    const newReview: ReviewSubmission = {
      id: Date.now().toString(),
      name,
      email,
      role: role || '',
      company: company || '',
      rating,
      text,
      submittedAt: new Date().toISOString(),
      status: 'pending'
    };

    pendingReviews.push(newReview);

    await writePendingReviews(pendingReviews);

    return NextResponse.json({
      message: 'Review submitted successfully. It will be reviewed before appearing on the website.',
      status: 'pending'
    });

  } catch (error) {
    console.error('Error submitting review:', error);
    return NextResponse.json(
      { message: 'Failed to submit review' },
      { status: 500 }
    );
  }
}
