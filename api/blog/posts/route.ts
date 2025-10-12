import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'

export async function GET(request: NextRequest) {
  try {
    const filePath = path.join(process.cwd(), 'data', 'blog-posts.json')
    const fileContents = await fs.readFile(filePath, 'utf8')
    const posts = JSON.parse(fileContents)
    
    return NextResponse.json(posts)
  } catch (error) {
    console.error('Failed to read blog posts:', error)
    return NextResponse.json([], { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const newPost = await request.json()
    const filePath = path.join(process.cwd(), 'data', 'blog-posts.json')

    const fileContents = await fs.readFile(filePath, 'utf8')
    const posts = JSON.parse(fileContents)

    posts.push(newPost)

    await fs.writeFile(filePath, JSON.stringify(posts, null, 2), 'utf8')
    
    return NextResponse.json({ success: true, post: newPost })
  } catch (error) {
    console.error('Failed to save blog post:', error)
    return NextResponse.json({ error: 'Failed to save' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const updatedPost = await request.json()
    const filePath = path.join(process.cwd(), 'data', 'blog-posts.json')

    const fileContents = await fs.readFile(filePath, 'utf8')
    const posts = JSON.parse(fileContents)

    const index = posts.findIndex((p: any) => p.id === updatedPost.id)
    if (index !== -1) {
      posts[index] = { ...updatedPost, updatedAt: new Date().toISOString() }

      await fs.writeFile(filePath, JSON.stringify(posts, null, 2), 'utf8')
      
      return NextResponse.json({ success: true, post: posts[index] })
    } else {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }
  } catch (error) {
    console.error('Failed to update blog post:', error)
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json({ error: 'Post ID required' }, { status: 400 })
    }
    
    const filePath = path.join(process.cwd(), 'data', 'blog-posts.json')

    const fileContents = await fs.readFile(filePath, 'utf8')
    const posts = JSON.parse(fileContents)

    const filteredPosts = posts.filter((p: any) => p.id !== id)
    
    if (filteredPosts.length === posts.length) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }

    await fs.writeFile(filePath, JSON.stringify(filteredPosts, null, 2), 'utf8')
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete blog post:', error)
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 })
  }
}
