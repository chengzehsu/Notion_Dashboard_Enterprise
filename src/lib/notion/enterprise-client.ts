/**
 * Enterprise Notion Client - 企業級資料庫整合
 * 支援 5 個核心業務資料庫的高效能資料存取
 */

import { Client } from '@notionhq/client'
import { 
  QueryDatabaseResponse, 
  GetPageResponse,
  PageObjectResponse 
} from '@notionhq/client/build/src/api-endpoints'

// 企業級資料庫配置
export interface NotionDatabaseConfig {
  projects: string      // 專案總表
  accounts: string      // 客戶總表  
  activities: string    // 業務推進
  contacts: string      // 利害關係人
  payments: string      // 款項進度
}

// 標準化資料模型
export interface NotionProject {
  id: string
  name: string
  client: string
  revenueScale: string
  successRate: number
  actualRevenue: number
  expectedAmount: number
  source: string
  assignedSales: string[]
  businessStage: string[]
  projectStatus: string
  createdTime: string
  lastEditedTime: string
}

export interface NotionAccount {
  id: string
  name: string
  industry: string
  annualRevenue: number
  employeeCount: number
  decisionInfluence: string
  assignedSales: string[]
  relatedProjects: string[]
  createdTime: string
  lastEditedTime: string
}

export interface NotionActivity {
  id: string
  stage: string
  name: string
  relatedProject: string[]
  relatedAccount: string[]
  startDate: string
  actualEndDate: string | null
  timeSpent: number
  assignedSales: string[]
  createdTime: string
  lastEditedTime: string
}

export interface NotionContact {
  id: string
  name: string
  relatedAccount: string[]
  title: string
  decisionInfluence: string
  createdTime: string
  lastEditedTime: string
}

export interface NotionPayment {
  id: string
  relatedProject: string[]
  paymentStage: string
  expectedAmount: number
  actualAmount: number
  expectedDate: string
  actualDate: string | null
  createdTime: string
  lastEditedTime: string
}

// 快取配置
interface CacheEntry<T> {
  data: T
  timestamp: number
  ttl: number
}

class DataCache {
  private cache = new Map<string, CacheEntry<any>>()
  private readonly defaultTTL = 5 * 60 * 1000 // 5 minutes

  set<T>(key: string, data: T, ttl = this.defaultTTL): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    })
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key)
    if (!entry) return null

    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      return null
    }

    return entry.data
  }

  clear(): void {
    this.cache.clear()
  }

  getStats() {
    const now = Date.now()
    const total = this.cache.size
    const valid = Array.from(this.cache.values())
      .filter(entry => now - entry.timestamp < entry.ttl).length
    
    return {
      total,
      valid,
      hitRate: total > 0 ? valid / total : 0
    }
  }
}

// 速率限制器
class RateLimiter {
  private requests: number[] = []
  private readonly maxRequests = 3
  private readonly timeWindow = 1000 // 1 second

  async checkLimit(): Promise<void> {
    const now = Date.now()
    
    // 清理過期的請求記錄
    this.requests = this.requests.filter(time => now - time < this.timeWindow)
    
    if (this.requests.length >= this.maxRequests) {
      const oldestRequest = Math.min(...this.requests)
      const waitTime = this.timeWindow - (now - oldestRequest)
      await new Promise(resolve => setTimeout(resolve, waitTime))
      return this.checkLimit()
    }
    
    this.requests.push(now)
  }
}

export class EnterpriseNotionClient {
  private client: Client
  private cache = new DataCache()
  private rateLimiter = new RateLimiter()
  private databases: NotionDatabaseConfig

  constructor(token: string, databases: NotionDatabaseConfig) {
    this.client = new Client({ auth: token })
    this.databases = databases
  }

  // 工具方法：從 Notion 頁面提取屬性值
  private extractProperty(page: PageObjectResponse, propertyName: string): any {
    const properties = page.properties
    const property = properties[propertyName]
    
    if (!property) return null

    switch (property.type) {
      case 'title':
        return property.title?.[0]?.plain_text || ''
      case 'rich_text':
        return property.rich_text?.[0]?.plain_text || ''
      case 'number':
        return property.number || 0
      case 'select':
        return property.select?.name || ''
      case 'multi_select':
        return property.multi_select?.map(item => item.name) || []
      case 'people':
        return property.people?.map(person => 
          'name' in person ? person.name : (person.id || 'Unknown User')
        ) || []
      case 'relation':
        return property.relation?.map(rel => rel.id) || []
      case 'date':
        return property.date?.start || null
      case 'checkbox':
        return property.checkbox || false
      case 'url':
        return property.url || ''
      case 'email':
        return property.email || ''
      case 'phone_number':
        return property.phone_number || ''
      default:
        return null
    }
  }

  // 標準化查詢方法
  private async queryDatabase(databaseId: string, filter?: any): Promise<PageObjectResponse[]> {
    await this.rateLimiter.checkLimit()
    
    const cacheKey = `db_${databaseId}_${JSON.stringify(filter || {})}`
    const cached = this.cache.get<PageObjectResponse[]>(cacheKey)
    if (cached) return cached

    try {
      const response = await this.client.databases.query({
        database_id: databaseId,
        filter,
        page_size: 100,
      })

      const pages = response.results.filter(
        (page): page is PageObjectResponse => 'properties' in page
      )

      this.cache.set(cacheKey, pages)
      return pages
    } catch (error) {
      console.error(`Error querying database ${databaseId}:`, error)
      throw new Error(`Failed to query database: ${error}`)
    }
  }

  // 專案資料獲取
  async getProjects(filter?: any): Promise<NotionProject[]> {
    const pages = await this.queryDatabase(this.databases.projects, filter)
    
    return pages.map(page => ({
      id: page.id,
      name: this.extractProperty(page, '專案名稱'),
      client: this.extractProperty(page, '客戶名稱'),
      revenueScale: this.extractProperty(page, '營收規模'),
      successRate: this.extractProperty(page, '成案率（作廢）'),
      actualRevenue: this.extractProperty(page, '實際收入(未稅)'),
      expectedAmount: this.extractProperty(page, '預期金額'),
      source: this.extractProperty(page, '來源'),
      assignedSales: this.extractProperty(page, '責任業務'),
      businessStage: this.extractProperty(page, '業務推進階段'),
      projectStatus: this.extractProperty(page, '專案狀態'),
      createdTime: page.created_time,
      lastEditedTime: page.last_edited_time,
    }))
  }

  // 客戶資料獲取
  async getAccounts(filter?: any): Promise<NotionAccount[]> {
    const pages = await this.queryDatabase(this.databases.accounts, filter)
    
    return pages.map(page => ({
      id: page.id,
      name: this.extractProperty(page, '名稱'),
      industry: this.extractProperty(page, '產業'),
      annualRevenue: this.extractProperty(page, '年營收'),
      employeeCount: this.extractProperty(page, '員工人數'),
      decisionInfluence: this.extractProperty(page, '決策影響力'),
      assignedSales: this.extractProperty(page, '負責業務'),
      relatedProjects: this.extractProperty(page, '專案'),
      createdTime: page.created_time,
      lastEditedTime: page.last_edited_time,
    }))
  }

  // 業務活動獲取
  async getActivities(filter?: any): Promise<NotionActivity[]> {
    const pages = await this.queryDatabase(this.databases.activities, filter)
    
    return pages.map(page => ({
      id: page.id,
      stage: this.extractProperty(page, '業務階段'),
      name: this.extractProperty(page, '名稱'),
      relatedProject: this.extractProperty(page, '專案名稱'),
      relatedAccount: this.extractProperty(page, '客戶名稱'),
      startDate: this.extractProperty(page, '開始日期'),
      actualEndDate: this.extractProperty(page, '實際結束日期'),
      timeSpent: this.extractProperty(page, '花費時數'),
      assignedSales: this.extractProperty(page, '業務名稱'),
      createdTime: page.created_time,
      lastEditedTime: page.last_edited_time,
    }))
  }

  // 聯絡人獲取
  async getContacts(filter?: any): Promise<NotionContact[]> {
    const pages = await this.queryDatabase(this.databases.contacts, filter)
    
    return pages.map(page => ({
      id: page.id,
      name: this.extractProperty(page, '姓名'),
      relatedAccount: this.extractProperty(page, '所屬客戶'),
      title: this.extractProperty(page, '職稱'),
      decisionInfluence: this.extractProperty(page, '決策影響力'),
      createdTime: page.created_time,
      lastEditedTime: page.last_edited_time,
    }))
  }

  // 款項進度獲取
  async getPayments(filter?: any): Promise<NotionPayment[]> {
    const pages = await this.queryDatabase(this.databases.payments, filter)
    
    return pages.map(page => ({
      id: page.id,
      relatedProject: this.extractProperty(page, '關聯專案'),
      paymentStage: this.extractProperty(page, '款項階段'),
      expectedAmount: this.extractProperty(page, '應收金額'),
      actualAmount: this.extractProperty(page, '實收金額'),
      expectedDate: this.extractProperty(page, '預期收款日'),
      actualDate: this.extractProperty(page, '實際收款日'),
      createdTime: page.created_time,
      lastEditedTime: page.last_edited_time,
    }))
  }

  // 批次獲取所有資料
  async getAllBusinessData(): Promise<{
    projects: NotionProject[]
    accounts: NotionAccount[]
    activities: NotionActivity[]
    contacts: NotionContact[]
    payments: NotionPayment[]
  }> {
    try {
      const [projects, accounts, activities, contacts, payments] = await Promise.all([
        this.getProjects(),
        this.getAccounts(),
        this.getActivities(),
        this.getContacts(),
        this.getPayments(),
      ])

      return {
        projects,
        accounts,
        activities,
        contacts,
        payments,
      }
    } catch (error) {
      console.error('Error fetching all business data:', error)
      throw error
    }
  }

  // 健康檢查
  async healthCheck(): Promise<{
    status: 'healthy' | 'degraded' | 'unhealthy'
    databases: Record<string, boolean>
    cacheStats: any
    timestamp: string
  }> {
    const databaseStatus: Record<string, boolean> = {}
    let healthyCount = 0

    // 檢查每個資料庫的可用性
    for (const [name, id] of Object.entries(this.databases)) {
      try {
        await this.client.databases.retrieve({ database_id: id })
        databaseStatus[name] = true
        healthyCount++
      } catch (error) {
        databaseStatus[name] = false
      }
    }

    const totalDatabases = Object.keys(this.databases).length
    const healthRatio = healthyCount / totalDatabases

    let status: 'healthy' | 'degraded' | 'unhealthy'
    if (healthRatio === 1) {
      status = 'healthy'
    } else if (healthRatio >= 0.8) {
      status = 'degraded'
    } else {
      status = 'unhealthy'
    }

    return {
      status,
      databases: databaseStatus,
      cacheStats: this.cache.getStats(),
      timestamp: new Date().toISOString(),
    }
  }

  // 清除快取
  clearCache(): void {
    this.cache.clear()
  }

  // 獲取快取統計
  getCacheStats() {
    return this.cache.getStats()
  }
}

// 單例模式的客戶端實例
let enterpriseClient: EnterpriseNotionClient | null = null

export function getEnterpriseNotionClient(): EnterpriseNotionClient {
  if (!enterpriseClient) {
    const token = process.env.NOTION_TOKEN
    if (!token) {
      throw new Error('NOTION_TOKEN environment variable is required')
    }

    const databases: NotionDatabaseConfig = {
      projects: process.env.NEXT_PUBLIC_NOTION_PROJECTS_DB_ID || '',
      accounts: process.env.NEXT_PUBLIC_NOTION_ACCOUNTS_DB_ID || '',
      activities: process.env.NEXT_PUBLIC_NOTION_ACTIVITIES_DB_ID || '',
      contacts: process.env.NEXT_PUBLIC_NOTION_CONTACTS_DB_ID || '',
      payments: process.env.NEXT_PUBLIC_NOTION_PAYMENTS_DB_ID || '',
    }

    // 驗證所有必需的資料庫 ID
    const missingDatabases = Object.entries(databases)
      .filter(([name, id]) => !id)
      .map(([name]) => name)

    if (missingDatabases.length > 0) {
      console.warn(`Missing database IDs: ${missingDatabases.join(', ')}`)
    }

    enterpriseClient = new EnterpriseNotionClient(token, databases)
  }

  return enterpriseClient
}