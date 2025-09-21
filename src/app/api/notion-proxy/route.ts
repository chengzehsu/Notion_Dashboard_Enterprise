import { NextRequest, NextResponse } from 'next/server'
import { notionService } from '@/lib/notion-client'
import { businessNotionServiceFixed } from '@/lib/business-notion-service-fixed'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: corsHeaders,
  })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { database_id, query = {} } = body

    if (!database_id) {
      return NextResponse.json(
        { error: 'Database ID is required' },
        { status: 400, headers: corsHeaders }
      )
    }

    if (!process.env.NOTION_TOKEN) {
      return NextResponse.json(
        { error: 'Notion token is not configured' },
        { status: 500, headers: corsHeaders }
      )
    }

    // 使用企業級業務服務
    const results = await businessNotionServiceFixed.queryDatabase(database_id, query)

    return NextResponse.json(
      {
        results,
        total: results.length,
        timestamp: new Date().toISOString(),
      },
      {
        status: 200,
        headers: corsHeaders,
      }
    )
  } catch (error) {
    console.error('Notion API Proxy Error:', error)
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
    
    return NextResponse.json(
      {
        error: 'Failed to fetch data from Notion',
        details: errorMessage,
        timestamp: new Date().toISOString(),
      },
      {
        status: 500,
        headers: corsHeaders,
      }
    )
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const database_id = searchParams.get('database_id')
  const filter = searchParams.get('filter')
  const sorts = searchParams.get('sorts')
  const page_size = searchParams.get('page_size')

  if (!database_id) {
    return NextResponse.json(
      { error: 'Database ID is required' },
      { status: 400, headers: corsHeaders }
    )
  }

  try {
    const query = {
      filter: filter ? JSON.parse(filter) : undefined,
      sorts: sorts ? JSON.parse(sorts) : undefined,
      page_size: page_size ? parseInt(page_size) : undefined,
    }

    // 使用企業級業務服務
    const results = await businessNotionServiceFixed.queryDatabase(database_id, query)

    return NextResponse.json(
      {
        results,
        total: results.length,
        timestamp: new Date().toISOString(),
      },
      {
        status: 200,
        headers: corsHeaders,
      }
    )
  } catch (error) {
    console.error('Notion API Proxy Error:', error)
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
    
    return NextResponse.json(
      {
        error: 'Failed to fetch data from Notion',
        details: errorMessage,
        timestamp: new Date().toISOString(),
      },
      {
        status: 500,
        headers: corsHeaders,
      }
    )
  }
}