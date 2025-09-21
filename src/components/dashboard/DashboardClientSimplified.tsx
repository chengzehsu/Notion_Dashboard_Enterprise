/**
 * Phase 2.1: Simplified Dashboard Client - Modular Architecture
 * Replaces the monolithic DashboardClient with smaller, focused components
 */

'use client'

import { useState, useEffect } from 'react'
import { DashboardHeader } from './core/DashboardHeader'
import { KPICards } from './core/KPICards'
import { PipelineHealthSection } from './core/PipelineHealthSection'
import { FinancialOverview } from './core/FinancialOverview'
import { RealTimeIndicator } from '@/components/dashboard/real-time-indicator'
import TeslaLoadingSystem from '@/components/loading/TeslaLoadingSystem'
import { useBusinessDashboardData } from '@/hooks/use-business-dashboard-data'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DashboardErrorBoundary, ErrorFallback } from '@/components/error/DashboardErrorBoundary'
import dynamic from 'next/dynamic'

// Phase 2.2: Lazy load heavy components with proper default exports
const AIBusinessCoach = dynamic(() => import('@/components/insights/AIBusinessCoach').then(mod => ({ default: mod.AIBusinessCoach })), {
  ssr: false,
  loading: () => <div className="h-64 bg-gray-200 rounded animate-pulse" />
})

// Temporarily removed - will be re-added in Phase 2.4 with proper import optimization
// const AdvancedKPIDashboard = dynamic(() => import('@/components/dashboard/AdvancedKPIDashboard').then(mod => ({ default: mod.AdvancedKPIDashboard })), {
//   ssr: false,
//   loading: () => <div className="h-96 bg-gray-200 rounded animate-pulse" />
// })

const ChartsSection = dynamic(() => import('./core/ChartsSection'), {
  ssr: false,
  loading: () => (
    <div className="space-y-8">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="h-80 bg-gray-200 rounded animate-pulse" />
      ))}
    </div>
  )
})

/**
 * Phase 2.1: Simplified Dashboard Client
 * Modular architecture with smaller, focused components
 */
function DashboardClientSimplified() {
  const [isMounted, setIsMounted] = useState(false)
  
  const {
    data,
    loading,
    error,
    lastUpdated,
    refreshData,
    healthCheck
  } = useBusinessDashboardData({
    autoRefresh: true,
    refreshInterval: 30000,
    onError: (error) => {
      console.error('Business Dashboard error:', error)
    },
    onDataUpdate: (data) => {
      console.log('Business Dashboard data updated:', {
        projects: data.projects.length,
        accounts: data.accounts.length,
        activities: data.activities.length,
        contacts: data.contacts.length,
        payments: data.payments.length
      })
    }
  })

  const [isRefreshing, setIsRefreshing] = useState(false)

  // Phase 2.1: Simplified client-side mounting
  useEffect(() => {
    setIsMounted(true)
  }, [])

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await refreshData()
    } finally {
      setIsRefreshing(false)
    }
  }

  // Phase 2.1: Simplified loading states
  if (!isMounted) {
    return (
      <div className="container mx-auto py-10 space-y-8">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 bg-gray-200 rounded animate-pulse" />
          ))}
        </div>
        <div className="h-80 bg-gray-200 rounded animate-pulse" />
      </div>
    )
  }

  if (loading && !data) {
    return (
      <TeslaLoadingSystem>
        <div className="p-8 text-center">載入中...</div>
      </TeslaLoadingSystem>
    )
  }

  if (error && !data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">載入錯誤</CardTitle>
            <CardDescription>{error?.message || String(error)}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <button 
                onClick={handleRefresh}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                重試
              </button>
              <button 
                onClick={() => window.location.reload()}
                className="flex-1 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
              >
                重載頁面
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="container mx-auto py-10 text-center">
        <div className="text-4xl mb-4">🏢</div>
        <h2 className="text-xl font-semibold mb-2">企業級業務總監儀表板</h2>
        <p className="text-gray-600">正在載入業務資料...</p>
      </div>
    )
  }

  const { businessSummary, pipelineHealth, overallConversion } = data

  return (
    <div className="container mx-auto py-10 space-y-8">
      {/* Phase 2.1: Modular header */}
      <DashboardHeader
        title="企業級業務總監儀表板"
        subtitle="基於《The Model》方法論的全方位業務分析"
        lastUpdated={lastUpdated?.toISOString()}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      />
      
      {/* Real-time status indicator */}
      <RealTimeIndicator
        isConnected={!error}
        isRefreshing={isRefreshing}
        lastUpdated={lastUpdated?.toISOString() || ''}
      />

      {/* Phase 2.3: KPI cards with error boundary */}
      <DashboardErrorBoundary 
        componentName="KPI Cards"
        fallback={<ErrorFallback componentName="KPI 指標卡片" />}
      >
        <KPICards
          businessSummary={businessSummary}
          conversionMetrics={overallConversion}
          pipelineHealth={pipelineHealth}
          isRefreshing={isRefreshing}
        />
      </DashboardErrorBoundary>

      {/* Phase 2.3: Pipeline health with error boundary */}
      <DashboardErrorBoundary 
        componentName="Pipeline Health"
        fallback={<ErrorFallback componentName="Pipeline 健康度" />}
      >
        <PipelineHealthSection pipelineHealth={pipelineHealth} />
      </DashboardErrorBoundary>

      {/* Phase 2.3: AI insights with error boundary */}
      <DashboardErrorBoundary 
        componentName="AI Business Coach"
        fallback={<ErrorFallback componentName="AI 業務洞察" />}
      >
        <AIBusinessCoach 
          metrics={{
            totalRevenue: businessSummary.projects.totalValue || 0,
            conversionRate: overallConversion.overallConversion / 100 || 0,
            pipelineHealth: pipelineHealth?.healthScore || 0,
            customerSatisfaction: 0.8,
            activityEfficiency: businessSummary.activities.totalTimeSpent > 0 
              ? businessSummary.projects.totalValue / businessSummary.activities.totalTimeSpent / 1000 
              : 0
          }}
          historicalData={[]}
        />
      </DashboardErrorBoundary>

      {/* Phase 2.2: Advanced dashboard temporarily removed for modular rebuild */}
      {/* Will be re-added in Phase 2.4 with proper import optimization */}

      {/* Phase 2.3: Charts with error boundary */}
      <DashboardErrorBoundary 
        componentName="Charts Section"
        fallback={<ErrorFallback componentName="圖表分析" />}
      >
        <ChartsSection 
          stageConversion={data.stageConversion}
          customerValueMatrix={data.customerValueMatrix}
          activityEfficiency={data.activityEfficiency}
          isRefreshing={isRefreshing}
        />
      </DashboardErrorBoundary>

      {/* Phase 2.3: Financial overview with error boundary */}
      <DashboardErrorBoundary 
        componentName="Financial Overview"
        fallback={<ErrorFallback componentName="財務概覽" />}
      >
        <FinancialOverview paymentsSummary={businessSummary.payments} />
      </DashboardErrorBoundary>

      {/* System status */}
      <Card>
        <CardHeader>
          <CardTitle className="text-primary">🔧 系統狀態</CardTitle>
          <CardDescription>企業級業務資料庫連接狀態</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2 justify-center">
            <Badge className="bg-green-500/20 text-green-600 border-green-500/30">
              專案總表：{businessSummary.projects.total} 筆
            </Badge>
            <Badge className="bg-primary/20 text-primary border-primary/30">
              客戶總表：{businessSummary.accounts.total} 筆
            </Badge>
            <Badge className="bg-orange-500/20 text-orange-600 border-orange-500/30">
              業務推進：{businessSummary.activities.total} 筆
            </Badge>
            <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
              利害關係人：連接正常
            </Badge>
            <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
              款項進度：{businessSummary.payments.total} 筆
            </Badge>
          </div>
          
          <div className="mt-4 text-center">
            <button
              onClick={() => healthCheck().then(console.log)}
              className="text-xs text-primary hover:text-primary/80 underline"
            >
              執行健康檢查
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default DashboardClientSimplified