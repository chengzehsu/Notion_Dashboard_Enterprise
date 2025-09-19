import { NextRequest, NextResponse } from 'next/server'
import { notionService } from '@/lib/notion-client'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const pageId = searchParams.get('pageId')
    const includeBlocks = searchParams.get('includeBlocks') === 'true'

    if (!pageId) {
      return NextResponse.json(
        { error: 'Page ID is required' },
        { status: 400 }
      )
    }

    // 清理頁面 ID（移除破折號和格式化）
    const cleanPageId = pageId.replace(/-/g, '')

    const pageData = await notionService.getPage(cleanPageId)
    
    let result: any = pageData

    if (includeBlocks) {
      const blocks = await notionService.getPageBlocks(cleanPageId)
      result = {
        ...pageData,
        blocks
      }
    }

    return NextResponse.json(result)
  } catch (error: any) {
    console.error('API Error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch page' },
      { status: 500 }
    )
  }
}