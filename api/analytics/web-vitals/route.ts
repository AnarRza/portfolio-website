import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const VITALS_FILE = path.join(process.cwd(), 'data', 'web-vitals.json');

export async function POST(req: NextRequest) {
  try {
    const metric = await req.json();

    let vitals: any[] = [];
    try {
      const data = await fs.readFile(VITALS_FILE, 'utf8');
      vitals = JSON.parse(data);
    } catch {
      
      vitals = [];
    }

    vitals.push({
      ...metric,
      timestamp: new Date().toISOString(),
      userAgent: req.headers.get('user-agent'),
      url: req.headers.get('referer')
    });

    if (vitals.length > 1000) {
      vitals = vitals.slice(-1000);
    }

    await fs.writeFile(VITALS_FILE, JSON.stringify(vitals, null, 2));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saving web vitals:', error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const data = await fs.readFile(VITALS_FILE, 'utf8');
    const vitals = JSON.parse(data);

    const metrics = ['CLS', 'FID', 'LCP', 'FCP', 'TTFB'];
    const averages: any = {};

    metrics.forEach(metric => {
      const values = vitals
        .filter((v: any) => v.name === metric)
        .map((v: any) => v.value);
      
      if (values.length > 0) {
        averages[metric] = {
          avg: values.reduce((a: number, b: number) => a + b, 0) / values.length,
          min: Math.min(...values),
          max: Math.max(...values),
          count: values.length
        };
      }
    });

    return NextResponse.json({
      averages,
      recentMetrics: vitals.slice(-50)
    });
  } catch (error) {
    return NextResponse.json({ averages: {}, recentMetrics: [] });
  }
}

