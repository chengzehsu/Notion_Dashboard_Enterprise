import { NextRequest, NextResponse } from 'next/server'
import { mcpNotionService } from '@/lib/mcp-notion-client'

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
    const { action, database_id, query = {}, search_query, page_id } = body

    if (!process.env.NOTION_TOKEN) {
      return NextResponse.json(
        { error: 'Notion token is not configured' },
        { status: 500, headers: corsHeaders }
      )
    }

    let results

    switch (action) {
      case 'query_database':
        if (!database_id) {
          return NextResponse.json(
            { error: 'Database ID is required' },
            { status: 400, headers: corsHeaders }
          )
        }
        results = await mcpNotionService.queryDatabase(database_id, query)
        break

      case 'get_database_info':
        if (!database_id) {
          return NextResponse.json(
            { error: 'Database ID is required' },
            { status: 400, headers: corsHeaders }
          )
        }
        results = await mcpNotionService.getDatabaseInfo(database_id)
        break

      case 'search_pages':
        if (!search_query) {
          return NextResponse.json(
            { error: 'Search query is required' },
            { status: 400, headers: corsHeaders }
          )
        }
        results = await mcpNotionService.searchPages(search_query, query.filter)
        break

      case 'list_resources':
        results = await mcpNotionService.listResources()
        break

      case 'health_check':
        const isHealthy = await mcpNotionService.healthCheck()
        results = { status: isHealthy ? 'healthy' : 'unhealthy' }
        break

      default:
        return NextResponse.json(
          { error: 'Invalid action specified' },
          { status: 400, headers: corsHeaders }
        )
    }

    return NextResponse.json(
      {
        results,
        total: Array.isArray(results) ? results.length : 1,
        timestamp: new Date().toISOString(),
        source: 'mcp-notion'
      },
      {
        status: 200,
        headers: corsHeaders,
      }
    )
  } catch (error) {
    console.error('MCP Notion API Error:', error)
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
    
    return NextResponse.json(
      {
        error: 'Failed to fetch data via MCP',
        details: errorMessage,
        timestamp: new Date().toISOString(),
        source: 'mcp-notion'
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
  const action = searchParams.get('action')
  const database_id = searchParams.get('database_id')
  const search_query = searchParams.get('search_query')

  try {
    let results

    switch (action) {
      case 'health_check':
        const isHealthy = await mcpNotionService.healthCheck()
        results = { status: isHealthy ? 'healthy' : 'unhealthy' }
        break

      case 'list_resources':
        results = await mcpNotionService.listResources()
        break

      case 'get_database_info':
        if (!database_id) {
          return NextResponse.json(
            { error: 'Database ID is required' },
            { status: 400, headers: corsHeaders }
          )
        }
        results = await mcpNotionService.getDatabaseInfo(database_id)
        break

      default:
        return NextResponse.json(
          { error: 'Invalid or missing action parameter' },
          { status: 400, headers: corsHeaders }
        )
    }

    return NextResponse.json(
      {
        results,
        timestamp: new Date().toISOString(),
        source: 'mcp-notion'
      },
      {
        status: 200,
        headers: corsHeaders,
      }
    )
  } catch (error) {
    console.error('MCP Notion API Error:', error)
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
    
    return NextResponse.json(
      {
        error: 'Failed to fetch data via MCP',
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