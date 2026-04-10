import { NextResponse } from 'next/server';
import { getSiteConfig } from '@/lib/site-config';

export async function GET() {
  try {
    const config = getSiteConfig();
    return NextResponse.json(config);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch configuration' },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';

