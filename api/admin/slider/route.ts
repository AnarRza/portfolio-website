import { NextRequest, NextResponse } from 'next/server';
import { verifyAdmin } from '@/lib/admin/auth';
import fs from 'fs';
import path from 'path';

const sliderDataPath = path.join(process.cwd(), 'data', 'slider-data.json');

export async function GET(request: NextRequest) {
  try {
    const isAdmin = await verifyAdmin(request);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const sliderData = JSON.parse(fs.readFileSync(sliderDataPath, 'utf8'));
    return NextResponse.json(sliderData);
  } catch (error) {
    console.error('Error fetching slider data:', error);
    return NextResponse.json({ error: 'Failed to fetch slider data' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const isAdmin = await verifyAdmin(request);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { id, src, alt, title, description, isActive, order } = body;

    let sliderData = [];
    try {
      sliderData = JSON.parse(fs.readFileSync(sliderDataPath, 'utf8'));
    } catch (error) {
      
    }

    if (id) {
      
      const index = sliderData.findIndex((slide: any) => slide.id === id);
      if (index !== -1) {
        sliderData[index] = { id, src, alt, title, description, isActive, order };
      } else {
        return NextResponse.json({ error: 'Slide not found' }, { status: 404 });
      }
    } else {
      
      const newId = Math.max(...sliderData.map((slide: any) => slide.id), 0) + 1;
      sliderData.push({ id: newId, src, alt, title, description, isActive, order });
    }

    fs.writeFileSync(sliderDataPath, JSON.stringify(sliderData, null, 2));

    return NextResponse.json({ success: true, data: sliderData });
  } catch (error) {
    console.error('Error saving slider data:', error);
    return NextResponse.json({ error: 'Failed to save slider data' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const isAdmin = await verifyAdmin(request);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = parseInt(searchParams.get('id') || '0');

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const sliderData = JSON.parse(fs.readFileSync(sliderDataPath, 'utf8'));

    const updatedData = sliderData.filter((slide: any) => slide.id !== id);

    fs.writeFileSync(sliderDataPath, JSON.stringify(updatedData, null, 2));

    return NextResponse.json({ success: true, data: updatedData });
  } catch (error) {
    console.error('Error deleting slide:', error);
    return NextResponse.json({ error: 'Failed to delete slide' }, { status: 500 });
  }
}

