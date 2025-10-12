import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { verifyAdmin } from '@/lib/admin/auth';

const TESTIMONIALS_DATA_PATH = path.join(process.cwd(), 'data', 'testimonials-data.json');
const PENDING_REVIEWS_PATH = path.join(process.cwd(), 'data', 'pending-reviews.json');

async function readTestimonialsData(): Promise<any> {
  try {
    const fileContents = await fs.readFile(TESTIMONIALS_DATA_PATH, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error reading testimonials data:', error);
    return {};
  }
}

async function writeTestimonialsData(data: any): Promise<void> {
  await fs.writeFile(TESTIMONIALS_DATA_PATH, JSON.stringify(data, null, 2), 'utf8');
}

async function readPendingReviews(): Promise<any[]> {
  try {
    const fileContents = await fs.readFile(PENDING_REVIEWS_PATH, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    return [];
  }
}

async function writePendingReviews(reviews: any[]): Promise<void> {
  await fs.writeFile(PENDING_REVIEWS_PATH, JSON.stringify(reviews, null, 2), 'utf8');
}

export async function GET(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const testimonialsData = await readTestimonialsData();
    const pendingReviews = await readPendingReviews();
    
    return NextResponse.json({
      ...testimonialsData,
      pendingReviews
    });
  } catch (error) {
    return NextResponse.json({ message: 'Failed to load testimonials data' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { action, ...data } = body;

    if (action === 'approve') {
      
      const { reviewId } = data;
      const pendingReviews = await readPendingReviews();
      const testimonialsData = await readTestimonialsData();
      
      const review = pendingReviews.find(r => r.id === reviewId);
      if (!review) {
        return NextResponse.json({ message: 'Review not found' }, { status: 404 });
      }

      const newTestimonial = {
        id: Date.now(),
        name: { az: review.name, en: review.name, ru: review.name },
        role: { az: review.role, en: review.role, ru: review.role },
        company: { az: review.company, en: review.company, ru: review.company },
        text: { az: review.text, en: review.text, ru: review.text },
        rating: review.rating,
        avatar: '',
        enabled: true,
        order: testimonialsData.testimonials.length + 1,
        approved: true
      };

      testimonialsData.testimonials.push(newTestimonial);
      await writeTestimonialsData(testimonialsData);

      const updatedPendingReviews = pendingReviews.filter(r => r.id !== reviewId);
      await writePendingReviews(updatedPendingReviews);

      return NextResponse.json({ message: 'Review approved successfully' });

    } else if (action === 'reject') {
      
      const { reviewId } = data;
      const pendingReviews = await readPendingReviews();
      
      const updatedPendingReviews = pendingReviews.filter(r => r.id !== reviewId);
      await writePendingReviews(updatedPendingReviews);

      return NextResponse.json({ message: 'Review rejected successfully' });

    } else {
      
      await writeTestimonialsData(data);
      return NextResponse.json({ message: 'Testimonials data updated successfully' });
    }

  } catch (error) {
    console.error('Error updating testimonials data:', error);
    return NextResponse.json({ message: 'Failed to update testimonials data' }, { status: 500 });
  }
}
