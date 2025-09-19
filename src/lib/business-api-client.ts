/**
 * 業務資料庫 API 客戶端
 * 通過 API 代理調用 Notion，解決 CORS 問題
 */

import { PerformanceMonitor } from './performance';

interface ApiResponse<T> {
  results: T[];
  total: number;
  timestamp: string;
}

interface ApiError {
  error: string;
  details?: string;
  timestamp: string;
}

export class BusinessApiClient {
  private performanceMonitor = PerformanceMonitor.getInstance();

  /**
   * 查詢 Notion 資料庫（通過 API 代理）
   */
  async queryDatabase(databaseId: string, query: any = {}): Promise<any[]> {
    return this.performanceMonitor.measureAsync(
      `api-query-${databaseId.slice(-8)}`,
      async () => {
        try {
          const response = await fetch('/api/notion-proxy', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              database_id: databaseId,
              query
            }),
          });

          if (!response.ok) {
            const error: ApiError = await response.json();
            throw new Error(`API Error: ${error.error}. ${error.details || ''}`);
          }

          const data: ApiResponse<any> = await response.json();
          console.log(`✅ API Query Success: ${databaseId.slice(-8)} (${data.total} records)`);
          return data.results;
        } catch (error) {
          console.error(`❌ API Query Failed: ${databaseId.slice(-8)}`, error);
          throw new Error(`Failed to query database ${databaseId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
    );
  }

  /**
   * 批量查詢多個資料庫
   */
  async queryMultipleDatabases(queries: Array<{ id: string; databaseId: string; query?: any }>): Promise<Record<string, any[]>> {
    return this.performanceMonitor.measureAsync(
      'api-batch-query',
      async () => {
        const results = await Promise.allSettled(
          queries.map(async ({ id, databaseId, query }) => ({
            id,
            data: await this.queryDatabase(databaseId, query)
          }))
        );

        const successResults: Record<string, any[]> = {};
        const failedResults: string[] = [];

        results.forEach((result, index) => {
          if (result.status === 'fulfilled') {
            successResults[result.value.id] = result.value.data;
          } else {
            failedResults.push(queries[index].id);
            console.error(`Failed to query ${queries[index].id}:`, result.reason);
          }
        });

        if (failedResults.length > 0) {
          console.warn(`⚠️ Some queries failed: ${failedResults.join(', ')}`);
        }

        console.log(`✅ Batch Query Complete: ${Object.keys(successResults).length}/${queries.length} successful`);
        return successResults;
      }
    );
  }

  /**
   * 驗證資料庫連接
   */
  async validateDatabaseConnection(databaseId: string): Promise<boolean> {
    try {
      await this.queryDatabase(databaseId, { page_size: 1 });
      return true;
    } catch (error) {
      console.error(`Database validation failed for ${databaseId}:`, error);
      return false;
    }
  }

  /**
   * 批量驗證資料庫連接
   */
  async validateMultipleDatabases(databaseIds: Record<string, string>): Promise<Record<string, boolean>> {
    const results = await Promise.allSettled(
      Object.entries(databaseIds).map(async ([key, databaseId]) => ({
        key,
        connected: await this.validateDatabaseConnection(databaseId)
      }))
    );

    const connectionStatus: Record<string, boolean> = {};
    results.forEach((result) => {
      if (result.status === 'fulfilled') {
        connectionStatus[result.value.key] = result.value.connected;
      } else {
        connectionStatus['unknown'] = false;
      }
    });

    return connectionStatus;
  }
}

// 單例實例
export const businessApiClient = new BusinessApiClient();