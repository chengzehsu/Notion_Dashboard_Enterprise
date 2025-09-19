import { NextRequest, NextResponse } from 'next/server'
import { notionService } from '@/lib/notion-client'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const action = searchParams.get('action') || 'discover'

    switch (action) {
      case 'discover':
        // 完整的資料庫發現和匹配
        const discovery = await notionService.discoverAndMatchDatabases()
        return NextResponse.json({
          success: true,
          data: discovery,
          message: '資料庫自動發現完成'
        })

      case 'list':
        // 僅列出所有可用的資料庫
        const databases = await notionService.listAllDatabases()
        const simplifiedList = databases.map((db: any) => ({
          id: db.id,
          title: db.title?.[0]?.text?.content || 'Untitled Database',
          created_time: db.created_time,
          last_edited_time: db.last_edited_time
        }))
        return NextResponse.json({
          success: true,
          data: simplifiedList,
          message: `找到 ${simplifiedList.length} 個資料庫`
        })

      case 'analyze':
        // 分析特定資料庫
        const databaseId = searchParams.get('databaseId')
        if (!databaseId) {
          return NextResponse.json(
            { error: '需要提供 databaseId 參數' },
            { status: 400 }
          )
        }

        const schema = await notionService.getDatabaseSchema(databaseId)
        const analysis = notionService.identifyDatabaseType(schema)
        
        return NextResponse.json({
          success: true,
          data: {
            id: databaseId,
            title: schema.title?.[0]?.text?.content || 'Untitled Database',
            properties: Object.keys(schema.properties || {}),
            analysis: analysis
          },
          message: '資料庫分析完成'
        })

      default:
        return NextResponse.json(
          { error: '不支援的操作類型' },
          { status: 400 }
        )
    }
  } catch (error: any) {
    console.error('Discovery API Error:', error)
    
    // 處理常見的錯誤類型
    if (error.message.includes('Unauthorized')) {
      return NextResponse.json(
        { 
          error: 'Notion API 權限不足，請檢查 token 是否正確設定',
          details: error.message 
        },
        { status: 401 }
      )
    }
    
    if (error.message.includes('not found')) {
      return NextResponse.json(
        { 
          error: '找不到指定的資料庫，請檢查 ID 是否正確',
          details: error.message 
        },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { 
        error: '資料庫發現過程中發生錯誤',
        details: error.message 
      },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, databaseIds } = body

    if (action === 'update-env') {
      // 這個功能將在下一個任務中實作
      // 目前只返回建議的環境變數設定
      if (!databaseIds) {
        return NextResponse.json(
          { error: '需要提供 databaseIds' },
          { status: 400 }
        )
      }

      const envSuggestions = {
        'NEXT_PUBLIC_NOTION_SALES_DB_ID': databaseIds.sales || '',
        'NEXT_PUBLIC_NOTION_TASKS_DB_ID': databaseIds.tasks || '',
        'NEXT_PUBLIC_NOTION_DEALS_DB_ID': databaseIds.deals || ''
      }

      return NextResponse.json({
        success: true,
        data: envSuggestions,
        message: '環境變數建議已生成'
      })
    }

    return NextResponse.json(
      { error: '不支援的 POST 操作' },
      { status: 400 }
    )
  } catch (error: any) {
    console.error('Discovery POST API Error:', error)
    return NextResponse.json(
      { 
        error: '處理請求時發生錯誤',
        details: error.message 
      },
      { status: 500 }
    )
  }
}