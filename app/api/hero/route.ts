
import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { withCache } from '@/lib/api-cache-middleware';
import { configService } from '@/lib/services/config.service';

export async function GET(request: NextRequest) {
  return withCache(
    request,
    async () => {
      try {
        const data = await configService.getHeroDocumentJson();
        return NextResponse.json(data);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return NextResponse.json(
          { 
            error: 'Failed to load hero data',
            message: errorMessage,
            timestamp: new Date().toISOString()
          },
          { status: 500 }
        );
      }
    },
    {
      ttl: 600, 
    }
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const filePath = path.join(process.cwd(), 'data', 'hero-data.json');
    await fs.writeFile(filePath, JSON.stringify(body, null, 2));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to save hero data:', error);
    return NextResponse.json(
      { error: 'Failed to save hero data' },
      { status: 500 }
    );
  }
}
