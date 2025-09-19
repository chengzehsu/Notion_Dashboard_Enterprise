'use client'

import { useState, useEffect, useCallback } from 'react'
import { ProcessedNotionData } from '@/lib/notion-client'

interface DashboardData {
  sales: ProcessedNotionData[]
  tasks: ProcessedNotionData[]
  deals: ProcessedNotionData[]
}

interface DiscoveredDatabases {
  sales?: { id: string, title: string, confidence: number }
  tasks?: { id: string, title: string, confidence: number }
  deals?: { id: string, title: string, confidence: number }
  unmatched?: Array<{ id: string, title: string, properties: string[] }>
}

interface UseDashboardDataOptions {
  autoRefreshInterval?: number
  onError?: (error: Error) => void
  onDataUpdate?: (data: DashboardData) => void
  onDatabasesDiscovered?: (databases: DiscoveredDatabases) => void
}

interface UseDashboardDataReturn {
  data: DashboardData | null
  loading: boolean
  error: Error | null
  lastUpdated: string
  isRefreshing: boolean
  needsDiscovery: boolean
  discoveredDatabases: DiscoveredDatabases | null
  refresh: () => void
  clearError: () => void
  discoverDatabases: () => Promise<DiscoveredDatabases | null>
}

export function useDashboardData(options: UseDashboardDataOptions = {}): UseDashboardDataReturn {
  const {
    autoRefreshInterval = 30000, // 30 seconds
    onError,
    onDataUpdate,
    onDatabasesDiscovered
  } = options

  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [lastUpdated, setLastUpdated] = useState<string>('')
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [needsDiscovery, setNeedsDiscovery] = useState(false)
  const [discoveredDatabases, setDiscoveredDatabases] = useState<DiscoveredDatabases | null>(null)

  const isValidDatabaseId = useCallback((id: string | undefined): boolean => {
    if (!id) return false
    // 檢查是否為預設的佔位符值或示範值
    const invalidIds = ['xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', 'demo-sales-db-id', 'demo-tasks-db-id', 'demo-deals-db-id']
    return !invalidIds.includes(id) && id.length >= 32
  }, [])

  const discoverDatabases = useCallback(async (): Promise<DiscoveredDatabases | null> => {
    try {
      const response = await fetch('/api/notion-discovery?action=discover')
      if (!response.ok) {
        throw new Error(`Discovery failed: ${response.status}`)
      }
      
      const result = await response.json()
      if (!result.success) {
        throw new Error(result.error || 'Discovery failed')
      }

      const discovered: DiscoveredDatabases = result.data
      setDiscoveredDatabases(discovered)
      
      if (onDatabasesDiscovered) {
        onDatabasesDiscovered(discovered)
      }

      return discovered
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Database discovery failed')
      console.error('Database discovery error:', error)
      setError(error)
      return null
    }
  }, [onDatabasesDiscovered])

  const getDatabaseIds = useCallback(async () => {
    const envIds = {
      sales: process.env.NEXT_PUBLIC_NOTION_SALES_DB_ID,
      tasks: process.env.NEXT_PUBLIC_NOTION_TASKS_DB_ID,
      deals: process.env.NEXT_PUBLIC_NOTION_DEALS_DB_ID
    }

    // 檢查哪些資料庫 ID 有效（允許部分資料庫缺失）
    const validIds = {
      sales: isValidDatabaseId(envIds.sales) ? envIds.sales : null,
      tasks: isValidDatabaseId(envIds.tasks) ? envIds.tasks : null,
      deals: isValidDatabaseId(envIds.deals) ? envIds.deals : null
    }

    // 如果有任何有效的 ID，就使用可用的
    const hasAnyValidIds = Object.values(validIds).some(id => id !== null)

    if (hasAnyValidIds) {
      setNeedsDiscovery(false)
      return validIds
    }

    // 如果環境變數無效，嘗試使用已發現的資料庫
    if (discoveredDatabases) {
      const discoveredIds = {
        sales: discoveredDatabases.sales?.id || null,
        tasks: discoveredDatabases.tasks?.id || null,
        deals: discoveredDatabases.deals?.id || null
      }
      
      // 如果發現了任何資料庫，使用它們
      const hasAnyDiscovered = Object.values(discoveredIds).some(id => id !== null)
      if (hasAnyDiscovered) {
        return discoveredIds
      }
    }

    // 如果都沒有有效的 ID，標記需要發現
    setNeedsDiscovery(true)
    return null
  }, [isValidDatabaseId, discoveredDatabases])

  const loadData = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) {
      setIsRefreshing(true)
    } else if (!data) {
      setLoading(true)
    }
    
    setError(null)

    try {
      const databaseIds = await getDatabaseIds()
      
      if (!databaseIds) {
        // 無有效的資料庫 ID，需要進行發現
        setNeedsDiscovery(true)
        throw new Error('無法找到有效的 Notion 資料庫 ID。請設定環境變數或使用自動發現功能。')
      }

      // 建立安全的請求陣列，只為有效的資料庫 ID 建立請求
      const requests: Promise<Response>[] = []
      const requestTypes: string[] = []

      // Sales data - 只有在有效 ID 時才請求
      if (databaseIds.sales) {
        requests.push(
          fetch('/api/notion-proxy', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              database_id: databaseIds.sales,
              query: {
                filter: {
                  property: '狀態',
                  select: { is_not_empty: true }
                },
                sorts: [{ property: 'created_time', direction: 'descending' }]
              }
            })
          })
        )
        requestTypes.push('sales')
      }

      // Tasks data - 只有在有效 ID 時才請求
      if (databaseIds.tasks) {
        requests.push(
          fetch('/api/notion-proxy', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              database_id: databaseIds.tasks,
              query: {
                filter: {
                  or: [
                    {
                      property: '完成日期',
                      date: { past_month: {} }
                    },
                    {
                      property: '狀態',
                      select: { equals: '進行中' }
                    }
                  ]
                },
                sorts: [{ property: 'last_edited_time', direction: 'descending' }]
              }
            })
          })
        )
        requestTypes.push('tasks')
      }

      // Deals data - 只有在有效 ID 時才請求
      if (databaseIds.deals) {
        requests.push(
          fetch('/api/notion-proxy', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              database_id: databaseIds.deals,
              query: {
                sorts: [{ property: '成交日期', direction: 'descending' }],
                page_size: 50
              }
            })
          })
        )
        requestTypes.push('deals')
      }

      // 如果沒有任何有效的請求，回傳空資料而不是錯誤
      if (requests.length === 0) {
        console.warn('未找到任何有效的資料庫配置，回傳空資料')
        const emptyData: DashboardData = {
          sales: [],
          tasks: [],
          deals: []
        }
        setData(emptyData)
        setLastUpdated(new Date().toISOString())
        if (onDataUpdate) {
          onDataUpdate(emptyData)
        }
        return
      }

      const responses = await Promise.all(requests)
      
      // Check for any failed requests
      const failedResponse = responses.find(response => !response.ok)
      if (failedResponse) {
        throw new Error(`HTTP ${failedResponse.status}: Failed to fetch data`)
      }

      // 動態解析回應，根據實際請求的類型
      const responseData = await Promise.all(
        responses.map(response => response.json())
      )

      // 初始化空資料
      const newData: DashboardData = {
        sales: [],
        tasks: [],
        deals: []
      }

      // 根據請求類型填充資料
      requestTypes.forEach((type, index) => {
        const results = responseData[index]?.results || []
        switch (type) {
          case 'sales':
            newData.sales = results
            break
          case 'tasks':
            newData.tasks = results
            break
          case 'deals':
            newData.deals = results
            break
        }
      })

      console.log(`✅ Legacy dashboard data loaded: ${requestTypes.join(', ')}`, {
        sales: newData.sales.length,
        tasks: newData.tasks.length,
        deals: newData.deals.length
      })

      setData(newData)
      setLastUpdated(new Date().toISOString())
      
      if (onDataUpdate) {
        onDataUpdate(newData)
      }

    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error occurred')
      setError(error)
      
      if (onError) {
        onError(error)
      }
      
      console.error('Dashboard data load error:', error)
    } finally {
      setLoading(false)
      setIsRefreshing(false)
    }
  }, [data, onError, onDataUpdate, getDatabaseIds])

  const refresh = useCallback(() => {
    loadData(true)
  }, [loadData])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  // Initial load
  useEffect(() => {
    loadData()
  }, [loadData]) // Include loadData dependency

  // Auto-refresh interval
  useEffect(() => {
    if (!autoRefreshInterval || autoRefreshInterval <= 0) {
      return
    }

    const interval = setInterval(() => {
      // Only auto-refresh if there's no error and we have data
      if (!error && data) {
        loadData(true)
      }
    }, autoRefreshInterval)

    return () => clearInterval(interval)
  }, [autoRefreshInterval, error, data, loadData])

  // Visibility change handler - refresh when tab becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && data && !error) {
        // Small delay to avoid immediate refresh when switching tabs
        setTimeout(() => {
          loadData(true)
        }, 1000)
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [data, error, loadData])

  return {
    data,
    loading,
    error,
    lastUpdated,
    isRefreshing,
    needsDiscovery,
    discoveredDatabases,
    refresh,
    clearError,
    discoverDatabases
  }
}