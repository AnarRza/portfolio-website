import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { serverContactSchema } from '@/lib/validation';
import { getClientIP, getUserAgent, formDataToObject } from '@/lib/utils';

export const runtime = 'nodejs';

const rateLimitMap = new Map<string, { count: number; lastReset: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 60 * 1000; 
  const maxRequests = 5;

  const current = rateLimitMap.get(ip);
  
  if (!current || now - current.lastReset > windowMs) {
    rateLimitMap.set(ip, { count: 1, lastReset: now });
    return true;
  }

  if (current.count >= maxRequests) {
    return false;
  }

  current.count++;
  return true;
}

async function sendEmail(data: any): Promise<void> {
  const { RESEND_API_KEY } = process.env;
  
  if (!RESEND_API_KEY) {
    
    console.log('📧 Email göndərilməlidir (RESEND_API_KEY yoxdur):');
    console.log({
      to: data.email,
      subject: 'Yeni müraciət - Contact Form',
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        company: data.company,
        message: data.message,
        projectTypes: data.projectTypes,
        budget: data.budget,
        contactMethod: data.contactMethod
      }
    });
    return;
  }

  console.log('📧 Email RESEND ilə göndərilməlidir:', data.email);
}

export async function POST(request: NextRequest) {
  try {
    
    const ip = getClientIP(request);
    const userAgent = getUserAgent(request);

    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { message: 'Çox sayda sorğu göndərdiniz. Zəhmət olmasa 1 dəqiqə gözləyin.' },
        { status: 429 }
      );
    }

    const formData = await request.formData();
    const rawData = formDataToObject(formData);

    const validationResult = serverContactSchema.safeParse({
      ...rawData,
      ip,
      userAgent,
      timestamp: new Date().toISOString()
    });

    if (!validationResult.success) {
      const errors = validationResult.error.errors.map((err: any) => ({
        field: err.path.join('.'),
        message: err.message
      }));
      
      return NextResponse.json(
        { message: 'Validation xətası', errors },
        { status: 400 }
      );
    }

    const data = validationResult.data;

    if (data.website && data.website.trim() !== '') {
      console.log('🚫 Honeypot tetiklendi:', data.website);
      return NextResponse.json(
        { message: 'Spam müraciəti bloklandı' },
        { status: 400 }
      );
    }

    if (data.formStart) {
      const formStartTime = parseInt(data.formStart);
      const currentTime = Date.now();
      const minDuration = 3000; 

      if (currentTime - formStartTime < minDuration) {
        return NextResponse.json(
          { message: 'Form çox tez göndərildi. Zəhmət olmasa bir neçə saniyə gözləyin.' },
          { status: 400 }
        );
      }
    }

    if (data.attachment && data.attachment instanceof File) {
      const allowedTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ];
      
      if (!allowedTypes.includes(data.attachment.type)) {
        return NextResponse.json(
          { message: 'Yalnız PDF və DOCX faylları qəbul edilir' },
          { status: 400 }
        );
      }

      const maxSize = 5 * 1024 * 1024; 
      if (data.attachment.size > maxSize) {
        return NextResponse.json(
          { message: 'Fayl ölçüsü maksimum 5MB ola bilər' },
          { status: 400 }
        );
      }
    }

    const submission = {
      id: `contact-${Date.now()}`,
      timestamp: new Date().toISOString(),
      ip,
      userAgent: userAgent.substring(0, 100),
      name: data.name,
      email: data.email,
      phone: data.phone || '',
      company: data.company || '',
      budget: data.budget || '',
      projectTypes: data.projectTypes,
      message: data.message,
      contactMethod: data.contactMethod,
      preferredTime: data.preferredTime || '',
      hasAttachment: !!data.attachment,
      attachmentName: data.attachment?.name || '',
      status: 'pending', 
      read: false
    };

    try {
      const submissionsPath = path.join(process.cwd(), 'data', 'contact-submissions.json');
      let submissions: any[] = [];
      
      if (fs.existsSync(submissionsPath)) {
        const fileContent = fs.readFileSync(submissionsPath, 'utf8');
        submissions = JSON.parse(fileContent);
      }
      
      submissions.unshift(submission); 
      fs.writeFileSync(submissionsPath, JSON.stringify(submissions, null, 2));
      
      console.log('✅ Müraciət saxlanıldı:', submission.id);
    } catch (saveError) {
      console.error('❌ Müraciət saxlanmadı:', saveError);
    }

    console.log('📝 Yeni müraciət:', {
      id: submission.id,
      name: data.name,
      email: data.email,
      projectTypes: data.projectTypes
    });

    console.info('📊 Analytics Event:', {
      event: 'contact_form_submit',
      properties: {
        project_types: data.projectTypes,
        budget: data.budget,
        contact_method: data.contactMethod,
        has_phone: !!data.phone,
        has_company: !!data.company,
        has_attachment: !!data.attachment,
        message_length: data.message.length
      }
    });

    await sendEmail(data);

    if (data.attachment && data.attachment instanceof File) {

      console.log('📎 Fayl yükləndi:', {
        name: data.attachment.name,
        size: data.attachment.size,
        type: data.attachment.type
      });
    }

    return NextResponse.json(
      { 
        message: 'Müraciətiniz uğurla qəbul edildi',
        id: submission.id
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('❌ Contact API xətası:', error);
    
    return NextResponse.json(
      { message: 'Gözlənilməz xəta baş verdi. Zəhmət olmasa yenidən cəhd edin.' },
      { status: 500 }
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}