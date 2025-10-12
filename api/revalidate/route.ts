import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath, revalidateTag } from 'next/cache'

export async function POST(request: NextRequest) {
  try {
    const { paths, tags } = await request.json()

    if (paths && Array.isArray(paths)) {
      for (const path of paths) {
        revalidatePath(path)
      }
    }

    if (tags && Array.isArray(tags)) {
      for (const tag of tags) {
        revalidateTag(tag)
      }
    }

    return NextResponse.json({ 
      revalidated: true, 
      now: Date.now(),
      paths: paths || [],
      tags: tags || []
    })
  } catch (err) {
    console.error('Revalidation error:', err)
    return NextResponse.json(
      { error: 'Failed to revalidate' },
      { status: 500 }
    )
  }
}
