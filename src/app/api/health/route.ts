/**
 * Tesla Dashboard - Enhanced Health Check API
 * DevOps Engineer Implementation
 */

import { NextRequest, NextResponse } from 'next/server';
import { NotionService } from '@/lib/notion-client';

interface HealthCheckResult {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  version: string;
  uptime: number;
  environment: string;
  services: {
    notion: ServiceHealth;
    databases: DatabaseHealth;
    cache: ServiceHealth;
  };
  metrics: {
    memory: MemoryUsage;
    responseTime: number;
  };
}

interface ServiceHealth {
  status: 'up' | 'down' | 'degraded';
  responseTime?: number;
  error?: string;
  lastCheck: string;
}

interface DatabaseHealth {
  status: 'up' | 'down' | 'degraded';
  configured: number;
  accessible: number;
  databases: Record<string, boolean>;
}

interface MemoryUsage {
  used: number;
  total: number;
  percentage: number;
}

class HealthChecker {
  private startTime = Date.now();

  async checkHealth(): Promise<HealthCheckResult> {
    const checkStartTime = Date.now();
    
    // 並行檢查所有服務
    const [notionHealth, databaseHealth, cacheHealth] = await Promise.allSettled([
      this.checkNotionService(),
      this.checkDatabases(),
      this.checkCache()
    ]);

    const responseTime = Date.now() - checkStartTime;

    // 確定整體健康狀態
    const services = {
      notion: notionHealth.status === 'fulfilled' ? notionHealth.value : this.createErrorService(notionHealth.reason),
      databases: databaseHealth.status === 'fulfilled' ? databaseHealth.value : this.createErrorDatabase(databaseHealth.reason),
      cache: cacheHealth.status === 'fulfilled' ? cacheHealth.value : this.createErrorService(cacheHealth.reason)
    };

    const overallStatus = this.determineOverallStatus(services);

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || '1.0.0',
      uptime: Date.now() - this.startTime,
      environment: process.env.NODE_ENV || 'development',
      services,
      metrics: {
        memory: this.getMemoryUsage(),
        responseTime
      }
    };
  }

  private async checkNotionService(): Promise<ServiceHealth> {
    const startTime = Date.now();
    
    try {
      const notionService = NotionService.getInstance();
      
      // 嘗試獲取專案數據（限制1條以提高速度）
      const projectsDbId = process.env.NEXT_PUBLIC_NOTION_PROJECTS_DB_ID;
      if (!projectsDbId) {
        throw new Error('NOTION_PROJECTS_DB_ID not configured');
      }

      await notionService.queryDatabase(projectsDbId, { page_size: 1 });
      const responseTime = Date.now() - startTime;

      return {
        status: 'up',
        responseTime,
        lastCheck: new Date().toISOString()
      };
    } catch (error) {
      return {
        status: 'down',
        responseTime: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Unknown error',
        lastCheck: new Date().toISOString()
      };
    }
  }

  private async checkDatabases(): Promise<DatabaseHealth> {
    const requiredDatabases = {
      'projects': 'NEXT_PUBLIC_NOTION_PROJECTS_DB_ID',
      'accounts': 'NEXT_PUBLIC_NOTION_ACCOUNTS_DB_ID', 
      'activities': 'NEXT_PUBLIC_NOTION_ACTIVITIES_DB_ID',
      'contacts': 'NEXT_PUBLIC_NOTION_CONTACTS_DB_ID',
      'payments': 'NEXT_PUBLIC_NOTION_PAYMENTS_DB_ID'
    };

    const databaseStatus: Record<string, boolean> = {};
    let accessible = 0;
    let configured = 0;

    for (const [name, envVar] of Object.entries(requiredDatabases)) {
      const dbId = process.env[envVar];
      if (dbId) {
        configured++;
        try {
          const notionService = NotionService.getInstance();
          await notionService.queryDatabase(dbId, { page_size: 1 });
          databaseStatus[name] = true;
          accessible++;
        } catch {
          databaseStatus[name] = false;
        }
      } else {
        databaseStatus[name] = false;
      }
    }

    const totalDatabases = Object.keys(requiredDatabases).length;
    let status: 'up' | 'down' | 'degraded';
    
    if (accessible === totalDatabases) {
      status = 'up';
    } else if (accessible > 0) {
      status = 'degraded';
    } else {
      status = 'down';
    }

    return {
      status,
      configured,
      accessible,
      databases: databaseStatus
    };
  }

  private async checkCache(): Promise<ServiceHealth> {
    const startTime = Date.now();
    
    try {
      const notionService = NotionService.getInstance();
      
      // 檢查快取是否正常工作
      const cacheStats = notionService.getCacheStats();
      
      return {
        status: 'up',
        responseTime: Date.now() - startTime,
        lastCheck: new Date().toISOString()
      };
    } catch (error) {
      return {
        status: 'degraded',
        responseTime: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Cache unavailable',
        lastCheck: new Date().toISOString()
      };
    }
  }

  private createErrorService(reason: any): ServiceHealth {
    return {
      status: 'down',
      error: reason?.message || 'Service check failed',
      lastCheck: new Date().toISOString()
    };
  }

  private createErrorDatabase(reason: any): DatabaseHealth {
    return {
      status: 'down',
      configured: 0,
      accessible: 0,
      databases: {}
    };
  }

  private determineOverallStatus(services: HealthCheckResult['services']): 'healthy' | 'degraded' | 'unhealthy' {
    const serviceStatuses = [
      services.notion.status,
      services.databases.status,
      services.cache.status
    ];

    const downServices = serviceStatuses.filter(s => s === 'down').length;
    const degradedServices = serviceStatuses.filter(s => s === 'degraded').length;

    if (downServices > 0) {
      return downServices >= serviceStatuses.length / 2 ? 'unhealthy' : 'degraded';
    }
    
    if (degradedServices > 0) {
      return 'degraded';
    }

    return 'healthy';
  }

  private getMemoryUsage(): MemoryUsage {
    if (typeof process !== 'undefined' && process.memoryUsage) {
      const usage = process.memoryUsage();
      return {
        used: Math.round(usage.heapUsed / 1024 / 1024), // MB
        total: Math.round(usage.heapTotal / 1024 / 1024), // MB
        percentage: Math.round((usage.heapUsed / usage.heapTotal) * 100)
      };
    }
    
    return {
      used: 0,
      total: 0,
      percentage: 0
    };
  }
}

// API 路由處理器
export async function GET(request: NextRequest) {
  try {
    const healthChecker = new HealthChecker();
    const healthResult = await healthChecker.checkHealth();

    // 根據健康狀態設置 HTTP 狀態碼
    const statusCode = healthResult.status === 'healthy' ? 200 : 
                      healthResult.status === 'degraded' ? 200 : 503;

    return NextResponse.json(healthResult, { 
      status: statusCode,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    });
  } catch (error) {
    console.error('Health check failed:', error);
    
    return NextResponse.json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Unknown error',
      services: {},
      metrics: {}
    }, { 
      status: 503,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      }
    });
  }
}