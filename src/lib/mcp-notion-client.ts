/**
 * MCP Notion Client - 透過 MCP 協議連接 Notion
 * 這個模組提供了一個更高效的 Notion 資料獲取方式
 */

import { ProcessedNotionData } from './notion-client'

// MCP 資源類型定義
interface MCPResource {
  uri: string
  name: string
  description?: string
  mimeType?: string
}

// MCP 工具呼叫介面
interface MCPToolCall {
  name: string
  arguments: Record<string, any>
}

// MCP 工具回應
interface MCPToolResult {
  content: Array<{
    type: 'text' | 'image' | 'resource'
    text?: string
    data?: string
    resource?: MCPResource
  }>
  isError?: boolean
}

/**
 * MCP Notion 服務類別
 * 提供透過 MCP 協議存取 Notion 的功能
 */
export class MCPNotionService {
  private baseUrl: string
  private cache = new Map<string, { data: any; timestamp: number }>()

  constructor() {
    // 使用 Next.js API 路由作為 MCP 服務器
    this.baseUrl = process.env.MCP_SERVER_URL || 'http://localhost:3000/api/mcp-notion'
  }

  /**
   * 透過 MCP 查詢 Notion 資料庫
   */
  async queryDatabase(
    databaseId: string,
    options: {
      filter?: any
      sorts?: any[]
      pageSize?: number
      startCursor?: string
    } = {}
  ): Promise<ProcessedNotionData[]> {
    const cacheKey = `${databaseId}-${JSON.stringify(options)}`
    const cached = this.cache.get(cacheKey)
    
    // 檢查快取 (5分鐘有效)
    if (cached && Date.now() - cached.timestamp < 300000) {
      return cached.data
    }

    try {
      // 直接使用 Notion API
      const response = await fetch('https://api.notion.com/v1/databases/' + databaseId + '/query', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.NOTION_TOKEN}`,
          'Notion-Version': '2022-06-28',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filter: options.filter,
          sorts: options.sorts,
          page_size: options.pageSize || 100,
          start_cursor: options.startCursor
        })
      })

      if (!response.ok) {
        throw new Error(`Notion API Error: ${response.status} ${response.statusText}`)
      }

      const rawData = await response.json()
      const processedData = rawData.results.map((page: any) => ({
        id: page.id,
        properties: this.processNotionProperties(page.properties),
        created_time: page.created_time,
        last_edited_time: page.last_edited_time,
      }))

      // 存入快取
      this.cache.set(cacheKey, {
        data: processedData,
        timestamp: Date.now(),
      })

      return processedData
    } catch (error) {
      console.error('MCP Notion query error:', error)
      throw error
    }
  }

  /**
   * 取得 Notion 資料庫資訊
   */
  async getDatabaseInfo(databaseId: string): Promise<any> {
    try {
      const response = await fetch(`https://api.notion.com/v1/databases/${databaseId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${process.env.NOTION_TOKEN}`,
          'Notion-Version': '2022-06-28',
        }
      })

      if (!response.ok) {
        throw new Error(`Notion API Error: ${response.status} ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error('MCP Notion getDatabaseInfo error:', error)
      throw error
    }
  }

  /**
   * 搜尋 Notion 頁面
   */
  async searchPages(query: string, filter?: any): Promise<ProcessedNotionData[]> {
    try {
      const response = await fetch('https://api.notion.com/v1/search', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.NOTION_TOKEN}`,
          'Notion-Version': '2022-06-28',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query,
          filter,
          page_size: 100
        })
      })

      if (!response.ok) {
        throw new Error(`Notion API Error: ${response.status} ${response.statusText}`)
      }

      const rawData = await response.json()
      return rawData.results.map((page: any) => ({
        id: page.id,
        properties: this.processNotionProperties(page.properties),
        created_time: page.created_time,
        last_edited_time: page.last_edited_time,
      }))
    } catch (error) {
      console.error('MCP Notion searchPages error:', error)
      throw error
    }
  }

  /**
   * 列出可用的 MCP 資源
   */
  async listResources(): Promise<MCPResource[]> {
    // 返回模擬的 MCP 資源列表
    return [
      {
        uri: 'notion://databases',
        name: 'Notion Databases',
        description: 'Access to Notion databases',
        mimeType: 'application/json'
      },
      {
        uri: 'notion://pages',
        name: 'Notion Pages',
        description: 'Access to Notion pages',
        mimeType: 'application/json'
      }
    ]
  }


  /**
   * 處理 Notion 屬性資料
   * 複用原有的資料處理邏輯
   */
  private processNotionProperties(properties: any): { [key: string]: any } {
    const processed: { [key: string]: any } = {}
    
    Object.entries(properties).forEach(([key, property]: [string, any]) => {
      processed[key] = this.parseNotionProperty(property)
    })
    
    return processed
  }

  /**
   * 解析 Notion 屬性值
   */
  private parseNotionProperty(property: any): any {
    switch (property.type) {
      case 'title':
        return property.title.map((t: any) => t.text.content).join('')
      
      case 'rich_text':
        return property.rich_text.map((t: any) => t.text.content).join('')
      
      case 'number':
        return property.number
      
      case 'select':
        return property.select?.name || null
      
      case 'multi_select':
        return property.multi_select.map((s: any) => s.name)
      
      case 'date':
        return property.date ? {
          start: property.date.start,
          end: property.date.end
        } : null
      
      case 'checkbox':
        return property.checkbox
      
      case 'people':
        return property.people.map((p: any) => ({
          id: p.id,
          name: p.name,
          avatar_url: p.avatar_url,
        }))
      
      case 'files':
        return property.files.map((f: any) => ({
          name: f.name,
          url: f.file?.url || f.external?.url,
        }))
      
      case 'url':
        return property.url
      
      case 'email':
        return property.email
      
      case 'phone_number':
        return property.phone_number
      
      case 'formula':
        return this.parseNotionProperty({ type: property.formula.type, ...property.formula })
      
      case 'relation':
        return property.relation.map((r: any) => r.id)
      
      case 'rollup':
        return property.rollup.array?.map((item: any) => 
          this.parseNotionProperty({ type: item.type, ...item })
        ) || property.rollup.number || property.rollup.date
      
      case 'created_time':
        return property.created_time
      
      case 'created_by':
        return {
          id: property.created_by.id,
          name: property.created_by.name,
        }
      
      case 'last_edited_time':
        return property.last_edited_time
      
      case 'last_edited_by':
        return {
          id: property.last_edited_by.id,
          name: property.last_edited_by.name,
        }
      
      default:
        return property
    }
  }

  /**
   * 清除快取
   */
  clearCache(): void {
    this.cache.clear()
  }

  /**
   * 健康檢查
   */
  async healthCheck(): Promise<boolean> {
    try {
      // 檢查 Notion API 連接
      const response = await fetch('https://api.notion.com/v1/users/me', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${process.env.NOTION_TOKEN}`,
          'Notion-Version': '2022-06-28',
        }
      })
      return response.ok
    } catch {
      return false
    }
  }
}

// 匯出 MCP Notion 服務單例
export const mcpNotionService = new MCPNotionService()