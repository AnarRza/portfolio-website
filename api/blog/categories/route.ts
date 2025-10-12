import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'

export async function GET(request: NextRequest) {
  try {
    const filePath = path.join(process.cwd(), 'data', 'blog-categories.json')
    const fileContents = await fs.readFile(filePath, 'utf8')
    const categories = JSON.parse(fileContents)

    const enabledCategories = categories.filter((cat: any) => cat.enabled)
    
    return NextResponse.json(enabledCategories)
  } catch (error) {
    console.error('Failed to read blog categories:', error)
    return NextResponse.json([], { status: 500 })
  }
}
