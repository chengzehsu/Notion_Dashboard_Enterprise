import { Client } from '@notionhq/client'
import { PerformanceMonitor } from './performance'

export interface NotionPropertyValue {
  id: string
  type: string
  [key: string]: any
}

export interface NotionPage {
  id: string
  properties: { [key: string]: NotionPropertyValue }
  created_time: string
  last_edited_time: string
  url: string
}

export interface ProcessedNotionData {
  id: string
  properties: { [key: string]: any }
  created_time: string
  last_edited_time: string
}

class RateLimiter {
  private requests: number[] = []
  
  constructor(
    private maxRequests: number = 3,
    private timeWindow: number = 1000
  ) {}
  
  async checkLimit(): Promise<void> {
    const now = Date.now()
    this.requests = this.requests.filter(time => now - time < this.timeWindow)
    
    if (this.requests.length >= this.maxRequests) {
      const waitTime = this.timeWindow - (now - this.requests[0])
      await new Promise(resolve => setTimeout(resolve, waitTime))
    }
    
    this.requests.push(now)
  }
}

export class NotionService {
  private static instance: NotionService
  private client: Client
  private cache = new Map<string, { data: any; timestamp: number }>()
  private rateLimiter = new RateLimiter(
    parseInt(process.env.API_RATE_LIMIT || '3'),
    parseInt(process.env.API_RATE_WINDOW || '1000')
  )
  private performanceMonitor = PerformanceMonitor.getInstance()

  constructor() {
    this.client = new Client({
      auth: process.env.NOTION_TOKEN,
    })
  }

  static getInstance(): NotionService {
    if (!NotionService.instance) {
      NotionService.instance = new NotionService()
    }
    return NotionService.instance
  }

  private getCacheKey(databaseId: string, query?: any): string {
    return `${databaseId}-${JSON.stringify(query || {})}`
  }

  private isValidCache(cacheItem: { data: any; timestamp: number }): boolean {
    const cacheAge = Date.now() - cacheItem.timestamp
    return cacheAge < 300000 // 5 分鐘快取
  }

  async queryDatabase(
    databaseId: string,
    query?: {
      filter?: any
      sorts?: any[]
      page_size?: number
      start_cursor?: string
    }
  ): Promise<ProcessedNotionData[]> {
    return this.performanceMonitor.measureAsync('notion_query', async () => {
      await this.rateLimiter.checkLimit()
      
      const cacheKey = this.getCacheKey(databaseId, query)
      const cached = this.cache.get(cacheKey)
      
      if (cached && this.isValidCache(cached)) {
        this.performanceMonitor.recordMetric('cache_hit', 1)
        return cached.data
      }

      this.performanceMonitor.recordMetric('cache_miss', 1)

      try {
        const response = await this.client.databases.query({
          database_id: databaseId,
          filter: query?.filter,
          sorts: query?.sorts,
          page_size: query?.page_size || 100,
          start_cursor: query?.start_cursor,
        })

        const processedData = response.results.map((page: any) => ({
          id: page.id,
          properties: this.processNotionProperties(page.properties),
          created_time: page.created_time,
          last_edited_time: page.last_edited_time,
        }))

        this.cache.set(cacheKey, {
          data: processedData,
          timestamp: Date.now(),
        })

        return processedData
      } catch (error) {
        console.error('Notion API Error:', error)
        throw new Error(`Failed to query Notion database: ${error}`)
      }
    })
  }

  private processNotionProperties(properties: any): { [key: string]: any } {
    const processed: { [key: string]: any } = {}
    
    Object.entries(properties).forEach(([key, property]: [string, any]) => {
      processed[key] = this.parseNotionProperty(property)
    })
    
    return processed
  }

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

  async getPage(pageId: string): Promise<any> {
    return this.performanceMonitor.measureAsync('notion_get_page', async () => {
      await this.rateLimiter.checkLimit()
      
      const cacheKey = `page-${pageId}`
      const cached = this.cache.get(cacheKey)
      
      if (cached && this.isValidCache(cached)) {
        this.performanceMonitor.recordMetric('cache_hit', 1)
        return cached.data
      }

      this.performanceMonitor.recordMetric('cache_miss', 1)

      try {
        const response = await this.client.pages.retrieve({ page_id: pageId }) as any
        
        const processedData = {
          id: response.id,
          properties: this.processNotionProperties(response.properties || {}),
          created_time: response.created_time,
          last_edited_time: response.last_edited_time,
          url: response.url,
          title: this.extractPageTitle(response.properties || {})
        }

        this.cache.set(cacheKey, {
          data: processedData,
          timestamp: Date.now(),
        })

        return processedData
      } catch (error) {
        console.error('Notion API Error:', error)
        throw new Error(`Failed to retrieve Notion page: ${error}`)
      }
    })
  }

  async getPageBlocks(pageId: string): Promise<any[]> {
    return this.performanceMonitor.measureAsync('notion_get_blocks', async () => {
      await this.rateLimiter.checkLimit()
      
      const cacheKey = `blocks-${pageId}`
      const cached = this.cache.get(cacheKey)
      
      if (cached && this.isValidCache(cached)) {
        this.performanceMonitor.recordMetric('cache_hit', 1)
        return cached.data
      }

      this.performanceMonitor.recordMetric('cache_miss', 1)

      try {
        const response = await this.client.blocks.children.list({
          block_id: pageId,
          page_size: 100
        })

        this.cache.set(cacheKey, {
          data: response.results,
          timestamp: Date.now(),
        })

        return response.results
      } catch (error) {
        console.error('Notion API Error:', error)
        throw new Error(`Failed to retrieve Notion page blocks: ${error}`)
      }
    })
  }

  private extractPageTitle(properties: any): string {
    for (const [, property] of Object.entries(properties) as [string, any][]) {
      if (property.type === 'title') {
        return property.title.map((t: any) => t.text.content).join('')
      }
    }
    return 'Untitled'
  }

  async listAllDatabases(): Promise<any[]> {
    return this.performanceMonitor.measureAsync('notion_search_databases', async () => {
      await this.rateLimiter.checkLimit()
      
      const cacheKey = 'all-databases'
      const cached = this.cache.get(cacheKey)
      
      if (cached && this.isValidCache(cached)) {
        this.performanceMonitor.recordMetric('cache_hit', 1)
        return cached.data
      }

      this.performanceMonitor.recordMetric('cache_miss', 1)

      try {
        const response = await this.client.search({
          filter: {
            value: 'database',
            property: 'object'
          },
          page_size: 100
        })

        const databases = response.results

        this.cache.set(cacheKey, {
          data: databases,
          timestamp: Date.now(),
        })

        return databases
      } catch (error) {
        console.error('Notion API Error:', error)
        throw new Error(`Failed to list databases: ${error}`)
      }
    })
  }

  async getDatabaseSchema(databaseId: string): Promise<any> {
    return this.performanceMonitor.measureAsync('notion_get_database', async () => {
      await this.rateLimiter.checkLimit()
      
      const cacheKey = `database-schema-${databaseId}`
      const cached = this.cache.get(cacheKey)
      
      if (cached && this.isValidCache(cached)) {
        this.performanceMonitor.recordMetric('cache_hit', 1)
        return cached.data
      }

      this.performanceMonitor.recordMetric('cache_miss', 1)

      try {
        const response = await this.client.databases.retrieve({
          database_id: databaseId
        })

        this.cache.set(cacheKey, {
          data: response,
          timestamp: Date.now(),
        })

        return response
      } catch (error) {
        console.error('Notion API Error:', error)
        throw new Error(`Failed to get database schema: ${error}`)
      }
    })
  }

  identifyDatabaseType(database: any): { type: string | null, confidence: number, matches: string[] } {
    const properties = database.properties || {}
    const propertyNames = Object.keys(properties).map(name => name.toLowerCase())
    const propertyTypes = Object.entries(properties).reduce((acc: any, [name, prop]: [string, any]) => {
      acc[name.toLowerCase()] = prop.type
      return acc
    }, {})

    // 定義各資料庫類型的匹配模式
    const patterns = {
      sales: {
        required: [
          { name: '階段', type: 'select' },
          { name: '狀態', type: 'select' },
          { name: '預期金額', type: 'number' }
        ],
        aliases: {
          '階段': ['stage', 'phase', '阶段'],
          '狀態': ['status', '状态'],
          '預期金額': ['amount', 'value', 'expected_amount', '预期金额', '金额']
        }
      },
      tasks: {
        required: [
          { name: '負責人', type: 'people' },
          { name: '狀態', type: 'select' },
          { name: '完成日期', type: 'date' }
        ],
        aliases: {
          '負責人': ['assignee', 'owner', '负责人', 'responsible'],
          '狀態': ['status', '状态'],
          '完成日期': ['due_date', 'completion_date', '完成时间', '截止日期']
        }
      },
      deals: {
        required: [
          { name: '階段', type: 'select' },
          { name: '交易金額', type: 'number' },
          { name: '成交日期', type: 'date' }
        ],
        aliases: {
          '階段': ['stage', 'phase', '阶段'],
          '交易金額': ['deal_amount', 'transaction_amount', '交易金额', '成交金额'],
          '成交日期': ['close_date', 'deal_date', '成交时间']
        }
      }
    }

    let bestMatch = { type: null as string | null, confidence: 0, matches: [] as string[] }

    for (const [dbType, pattern] of Object.entries(patterns)) {
      let matches = 0
      let matchedFields: string[] = []

      for (const requirement of pattern.required) {
        let fieldFound = false
        
        // 檢查確切名稱匹配
        if (propertyNames.includes(requirement.name.toLowerCase()) && 
            propertyTypes[requirement.name.toLowerCase()] === requirement.type) {
          matches++
          matchedFields.push(requirement.name)
          fieldFound = true
        } else {
          // 檢查別名匹配
          const aliases = (pattern.aliases as any)[requirement.name] || []
          for (const alias of aliases) {
            if (propertyNames.includes(alias.toLowerCase()) && 
                propertyTypes[alias.toLowerCase()] === requirement.type) {
              matches++
              matchedFields.push(alias)
              fieldFound = true
              break
            }
          }
        }
      }

      const confidence = matches / pattern.required.length
      
      if (confidence > bestMatch.confidence) {
        bestMatch = {
          type: dbType,
          confidence,
          matches: matchedFields
        }
      }
    }

    return bestMatch
  }

  async discoverAndMatchDatabases(): Promise<{
    sales?: { id: string, title: string, confidence: number },
    tasks?: { id: string, title: string, confidence: number },
    deals?: { id: string, title: string, confidence: number },
    unmatched: Array<{ id: string, title: string, properties: string[] }>
  }> {
    try {
      const databases = await this.listAllDatabases()
      const results: any = { unmatched: [] }

      console.log(`🔍 Discovering databases: found ${databases.length} total databases`)

      for (const db of databases) {
        try {
          const schema = await this.getDatabaseSchema(db.id)
          const match = this.identifyDatabaseType(schema)
          
          const dbInfo = {
            id: db.id,
            title: (db as any).title?.[0]?.text?.content || 'Untitled Database',
            confidence: match.confidence
          }

          // 降低匹配閾值，允許更多可能的匹配
          if (match.confidence >= 0.5 && match.type) {
            // 只覆蓋現有結果如果信心度更高
            if (!results[match.type] || results[match.type].confidence < match.confidence) {
              results[match.type] = dbInfo
              console.log(`✅ Matched ${match.type} database: ${dbInfo.title} (${match.confidence.toFixed(1)}% confidence)`)
            }
          } else {
            results.unmatched.push({
              ...dbInfo,
              properties: Object.keys(schema.properties || {})
            })
            console.log(`❓ Unmatched database: ${dbInfo.title} (${match.confidence.toFixed(1)}% confidence)`)
          }
        } catch (dbError) {
          console.warn(`⚠️ Failed to process database ${db.id}:`, dbError)
        }
      }

      // 提供發現結果摘要
      const foundTypes = Object.keys(results).filter(key => key !== 'unmatched')
      console.log(`📊 Discovery complete: found ${foundTypes.join(', ')} | ${results.unmatched.length} unmatched`)

      return results
    } catch (error) {
      console.error('❌ Database discovery failed:', error)
      return { unmatched: [] }
    }
  }

  clearCache(): void {
    this.cache.clear()
  }

  getCacheStats(): { totalEntries: number; hitRate: number } {
    const totalEntries = this.cache.size
    const metrics = this.performanceMonitor.getAllMetrics()
    const hitCount = metrics.cache_hit?.count || 0
    const missCount = metrics.cache_miss?.count || 0
    const calculatedHitRate = hitCount + missCount > 0 ? (hitCount / (hitCount + missCount)) * 100 : 0
    
    return {
      totalEntries,
      hitRate: Math.round(calculatedHitRate * 100) / 100
    }
  }
}

export const notionService = new NotionService()