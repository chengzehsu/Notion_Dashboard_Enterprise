/**
 * KPI Analytics Hook - 整合業務分析引擎的 React Hook
 * 提供完整的 KPI 分析功能和狀態管理
 */

import { useState, useEffect, useCallback, useMemo } from 'react'
import { getBusinessAnalyticsEngine } from '@/lib/kpi/business-analytics'
import { getETLProcessor } from '@/lib/business-data/etl-processor'
import type { 
  CoreKPIs, 
  PipelineHealthAnalysis, 
  CustomerValueMatrix, 
  BusinessForecast,
  CompetitiveAnalysis 
} from '@/lib/kpi/business-analytics'
import type { 
  ProcessedProject, 
  ProcessedAccount, 
  ProcessedActivity,
  BusinessSummary,
  BusinessKPIs 
} from '@/lib/business-data/etl-processor'

interface KPIAnalyticsState {
  // 基礎數據
  projects: ProcessedProject[]
  accounts: ProcessedAccount[]
  activities: ProcessedActivity[]
  
  // 分析結果
  coreKPIs: CoreKPIs | null
  pipelineHealth: PipelineHealthAnalysis | null
  customerMatrix: CustomerValueMatrix | null
  businessForecast: BusinessForecast | null
  competitiveAnalysis: CompetitiveAnalysis | null
  businessSummary: BusinessSummary | null
  
  // 狀態
  loading: boolean
  error: string | null
  lastUpdated: Date | null
}

interface KPIAnalyticsActions {
  refreshData: () => Promise<void>
  calculateKPIs: () => void
  analyzePipelineHealth: () => void
  analyzeCustomerMatrix: () => void
  generateForecast: () => void
  analyzeCompetitive: () => void
  clearError: () => void
}

interface UseKPIAnalyticsReturn extends KPIAnalyticsState, KPIAnalyticsActions {
  // 衍生數據
  isDataReady: boolean
  hasAnalytics: boolean
  analyticsProgress: number
  
  // 快速訪問
  getMetricByType: (type: KPIMetricType) => number | null
  getHealthScore: () => number
  getTrendDirection: (metric: string) => 'up' | 'down' | 'stable'
}

export type KPIMetricType = 
  | 'overallConversion'
  | 'leadToOpportunity' 
  | 'proposalToContract'
  | 'averageCycleTime'
  | 'pipelineHealth'
  | 'customerSatisfaction'
  | 'retentionRate'
  | 'churnRate'

export function useKPIAnalytics(): UseKPIAnalyticsReturn {
  const [state, setState] = useState<KPIAnalyticsState>({
    projects: [],
    accounts: [],
    activities: [],
    coreKPIs: null,
    pipelineHealth: null,
    customerMatrix: null,
    businessForecast: null,
    competitiveAnalysis: null,
    businessSummary: null,
    loading: false,
    error: null,
    lastUpdated: null,
  })

  const analyticsEngine = useMemo(() => getBusinessAnalyticsEngine(), [])
  const etlProcessor = useMemo(() => getETLProcessor(), [])

  // 刷新原始數據
  const refreshData = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }))
    
    try {
      const result = await etlProcessor.processAllData()
      
      setState(prev => ({
        ...prev,
        projects: result.projects,
        accounts: result.accounts,
        activities: result.activities,
        businessSummary: result.summary,
        loading: false,
        lastUpdated: new Date(),
      }))
      
      // 自動計算 KPI
      setTimeout(() => {
        calculateKPIs()
        analyzePipelineHealth()
        analyzeCustomerMatrix()
        generateForecast()
        analyzeCompetitive()
      }, 100)
      
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'ETL 處理失敗',
      }))
    }
  }, [etlProcessor])

  // 計算核心 KPI
  const calculateKPIs = useCallback(() => {
    if (state.projects.length === 0) return
    
    try {
      const coreKPIs = analyticsEngine.calculateCoreKPIs(
        state.projects, 
        state.accounts, 
        state.activities
      )
      
      setState(prev => ({ ...prev, coreKPIs }))
    } catch (error) {
      console.error('KPI 計算失敗:', error)
      setState(prev => ({ 
        ...prev, 
        error: 'KPI 計算失敗' 
      }))
    }
  }, [analyticsEngine, state.projects, state.accounts, state.activities])

  // 分析 Pipeline 健康度
  const analyzePipelineHealth = useCallback(() => {
    if (state.projects.length === 0) return
    
    try {
      const pipelineHealth = analyticsEngine.calculatePipelineHealth(
        state.projects,
        state.activities
      )
      
      setState(prev => ({ ...prev, pipelineHealth }))
    } catch (error) {
      console.error('Pipeline 健康度分析失敗:', error)
    }
  }, [analyticsEngine, state.projects, state.activities])

  // 分析客戶價值矩陣
  const analyzeCustomerMatrix = useCallback(() => {
    if (state.accounts.length === 0) return
    
    try {
      const customerMatrix = analyticsEngine.analyzeCustomerValueMatrix(state.accounts)
      
      setState(prev => ({ ...prev, customerMatrix }))
    } catch (error) {
      console.error('客戶價值矩陣分析失敗:', error)
    }
  }, [analyticsEngine, state.accounts])

  // 生成業務預測
  const generateForecast = useCallback(() => {
    if (state.projects.length === 0) return
    
    try {
      const businessForecast = analyticsEngine.generateBusinessForecast(
        state.projects,
        state.activities
      )
      
      setState(prev => ({ ...prev, businessForecast }))
    } catch (error) {
      console.error('業務預測生成失敗:', error)
    }
  }, [analyticsEngine, state.projects, state.activities])

  // 分析競爭力
  const analyzeCompetitive = useCallback(() => {
    if (state.projects.length === 0) return
    
    try {
      const competitiveAnalysis = analyticsEngine.analyzeCompetitivePosition(
        state.projects,
        state.activities
      )
      
      setState(prev => ({ ...prev, competitiveAnalysis }))
    } catch (error) {
      console.error('競爭力分析失敗:', error)
    }
  }, [analyticsEngine, state.projects, state.activities])

  // 清除錯誤
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }))
  }, [])

  // 衍生數據
  const isDataReady = useMemo(() => {
    return state.projects.length > 0 && state.accounts.length > 0
  }, [state.projects.length, state.accounts.length])

  const hasAnalytics = useMemo(() => {
    return !!(state.coreKPIs && state.pipelineHealth && state.customerMatrix)
  }, [state.coreKPIs, state.pipelineHealth, state.customerMatrix])

  const analyticsProgress = useMemo(() => {
    let completed = 0
    const total = 5
    
    if (state.coreKPIs) completed++
    if (state.pipelineHealth) completed++
    if (state.customerMatrix) completed++
    if (state.businessForecast) completed++
    if (state.competitiveAnalysis) completed++
    
    return Math.round((completed / total) * 100)
  }, [
    state.coreKPIs,
    state.pipelineHealth,
    state.customerMatrix,
    state.businessForecast,
    state.competitiveAnalysis,
  ])

  // 快速獲取指標
  const getMetricByType = useCallback((type: KPIMetricType): number | null => {
    if (!state.coreKPIs) return null
    
    switch (type) {
      case 'overallConversion':
        return state.coreKPIs.conversionMetrics.overallConversion
      case 'leadToOpportunity':
        return state.coreKPIs.conversionMetrics.leadToOpportunity
      case 'proposalToContract':
        return state.coreKPIs.conversionMetrics.proposalToContract
      case 'averageCycleTime':
        return state.coreKPIs.efficiencyMetrics.averageCycleTime
      case 'pipelineHealth':
        return state.coreKPIs.healthMetrics.pipelineHealthScore
      case 'customerSatisfaction':
        return state.coreKPIs.healthMetrics.customerSatisfactionNPS
      case 'retentionRate':
        return state.coreKPIs.healthMetrics.retentionRate
      case 'churnRate':
        return state.coreKPIs.healthMetrics.churnRate
      default:
        return null
    }
  }, [state.coreKPIs])

  // 獲取健康評分
  const getHealthScore = useCallback((): number => {
    if (!state.pipelineHealth) return 0
    return state.pipelineHealth.overallScore
  }, [state.pipelineHealth])

  // 獲取趨勢方向
  const getTrendDirection = useCallback((metric: string): 'up' | 'down' | 'stable' => {
    if (!state.businessForecast) return 'stable'
    
    switch (metric) {
      case 'revenue':
        return state.businessForecast.trendAnalysis.revenueGrowthRate > 0 ? 'up' : 'down'
      case 'conversion':
        return state.businessForecast.trendAnalysis.conversionTrend === 'improving' ? 'up' : 
               state.businessForecast.trendAnalysis.conversionTrend === 'declining' ? 'down' : 'stable'
      case 'pipeline':
        return state.businessForecast.trendAnalysis.pipelineGrowthRate > 0 ? 'up' : 'down'
      case 'cycle':
        return state.businessForecast.trendAnalysis.cycleTimeTrend === 'improving' ? 'up' :
               state.businessForecast.trendAnalysis.cycleTimeTrend === 'declining' ? 'down' : 'stable'
      default:
        return 'stable'
    }
  }, [state.businessForecast])

  // 初始化時自動載入數據
  useEffect(() => {
    refreshData()
  }, [refreshData])

  return {
    // 基礎狀態
    ...state,
    
    // 動作
    refreshData,
    calculateKPIs,
    analyzePipelineHealth,
    analyzeCustomerMatrix,
    generateForecast,
    analyzeCompetitive,
    clearError,
    
    // 衍生數據
    isDataReady,
    hasAnalytics,
    analyticsProgress,
    
    // 工具方法
    getMetricByType,
    getHealthScore,
    getTrendDirection,
  }
}

// 輕量級版本：僅核心 KPI
export function useCoreTKPIs() {
  const {
    coreKPIs,
    loading,
    error,
    isDataReady,
    getMetricByType,
    refreshData,
  } = useKPIAnalytics()

  return {
    coreKPIs,
    loading,
    error,
    isDataReady,
    getMetricByType,
    refreshData,
  }
}

// 預測專用版本
export function useForecastAnalytics() {
  const {
    businessForecast,
    competitiveAnalysis,
    loading,
    error,
    isDataReady,
    getTrendDirection,
    refreshData,
  } = useKPIAnalytics()

  return {
    businessForecast,
    competitiveAnalysis,
    loading,
    error,
    isDataReady,
    getTrendDirection,
    refreshData,
  }
}