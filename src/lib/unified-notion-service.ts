/**
 * Tesla Dashboard Unified Notion Service
 * Consolidates all Notion API clients into a single, optimized service
 */

import { Client } from '@notionhq/client';
import { teslaMonitoring } from './monitoring';

// Shared interfaces
export interface NotionPropertyValue {
  id: string;
  type: string;
  [key: string]: any;
}

export interface NotionPage {
  id: string;
  properties: { [key: string]: NotionPropertyValue };
  created_time: string;
  last_edited_time: string;
  url: string;
}

export interface ProcessedNotionData {
  id: string;
  properties: { [key: string]: any };
  created_time: string;
  last_edited_time: string;
}

export interface QueryOptions {
  filter?: any;
  sorts?: any;
  page_size?: number;
  start_cursor?: string;
}

// Centralized Cache Manager
class UnifiedCacheManager {
  private static instance: UnifiedCacheManager;
  private cache = new Map<string, { data: any; timestamp: number; ttl: number }>();
  private readonly defaultTTL = 5 * 60 * 1000; // 5 minutes

  static getInstance(): UnifiedCacheManager {
    if (!UnifiedCacheManager.instance) {
      UnifiedCacheManager.instance = new UnifiedCacheManager();
    }
    return UnifiedCacheManager.instance;
  }

  set(key: string, data: any, ttl: number = this.defaultTTL): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
    
    // Auto-cleanup old entries
    this.cleanup();
  }

  get(key: string): any | null {
    const entry = this.cache.get(key);
    if (!entry) {
      teslaMonitoring.recordCacheHit(false);
      return null;
    }

    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      teslaMonitoring.recordCacheHit(false);
      return null;
    }

    teslaMonitoring.recordCacheHit(true);
    return entry.data;
  }

  clear(): void {
    this.cache.clear();
  }

  private cleanup(): void {
    const now = Date.now();
    const entries = Array.from(this.cache.entries());
    for (const [key, entry] of entries) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key);
      }
    }
  }

  getCacheStats() {
    const now = Date.now();
    const active = Array.from(this.cache.values()).filter(
      entry => now - entry.timestamp <= entry.ttl
    ).length;
    
    return {
      totalEntries: this.cache.size,
      activeEntries: active,
      hitRate: teslaMonitoring.getPerformanceSummary().cacheHitRate,
    };
  }
}

// Unified Rate Limiter
class SmartRateLimiter {
  private requests: number[] = [];
  
  constructor(
    private maxRequests: number = 3,
    private timeWindow: number = 1000
  ) {}
  
  async checkLimit(): Promise<void> {
    const now = Date.now();
    this.requests = this.requests.filter(time => now - time < this.timeWindow);
    
    if (this.requests.length >= this.maxRequests) {
      const waitTime = this.timeWindow - (now - this.requests[0]);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
    
    this.requests.push(now);
  }
}

// Shared Property Processor (consolidated from 6 duplicated implementations)
class PropertyProcessor {
  static parseNotionProperty(property: any): any {
    if (!property || typeof property !== 'object') {
      return null;
    }

    const { type } = property;

    try {
      switch (type) {
        case 'title':
          return property.title?.[0]?.plain_text || '';
        
        case 'rich_text':
          return property.rich_text?.[0]?.plain_text || '';
        
        case 'number':
          return property.number ?? 0;
        
        case 'select':
          return property.select?.name || '';
        
        case 'multi_select':
          return property.multi_select?.map((s: any) => s.name) || [];
        
        case 'date':
          return property.date?.start || null;
        
        case 'people':
          return property.people?.map((p: any) => ({
            id: p.id,
            name: p.name || p.plain_text || 'Unknown',
            email: p.person?.email || null,
          })) || [];
        
        case 'files':
          return property.files?.map((f: any) => ({
            name: f.name,
            url: f.file?.url || f.external?.url,
            type: f.type,
          })) || [];
        
        case 'checkbox':
          return property.checkbox ?? false;
        
        case 'url':
          return property.url || '';
        
        case 'email':
          return property.email || '';
        
        case 'phone_number':
          return property.phone_number || '';
        
        case 'formula':
          return this.parseNotionProperty(property.formula);
        
        case 'relation':
          return property.relation?.map((r: any) => r.id) || [];
        
        case 'rollup':
          return this.parseNotionProperty(property.rollup);
        
        case 'created_time':
        case 'last_edited_time':
          return property[type] || null;
        
        case 'created_by':
        case 'last_edited_by':
          return {
            id: property[type]?.id,
            name: property[type]?.name || 'Unknown',
          };
        
        case 'status':
          return property.status?.name || '';
        
        default:
          console.warn(`Unknown Notion property type: ${type}`);
          return property;
      }
    } catch (error) {
      console.error(`Error parsing Notion property of type ${type}:`, error);
      return null;
    }
  }

  static processNotionProperties(properties: any): { [key: string]: any } {
    const processed: { [key: string]: any } = {};
    
    Object.entries(properties).forEach(([key, property]: [string, any]) => {
      processed[key] = this.parseNotionProperty(property);
    });
    
    return processed;
  }
}

// Database Configuration Manager
class DatabaseConfigManager {
  private static readonly DATABASE_MAPPING = {
    // Enterprise Business Databases (Primary)
    projects: 'NEXT_PUBLIC_NOTION_PROJECTS_DB_ID',
    accounts: 'NEXT_PUBLIC_NOTION_ACCOUNTS_DB_ID', 
    activities: 'NEXT_PUBLIC_NOTION_ACTIVITIES_DB_ID',
    contacts: 'NEXT_PUBLIC_NOTION_CONTACTS_DB_ID',
    payments: 'NEXT_PUBLIC_NOTION_PAYMENTS_DB_ID',
    
    // Legacy Compatibility Databases
    sales: 'NEXT_PUBLIC_NOTION_SALES_DB_ID',
    tasks: 'NEXT_PUBLIC_NOTION_TASKS_DB_ID',
    deals: 'NEXT_PUBLIC_NOTION_DEALS_DB_ID',
  };

  static getDatabaseId(database: keyof typeof this.DATABASE_MAPPING): string {
    const envVar = this.DATABASE_MAPPING[database];
    const id = process.env[envVar];
    
    if (!id) {
      throw new Error(`Database ID not configured for ${database} (${envVar})`);
    }
    
    return id;
  }

  static getAllDatabaseIds(): Record<string, string> {
    const ids: Record<string, string> = {};
    
    Object.entries(this.DATABASE_MAPPING).forEach(([database, envVar]) => {
      const id = process.env[envVar];
      if (id) {
        ids[database] = id;
      }
    });
    
    return ids;
  }

  static validateConfiguration(): { valid: boolean; missing: string[] } {
    const missing: string[] = [];
    
    Object.entries(this.DATABASE_MAPPING).forEach(([database, envVar]) => {
      if (!process.env[envVar]) {
        missing.push(`${database} (${envVar})`);
      }
    });
    
    return {
      valid: missing.length === 0,
      missing,
    };
  }
}

// Main Unified Notion Service
export class UnifiedNotionService {
  private static instance: UnifiedNotionService;
  private client: Client;
  private cache: UnifiedCacheManager;
  private rateLimiter: SmartRateLimiter;
  private isInitialized = false;

  private constructor() {
    const token = process.env.NOTION_TOKEN;
    if (!token) {
      throw new Error('NOTION_TOKEN environment variable is required');
    }

    this.client = new Client({ auth: token });
    this.cache = UnifiedCacheManager.getInstance();
    this.rateLimiter = new SmartRateLimiter(3, 1000); // 3 requests per second
  }

  static getInstance(): UnifiedNotionService {
    if (!UnifiedNotionService.instance) {
      UnifiedNotionService.instance = new UnifiedNotionService();
    }
    return UnifiedNotionService.instance;
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    const config = DatabaseConfigManager.validateConfiguration();
    if (!config.valid) {
      console.warn('Missing database configurations:', config.missing);
    }

    this.isInitialized = true;
  }

  /**
   * Core query method with caching and rate limiting
   */
  async queryDatabase(
    databaseId: string, 
    options: QueryOptions = {}
  ): Promise<ProcessedNotionData[]> {
    await this.initialize();
    await this.rateLimiter.checkLimit();

    const cacheKey = `db_${databaseId}_${JSON.stringify(options)}`;
    const cached = this.cache.get(cacheKey);
    
    if (cached) {
      return cached;
    }

    const startTime = Date.now();
    
    try {
      const response = await this.client.databases.query({
        database_id: databaseId,
        filter: options.filter,
        sorts: options.sorts,
        page_size: options.page_size || 100,
        start_cursor: options.start_cursor,
      });

      const processedData = response.results.map((page: any) => ({
        id: page.id,
        properties: PropertyProcessor.processNotionProperties(page.properties),
        created_time: page.created_time,
        last_edited_time: page.last_edited_time,
      }));

      this.cache.set(cacheKey, processedData);
      
      const duration = Date.now() - startTime;
      teslaMonitoring.recordApiCall(`notion_${databaseId}`, duration, true);

      return processedData;
    } catch (error) {
      const duration = Date.now() - startTime;
      teslaMonitoring.recordApiCall(`notion_${databaseId}`, duration, false);
      
      console.error('Notion API Error:', error);
      throw new Error(`Failed to query Notion database: ${error}`);
    }
  }

  /**
   * Parallel data loading for multiple databases
   */
  async loadBusinessData(): Promise<{
    projects: ProcessedNotionData[];
    accounts: ProcessedNotionData[];
    activities: ProcessedNotionData[];
    contacts: ProcessedNotionData[];
    payments: ProcessedNotionData[];
  }> {
    const startTime = Date.now();
    
    try {
      const [projects, accounts, activities, contacts, payments] = await Promise.all([
        this.queryDatabase(DatabaseConfigManager.getDatabaseId('projects')),
        this.queryDatabase(DatabaseConfigManager.getDatabaseId('accounts')),
        this.queryDatabase(DatabaseConfigManager.getDatabaseId('activities')),
        this.queryDatabase(DatabaseConfigManager.getDatabaseId('contacts')),
        this.queryDatabase(DatabaseConfigManager.getDatabaseId('payments')),
      ]);

      const duration = Date.now() - startTime;
      teslaMonitoring.recordMetric('dashboardLoadTime', duration);

      return { projects, accounts, activities, contacts, payments };
    } catch (error) {
      console.error('Failed to load business data:', error);
      throw error;
    }
  }

  /**
   * Legacy data loading for backward compatibility
   */
  async loadLegacyData(): Promise<{
    sales: ProcessedNotionData[];
    tasks: ProcessedNotionData[];
    deals: ProcessedNotionData[];
  }> {
    try {
      const [sales, tasks, deals] = await Promise.all([
        this.queryDatabase(DatabaseConfigManager.getDatabaseId('sales')),
        this.queryDatabase(DatabaseConfigManager.getDatabaseId('tasks')),
        this.queryDatabase(DatabaseConfigManager.getDatabaseId('deals')),
      ]);

      return { sales, tasks, deals };
    } catch (error) {
      console.error('Failed to load legacy data:', error);
      throw error;
    }
  }

  /**
   * Health check for database connectivity
   */
  async healthCheck(): Promise<{ 
    status: 'healthy' | 'degraded' | 'unhealthy';
    details: Record<string, any>;
  }> {
    const results: Record<string, any> = {};
    const databaseIds = DatabaseConfigManager.getAllDatabaseIds();
    
    const tests = Object.entries(databaseIds).map(async ([name, id]) => {
      try {
        const startTime = Date.now();
        await this.queryDatabase(id, { page_size: 1 });
        const responseTime = Date.now() - startTime;
        
        results[name] = { status: 'healthy', responseTime };
        return true;
      } catch (error) {
        results[name] = { 
          status: 'error', 
          error: error instanceof Error ? error.message : 'Unknown error' 
        };
        return false;
      }
    });
    
    const outcomes = await Promise.allSettled(tests);
    const successCount = outcomes.filter(result => 
      result.status === 'fulfilled' && result.value
    ).length;
    
    const totalTests = outcomes.length;
    const status = successCount === totalTests ? 'healthy' :
                  successCount >= totalTests * 0.5 ? 'degraded' : 'unhealthy';
    
    return {
      status,
      details: {
        ...results,
        summary: {
          successful: successCount,
          total: totalTests,
          cache: this.cache.getCacheStats(),
        },
      },
    };
  }

  /**
   * Cache management
   */
  clearCache(): void {
    this.cache.clear();
  }

  getCacheStats() {
    return this.cache.getCacheStats();
  }
}

// Export singleton instance
export const unifiedNotionService = UnifiedNotionService.getInstance();