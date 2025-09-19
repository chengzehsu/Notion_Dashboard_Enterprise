/**
 * Dashboard Store - 中央狀態管理
 * 基於 Zustand 的高效能狀態管理解決方案
 */

import React from 'react'
import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'

// 基礎資料類型定義
export interface BusinessProject {
  id: string
  name: string
  accountId: string
  stage: string
  revenue: number
  probability: number
  status: string
  createdAt: string
  updatedAt: string
}

export interface BusinessAccount {
  id: string
  name: string
  industry: string
  annualRevenue: number
  employeeCount: number
  decisionInfluence: string
  assignedSales: string[]
}

export interface BusinessActivity {
  id: string
  name: string
  stage: string
  projectId: string
  accountId: string
  startDate: string
  endDate: string | null
  timeSpent: number
  assignedSales: string
}

export interface BusinessContact {
  id: string
  name: string
  accountId: string
  title: string
  decisionInfluence: string
}

export interface BusinessPayment {
  id: string
  projectId: string
  stage: string
  expectedAmount: number
  actualAmount: number
  expectedDate: string
  actualDate: string | null
}

// 處理後的業務數據
export interface ProcessedBusinessData {
  projects: BusinessProject[]
  accounts: BusinessAccount[]
  activities: BusinessActivity[]
  contacts: BusinessContact[]
  payments: BusinessPayment[]
}

// KPI 計算結果
export interface BusinessKPIs {
  totalProjects: number
  totalRevenue: number
  averageDealSize: number
  conversionRate: number
  pipelineHealth: number
  activityEfficiency: number
  customerSatisfaction: number
}

// 過濾和排序選項
export interface FilterOptions {
  stage?: string[]
  industry?: string[]
  assignedSales?: string[]
  dateRange?: {
    start: string
    end: string
  }
  revenueRange?: {
    min: number
    max: number
  }
}

export interface SortOptions {
  field: string
  direction: 'asc' | 'desc'
}

// 儀表板狀態
interface DashboardState {
  // 資料狀態
  data: ProcessedBusinessData | null
  kpis: BusinessKPIs | null
  loading: boolean
  error: string | null
  lastUpdated: Date | null
  
  // UI 狀態
  filters: FilterOptions
  sort: SortOptions
  selectedProjects: string[]
  selectedAccounts: string[]
  
  // 設定
  autoRefresh: boolean
  refreshInterval: number
  theme: 'light' | 'dark' | 'auto'
  
  // Actions
  setData: (data: ProcessedBusinessData) => void
  setKPIs: (kpis: BusinessKPIs) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  updateFilters: (filters: Partial<FilterOptions>) => void
  updateSort: (sort: SortOptions) => void
  selectProjects: (projectIds: string[]) => void
  selectAccounts: (accountIds: string[]) => void
  clearSelections: () => void
  refreshData: () => Promise<void>
  setAutoRefresh: (enabled: boolean) => void
  setRefreshInterval: (interval: number) => void
  setTheme: (theme: 'light' | 'dark' | 'auto') => void
  reset: () => void
}

// 初始狀態
const initialState = {
  data: null,
  kpis: null,
  loading: false,
  error: null,
  lastUpdated: null,
  filters: {},
  sort: { field: 'updatedAt', direction: 'desc' as const },
  selectedProjects: [],
  selectedAccounts: [],
  autoRefresh: true,
  refreshInterval: 30000, // 30 seconds
  theme: 'dark' as const,
}

// 創建 Store
export const useDashboardStore = create<DashboardState>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,
        
        // Data setters
        setData: (data) => {
          set({ 
            data, 
            lastUpdated: new Date(),
            error: null 
          }, false, 'setData')
        },
        
        setKPIs: (kpis) => {
          set({ kpis }, false, 'setKPIs')
        },
        
        setLoading: (loading) => {
          set({ loading }, false, 'setLoading')
        },
        
        setError: (error) => {
          set({ error, loading: false }, false, 'setError')
        },
        
        // Filter and sort
        updateFilters: (newFilters) => {
          set((state) => ({
            filters: { ...state.filters, ...newFilters }
          }), false, 'updateFilters')
        },
        
        updateSort: (sort) => {
          set({ sort }, false, 'updateSort')
        },
        
        // Selections
        selectProjects: (projectIds) => {
          set({ selectedProjects: projectIds }, false, 'selectProjects')
        },
        
        selectAccounts: (accountIds) => {
          set({ selectedAccounts: accountIds }, false, 'selectAccounts')
        },
        
        clearSelections: () => {
          set({ 
            selectedProjects: [], 
            selectedAccounts: [] 
          }, false, 'clearSelections')
        },
        
        // Data fetching
        refreshData: async () => {
          try {
            set({ loading: true, error: null }, false, 'refreshData:start')
            
            // 這裡將整合實際的 API 呼叫
            // const response = await fetch('/api/business-data')
            // const data = await response.json()
            
            // 暫時使用模擬資料
            const mockData: ProcessedBusinessData = {
              projects: [],
              accounts: [],
              activities: [],
              contacts: [],
              payments: []
            }
            
            set({ 
              data: mockData,
              loading: false,
              lastUpdated: new Date()
            }, false, 'refreshData:success')
            
          } catch (error) {
            set({ 
              error: error instanceof Error ? error.message : 'Unknown error',
              loading: false 
            }, false, 'refreshData:error')
          }
        },
        
        // Settings
        setAutoRefresh: (autoRefresh) => {
          set({ autoRefresh }, false, 'setAutoRefresh')
        },
        
        setRefreshInterval: (refreshInterval) => {
          set({ refreshInterval }, false, 'setRefreshInterval')
        },
        
        setTheme: (theme) => {
          set({ theme }, false, 'setTheme')
        },
        
        // Reset
        reset: () => {
          set(initialState, false, 'reset')
        },
      }),
      {
        name: 'tesla-dashboard-store',
        partialize: (state) => ({
          filters: state.filters,
          sort: state.sort,
          autoRefresh: state.autoRefresh,
          refreshInterval: state.refreshInterval,
          theme: state.theme,
        }),
      }
    ),
    { name: 'tesla-dashboard' }
  )
)

// 選擇器 (Selectors) - 用於高效能資料衍生
export const useDashboardSelectors = () => {
  const store = useDashboardStore()
  
  return {
    // 基礎資料
    data: store.data,
    kpis: store.kpis,
    loading: store.loading,
    error: store.error,
    lastUpdated: store.lastUpdated,
    
    // 過濾後的資料
    filteredProjects: React.useMemo(() => {
      if (!store.data?.projects) return []
      
      let filtered = store.data.projects
      
      // 應用過濾器
      if (store.filters.stage?.length) {
        filtered = filtered.filter(p => store.filters.stage!.includes(p.stage))
      }
      
      if (store.filters.revenueRange) {
        const { min, max } = store.filters.revenueRange
        filtered = filtered.filter(p => p.revenue >= min && p.revenue <= max)
      }
      
      // 應用排序
      filtered.sort((a, b) => {
        const aValue = a[store.sort.field as keyof BusinessProject]
        const bValue = b[store.sort.field as keyof BusinessProject]
        
        if (store.sort.direction === 'desc') {
          return bValue > aValue ? 1 : -1
        }
        return aValue > bValue ? 1 : -1
      })
      
      return filtered
    }, [store.data?.projects, store.filters, store.sort]),
    
    // 選中的項目詳情
    selectedProjectsData: React.useMemo(() => {
      if (!store.data?.projects || !store.selectedProjects.length) return []
      return store.data.projects.filter(p => store.selectedProjects.includes(p.id))
    }, [store.data?.projects, store.selectedProjects]),
    
    // 統計資訊
    stats: React.useMemo(() => {
      if (!store.data) return null
      
      return {
        totalProjects: store.data.projects.length,
        totalAccounts: store.data.accounts.length,
        totalActivities: store.data.activities.length,
        activeProjects: store.data.projects.filter(p => p.status === 'active').length,
      }
    }, [store.data]),
    
    // UI 狀態
    filters: store.filters,
    sort: store.sort,
    selectedProjects: store.selectedProjects,
    selectedAccounts: store.selectedAccounts,
  }
}

// Hook for actions only
export const useDashboardActions = () => {
  const store = useDashboardStore()
  
  return {
    setData: store.setData,
    setKPIs: store.setKPIs,
    setLoading: store.setLoading,
    setError: store.setError,
    updateFilters: store.updateFilters,
    updateSort: store.updateSort,
    selectProjects: store.selectProjects,
    selectAccounts: store.selectAccounts,
    clearSelections: store.clearSelections,
    refreshData: store.refreshData,
    setAutoRefresh: store.setAutoRefresh,
    setRefreshInterval: store.setRefreshInterval,
    setTheme: store.setTheme,
    reset: store.reset,
  }
}