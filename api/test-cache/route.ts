

import { NextRequest, NextResponse } from 'next/server';
import { cache } from '@/lib/cache-manager';
import { withCache } from '@/lib/api-cache-middleware';

export async function GET(request: NextRequest) {
  return withCache(
    request,
    async () => {
      const now = new Date().toISOString();
      const randomNumber = Math.random();

      return NextResponse.json({
        message: 'Cache test endpoint',
        timestamp: now,
        random: randomNumber,
        cached: false,
      });
    },
    {
      ttl: 30, 
    }
  );
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const action = body.action;

  if (action === 'stats') {
    const stats = cache.getStats();
    return NextResponse.json({
      ...stats,
      memoryMB: (stats.memory / 1024 / 1024).toFixed(2),
    });
  }

  if (action === 'clear') {
    cache.clear();
    return NextResponse.json({
      message: 'Cache cleared successfully',
    });
  }

  if (action === 'set') {
    cache.set('test:key', { data: 'test' }, 60);
    return NextResponse.json({
      message: 'Test key set',
    });
  }

  if (action === 'get') {
    const data = cache.get('test:key');
    return NextResponse.json({
      data,
      exists: cache.has('test:key'),
      ttl: cache.getTTL('test:key'),
    });
  }

  return NextResponse.json(
    { error: 'Invalid action' },
    { status: 400 }
  );
}

