'use client'

import { useState, useEffect, useCallback } from 'react'
import { robustBusinessService as businessNotionService } from '@/lib/robust-business-service'
import { Project, Account, Activity, Contact, Payment } from '@/lib/business-data-models'

interface BusinessData {
  projects: Project[]
  accounts: Account[]
  activities: Activity[]
  contacts: Contact[]
  payments: Payment[]
}

interface UseBusinessDataOptions {
  autoRefreshInterval?: number
  onError?: (error: Error) => void
  onDataUpdate?: (data: BusinessData) => void
}

interface UseBusinessDataReturn {
  data: BusinessData | null
  loading: boolean
  error: Error | null
  lastUpdated: string
  isRefreshing: boolean
  refresh: () => void
  clearError: () => void
}

export function useBusinessData(options: UseBusinessDataOptions = {}): UseBusinessDataReturn {
  const {
    autoRefreshInterval = 30000, // 30 seconds
    onError,
    onDataUpdate
  } = options

  const [data, setData] = useState<BusinessData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [lastUpdated, setLastUpdated] = useState<string>('')
  const [isRefreshing, setIsRefreshing] = useState(false)

  const fetchData = useCallback(async (isRefresh = false) => {
    try {
      if (!isRefresh) {
        setLoading(true)
      } else {
        setIsRefreshing(true)
      }
      setError(null)

      console.log('開始載入業務資料...')

      // 並行載入所有 5 個企業級資料庫
      const [projects, accounts, activities, contacts, payments] = await Promise.all([
        businessNotionService.getProjects(),
        businessNotionService.getAccounts(),
        businessNotionService.getActivities(),
        businessNotionService.getContacts(),
        businessNotionService.getPayments()
      ])

      console.log('業務資料載入完成:', {
        projects: projects.length,
        accounts: accounts.length,
        activities: activities.length,
        contacts: contacts.length,
        payments: payments.length
      })

      const businessData: BusinessData = {
        projects,
        accounts,
        activities,
        contacts,
        payments
      }

      setData(businessData)
      setLastUpdated(new Date().toLocaleString('zh-TW'))

      if (onDataUpdate) {
        onDataUpdate(businessData)
      }

    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to fetch business data')
      console.error('Business data fetch error:', error)
      setError(error)
      
      if (onError) {
        onError(error)
      }
    } finally {
      setLoading(false)
      setIsRefreshing(false)
    }
  }, [onError, onDataUpdate])

  const refresh = useCallback(() => {
    fetchData(true)
  }, [fetchData])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  // 初始載入
  useEffect(() => {
    fetchData()
  }, [fetchData])

  // 自動刷新
  useEffect(() => {
    if (!autoRefreshInterval || autoRefreshInterval <= 0) return

    const interval = setInterval(() => {
      // 只有在頁面可見時才自動刷新
      if (!document.hidden) {
        fetchData(true)
      }
    }, autoRefreshInterval)

    return () => clearInterval(interval)
  }, [autoRefreshInterval, fetchData])

  // 頁面可見性變化時刷新資料
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && data) {
        // 檢查資料是否已經過時 (超過 5 分鐘)
        const lastUpdateTime = new Date(lastUpdated).getTime()
        const now = Date.now()
        const fiveMinutes = 5 * 60 * 1000
        
        if (now - lastUpdateTime > fiveMinutes) {
          fetchData(true)
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [fetchData, data, lastUpdated])

  return {
    data,
    loading,
    error,
    lastUpdated,
    isRefreshing,
    refresh,
    clearError
  }
}