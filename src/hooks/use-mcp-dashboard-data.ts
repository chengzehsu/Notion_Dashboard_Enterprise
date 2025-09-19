'use client'

import { useState, useEffect, useCallback } from 'react'
import { ProcessedNotionData } from '@/lib/notion-client'

interface DashboardData {
  sales: ProcessedNotionData[]
  tasks: ProcessedNotionData[]
  deals: ProcessedNotionData[]
}

interface UseMCPDashboardDataOptions {
  autoRefreshInterval?: number
  onError?: (error: Error) => void
  onDataUpdate?: (data: DashboardData) => void
  fallbackToDirectAPI?: boolean
}

interface UseMCPDashboardDataReturn {
  data: DashboardData | null
  loading: boolean
  error: Error | null
  lastUpdated: string
  isRefreshing: boolean
  refresh: () => void
  clearError: () => void
  isMCPAvailable: boolean
}

export function useMCPDashboardData(options: UseMCPDashboardDataOptions = {}): UseMCPDashboardDataReturn {
  const {
    autoRefreshInterval = 30000, // 30 seconds
    onError,
    onDataUpdate,
    fallbackToDirectAPI = true
  } = options

  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [lastUpdated, setLastUpdated] = useState<string>('')
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isMCPAvailable, setIsMCPAvailable] = useState(false)

  // 檢查 MCP 服務是否可用
  const checkMCPHealth = useCallback(async (): Promise<boolean> => {
    try {
      const response = await fetch('/api/mcp-notion?action=health_check')
      const data = await response.json()
      return response.ok && data.results?.status === 'healthy'
    } catch {
      return false
    }
  }, [])

  // 透過 MCP 載入資料
  const loadDataViaMCP = useCallback(async (): Promise<DashboardData> => {
    const databaseIds = {
      sales: process.env.NEXT_PUBLIC_NOTION_SALES_DB_ID || 'demo-sales-db-id',
      tasks: process.env.NEXT_PUBLIC_NOTION_TASKS_DB_ID || 'demo-tasks-db-id',
      deals: process.env.NEXT_PUBLIC_NOTION_DEALS_DB_ID || 'demo-deals-db-id'
    }

    const requests = [
      // Sales data
      fetch('/api/mcp-notion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'query_database',
          database_id: databaseIds.sales,
          query: {
            filter: {
              property: '狀態',
              select: { is_not_empty: true }
            },
            sorts: [{ property: 'created_time', direction: 'descending' }]
          }
        })
      }),
      // Tasks data
      fetch('/api/mcp-notion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'query_database',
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
      }),
      // Deals data
      fetch('/api/mcp-notion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'query_database',
          database_id: databaseIds.deals,
          query: {
            sorts: [{ property: '成交日期', direction: 'descending' }],
            pageSize: 50
          }
        })
      })
    ]

    const responses = await Promise.all(requests)
    
    // Check for any failed requests
    const failedResponse = responses.find(response => !response.ok)
    if (failedResponse) {
      throw new Error(`HTTP ${failedResponse.status}: Failed to fetch data via MCP`)
    }

    const [salesResponse, tasksResponse, dealsResponse] = await Promise.all(
      responses.map(response => response.json())
    )

    return {
      sales: salesResponse.results || [],
      tasks: tasksResponse.results || [],
      deals: dealsResponse.results || []
    }
  }, [])

  // 透過直接 API 載入資料 (fallback)
  const loadDataViaDirectAPI = useCallback(async (): Promise<DashboardData> => {
    const databaseIds = {
      sales: process.env.NEXT_PUBLIC_NOTION_SALES_DB_ID || 'demo-sales-db-id',
      tasks: process.env.NEXT_PUBLIC_NOTION_TASKS_DB_ID || 'demo-tasks-db-id',
      deals: process.env.NEXT_PUBLIC_NOTION_DEALS_DB_ID || 'demo-deals-db-id'
    }

    const requests = [
      fetch('/api/notion-proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          database_id: databaseIds.sales,
          query: {
            filter: { property: '狀態', select: { is_not_empty: true } }
          }
        })
      }),
      fetch('/api/notion-proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          database_id: databaseIds.tasks,
          query: {
            filter: {
              or: [
                { property: '完成日期', date: { past_month: {} } },
                { property: '狀態', select: { equals: '進行中' } }
              ]
            }
          }
        })
      }),
      fetch('/api/notion-proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          database_id: databaseIds.deals,
          query: {
            sorts: [{ property: '成交日期', direction: 'descending' }]
          }
        })
      })
    ]

    const responses = await Promise.all(requests)
    const failedResponse = responses.find(response => !response.ok)
    if (failedResponse) {
      throw new Error(`HTTP ${failedResponse.status}: Failed to fetch data via direct API`)
    }

    const [salesResponse, tasksResponse, dealsResponse] = await Promise.all(
      responses.map(response => response.json())
    )

    return {
      sales: salesResponse.results || [],
      tasks: tasksResponse.results || [],
      deals: dealsResponse.results || []
    }
  }, [])

  const loadData = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) {
      setIsRefreshing(true)
    } else if (!data) {
      setLoading(true)
    }
    
    setError(null)

    try {
      // 首先檢查 MCP 是否可用
      const mcpHealthy = await checkMCPHealth()
      setIsMCPAvailable(mcpHealthy)

      let newData: DashboardData

      if (mcpHealthy) {
        // 嘗試使用 MCP
        try {
          newData = await loadDataViaMCP()
          console.log('✅ Data loaded successfully via MCP')
        } catch (mcpError) {
          console.warn('⚠️ MCP failed, falling back to direct API:', mcpError)
          
          if (fallbackToDirectAPI) {
            newData = await loadDataViaDirectAPI()
            console.log('✅ Data loaded successfully via direct API fallback')
          } else {
            throw mcpError
          }
        }
      } else {
        // 直接使用傳統 API
        if (fallbackToDirectAPI) {
          newData = await loadDataViaDirectAPI()
          console.log('✅ Data loaded successfully via direct API (MCP unavailable)')
        } else {
          throw new Error('MCP service is unavailable and fallback is disabled')
        }
      }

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
  }, [data, onError, onDataUpdate, checkMCPHealth, loadDataViaMCP, loadDataViaDirectAPI, fallbackToDirectAPI])

  const refresh = useCallback(() => {
    loadData(true)
  }, [loadData])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  // Initial load
  useEffect(() => {
    loadData()
  }, []) // Only run on mount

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
    refresh,
    clearError,
    isMCPAvailable
  }
}