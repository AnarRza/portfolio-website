import { NextRequest, NextResponse } from 'next/server';
import { configService } from '@/lib/services/config.service';

export async function GET(req: NextRequest) {
  try {
    const config = await configService.getSiteConfig();
    
    return NextResponse.json(config.liveVisitors || {
      enabled: true,
      currentVisitors: Math.floor(Math.random() * 20) + 5,
      totalVisitors: 5847,
      todayVisitors: 234,
      position: 'top-right'
    });
  } catch (error) {
    console.error('Error reading analytics config:', error);
    return NextResponse.json({ message: 'Failed to load analytics' }, { status: 500 });
  }
}
