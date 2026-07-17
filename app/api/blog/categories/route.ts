import { NextRequest, NextResponse } from 'next/server'
import { configService } from '@/lib/services/config.service'

export async function GET(request: NextRequest) {
  try {
    const categories = await configService.getConfigValue("blog.categories") as any[] || [];
    const enabledCategories = categories.filter((cat: any) => cat.enabled !== false);
    return NextResponse.json(enabledCategories);
  } catch (error) {
    console.error('Failed to read blog categories:', error);
    return NextResponse.json([], { status: 500 });
  }
}
