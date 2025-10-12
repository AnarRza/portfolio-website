import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const configPath = path.join(process.cwd(), 'data', 'contact-config.json');

export async function GET() {
  try {
    const data = fs.readFileSync(configPath, 'utf8');
    return NextResponse.json(JSON.parse(data));
  } catch (error) {
    console.error('Contact config read error:', error);

    return NextResponse.json({
      hero: {
        title: { az: "Mənimlə əlaqə saxlayın", en: "Contact Me", ru: "Свяжитесь со мной" },
        subtitle: { az: "24 saat ərzində geri dönüş", en: "Reply within 24 hours", ru: "Ответ в течение 24 часов" },
        enabled: true
      },
      appearance: {
        backgroundColor: "#f9fafb",
        textColor: "#1f2937",
        accentColor: "#3b82f6"
      }
    });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    fs.writeFileSync(configPath, JSON.stringify(body, null, 2));
    
    return NextResponse.json({ 
      message: 'Contact konfiqurasiyası yeniləndi',
      data: body
    });
  } catch (error) {
    console.error('Contact config update error:', error);
    return NextResponse.json(
      { message: 'Xəta baş verdi' },
      { status: 500 }
    );
  }
}
