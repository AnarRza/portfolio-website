import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { verifyAdmin } from '@/lib/admin/auth';

const SUBSCRIBERS_PATH = path.join(process.cwd(), 'data', 'newsletter-subscribers.json');

interface Subscriber {
  id: string;
  email: string;
  subscribedAt: string;
  active: boolean;
}

async function readSubscribers(): Promise<Subscriber[]> {
  try {
    const fileContents = await fs.readFile(SUBSCRIBERS_PATH, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    return [];
  }
}

async function writeSubscribers(subscribers: Subscriber[]): Promise<void> {
  await fs.writeFile(SUBSCRIBERS_PATH, JSON.stringify(subscribers, null, 2), 'utf8');
}

export async function GET(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const subscribers = await readSubscribers();
    return NextResponse.json({ subscribers });
  } catch (error) {
    return NextResponse.json({ message: 'Failed to load subscribers' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { action, subscriberId } = body;

    const subscribers = await readSubscribers();

    if (action === 'activate') {
      const subscriber = subscribers.find(s => s.id === subscriberId);
      if (subscriber) {
        subscriber.active = true;
        await writeSubscribers(subscribers);
        return NextResponse.json({ message: 'Subscriber activated successfully' });
      }
      return NextResponse.json({ message: 'Subscriber not found' }, { status: 404 });
    }

    if (action === 'deactivate') {
      const subscriber = subscribers.find(s => s.id === subscriberId);
      if (subscriber) {
        subscriber.active = false;
        await writeSubscribers(subscribers);
        return NextResponse.json({ message: 'Subscriber deactivated successfully' });
      }
      return NextResponse.json({ message: 'Subscriber not found' }, { status: 404 });
    }

    if (action === 'delete') {
      const updatedSubscribers = subscribers.filter(s => s.id !== subscriberId);
      await writeSubscribers(updatedSubscribers);
      return NextResponse.json({ message: 'Subscriber deleted successfully' });
    }

    return NextResponse.json({ message: 'Invalid action' }, { status: 400 });

  } catch (error) {
    console.error('Error managing subscriber:', error);
    return NextResponse.json(
      { message: 'Failed to manage subscriber' },
      { status: 500 }
    );
  }
}
