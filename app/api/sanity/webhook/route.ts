import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath, revalidateTag } from 'next/cache'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { _type, _id } = body

    const secret = request.headers.get('x-sanity-webhook-secret')
    if (process.env.SANITY_WEBHOOK_SECRET && secret !== process.env.SANITY_WEBHOOK_SECRET) {
      return NextResponse.json({ error: 'Invalid secret' }, { status: 401 })
    }

    switch (_type) {
      case 'post':
        
        revalidatePath('/az/blog')
        revalidatePath('/en/blog')
        revalidatePath('/ru/blog')

        if (body.slug) {
          const locales = ['az', 'en', 'ru']
          locales.forEach(locale => {
            if (body.slug[locale]?.current) {
              revalidatePath(`/${locale}/blog/${body.slug[locale].current}`)
            }
          })
        }

        revalidatePath('/az')
        revalidatePath('/en')
        revalidatePath('/ru')

        revalidateTag('blog-posts')
        revalidateTag('featured-posts')
        break

      case 'category':
        
        if (body.slug) {
          const locales = ['az', 'en', 'ru']
          locales.forEach(locale => {
            if (body.slug[locale]?.current) {
              revalidatePath(`/${locale}/blog/categories/${body.slug[locale].current}`)
            }
          })
        }
        
        revalidateTag('categories')
        break

      case 'tag':
        
        if (body.slug) {
          const locales = ['az', 'en', 'ru']
          locales.forEach(locale => {
            if (body.slug[locale]?.current) {
              revalidatePath(`/${locale}/blog/tags/${body.slug[locale].current}`)
            }
          })
        }
        
        revalidateTag('tags')
        break

      case 'author':
        
        if (body.handle?.current) {
          revalidatePath(`/az/authors/${body.handle.current}`)
          revalidatePath(`/en/authors/${body.handle.current}`)
          revalidatePath(`/ru/authors/${body.handle.current}`)
        }
        
        revalidateTag('authors')
        break

      case 'siteSettings':
        
        revalidatePath('/az')
        revalidatePath('/en')
        revalidatePath('/ru')
        
        revalidateTag('site-settings')
        break

      default:
        console.log(`Unknown document type: ${_type}`)
    }

    return NextResponse.json({ 
      revalidated: true, 
      now: Date.now(),
      type: _type,
      id: _id
    })
  } catch (err) {
    console.error('Webhook error:', err)
    return NextResponse.json(
      { error: 'Failed to process webhook' },
      { status: 500 }
    )
  }
}
