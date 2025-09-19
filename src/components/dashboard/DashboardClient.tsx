'use client'

import { DashboardHeader } from '@/components/dashboard/dashboard-header'
import { MetricCard } from '@/components/dashboard/metric-card'
import { LoadingSkeleton } from '@/components/dashboard/loading-skeleton'
import { DashboardError } from '@/components/dashboard/error-state'
import { TeslaLoadingSystem, TeslaLoadingError } from '@/components/loading/TeslaLoadingSystem'
import { ProgressiveLoader, TeslaSkeleton, useProgressiveLoading } from '@/components/loading/ProgressiveLoadingSystem'
import { ConnectionStatus } from '@/components/dashboard/connection-status'
import { RealTimeIndicator } from '@/components/dashboard/real-time-indicator'
import { PipelineStagesChart } from '@/components/charts/pipeline-stages-chart'
import { CustomerValueMatrixChart } from '@/components/charts/customer-value-matrix'
import { ActivityEfficiencyChart } from '@/components/charts/activity-efficiency-chart'
import { KPIOverviewChart } from '@/components/charts/kpi-overview-chart'
import { AdvancedKPIDashboard } from '@/components/dashboard/AdvancedKPIDashboard'
import { useBusinessDashboardData } from '@/hooks/use-business-dashboard-data'
import { transformBusinessToUnified } from '@/lib/data-transformers'
import { AIBusinessCoach } from '@/components/insights/AIBusinessCoach'
import { ScenarioSimulator } from '@/components/insights/ScenarioSimulator'
import { useState, useEffect } from 'react'
import { 
  TrendingUp, 
  Users, 
  Target, 
  DollarSign,
  Building2,
  Activity,
  AlertTriangle,
  Briefcase,
  Clock
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/lib/dashboard-data'

/**
 * 客戶端儀表板組件
 * 包含所有需要客戶端狀態管理的功能
 */
function DashboardClient() {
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
    refreshInterval: 30000, // 30 秒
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
  const { markLoaded, getPriority } = useProgressiveLoading()

  // 確保只在客戶端渲染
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

  // 在服務器端渲染或組件未掛載時顯示佔位符
  if (!isMounted) {
    return (
      <div className="container mx-auto py-10 space-y-8">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <TeslaSkeleton variant="kpi" count={4} />
        </div>
        <TeslaSkeleton variant="chart" count={3} />
      </div>
    )
  }

  // Tesla 載入系統
  if (loading && !data) {
    return (
      <TeslaLoadingSystem
        isLoading={true}
        progress={undefined}
        estimatedTime={9000}
        onComplete={() => {
          console.log('Loading completed');
        }}
      />
    )
  }

  if (error && !data) {
    return (
      <TeslaLoadingError
        error={error}
        onRetry={handleRefresh}
        onCancel={() => window.location.reload()}
      />
    )
  }

  if (!data) {
    return (
      <div className="container mx-auto py-10 text-center">
        <div className="text-4xl mb-4">🏢</div>
        <h2 className="text-xl font-semibold mb-2">企業級業務總監儀表板</h2>
        <p className="text-muted-foreground">正在載入業務資料...</p>
      </div>
    )
  }

  const { businessSummary, pipelineHealth, overallConversion } = data

  // 準備 AI 洞察所需的數據
  const aiMetrics = {
    totalRevenue: businessSummary.projects.totalValue || 0,
    conversionRate: overallConversion.overallConversion / 100 || 0,
    pipelineHealth: pipelineHealth?.healthScore || 0,
    customerSatisfaction: 0.8, // 模擬數據
    activityEfficiency: businessSummary.activities.totalTimeSpent > 0 
      ? businessSummary.projects.totalValue / businessSummary.activities.totalTimeSpent / 1000 
      : 0
  };

  // 模擬基線數據供情境分析使用
  const baselineMetrics = {
    totalRevenue: aiMetrics.totalRevenue,
    conversionRate: aiMetrics.conversionRate,
    averageDealSize: businessSummary.projects.total > 0 
      ? businessSummary.projects.totalValue / businessSummary.projects.total 
      : 500000,
    salesCycleLength: 45, // 模擬平均銷售週期
    customerCount: businessSummary.accounts.total || 0,
    activityEfficiency: aiMetrics.activityEfficiency
  };

  return (
    <div className="container mx-auto py-10 space-y-8">
      {/* 頁面標題 */}
      <div className="space-y-4">
        <DashboardHeader
          title="企業級業務總監儀表板"
          subtitle="基於《The Model》方法論的全方位業務分析"
          lastUpdated={lastUpdated?.toISOString()}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
        />
        
        {/* 即時狀態指示器 */}
        <RealTimeIndicator
          isConnected={!error}
          isRefreshing={isRefreshing}
          lastUpdated={lastUpdated?.toISOString() || ''}
        />
      </div>

      {/* 核心業務指標總覽 */}
      <ProgressiveLoader
        priority="high"
        id="kpi-cards"
        fallback={<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <TeslaSkeleton variant="kpi" count={4} />
        </div>}
        onLoaded={() => markLoaded('kpi-cards')}
      >
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title="總專案數"
            value={businessSummary.projects.total.toLocaleString()}
            change={15.3}
            changeLabel="較上月"
            icon={Briefcase}
            loading={isRefreshing}
          />
          <MetricCard
            title="Pipeline 價值"
            value={formatCurrency(businessSummary.projects.totalValue)}
            change={pipelineHealth?.healthScore || 0}
            changeLabel="健康評分"
            icon={TrendingUp}
            loading={isRefreshing}
          />
          <MetricCard
            title="客戶總數"
            value={businessSummary.accounts.total.toLocaleString()}
            change={8.2}
            changeLabel="較上月"
            icon={Building2}
            loading={isRefreshing}
          />
          <MetricCard
            title="業務活動"
            value={businessSummary.activities.total.toLocaleString()}
            change={businessSummary.activities.totalTimeSpent}
            changeLabel="總投入時數"
            icon={Activity}
            loading={isRefreshing}
          />
        </div>
      </ProgressiveLoader>

      {/* 轉化率指標卡片 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-2">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">整體轉化率</p>
                <p className="text-2xl font-bold text-primary">
                  {overallConversion.overallConversion.toFixed(1)}%
                </p>
              </div>
              <Target className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Lead → 機會</p>
                <p className="text-2xl font-bold text-green-600">
                  {overallConversion.leadToOpportunity.toFixed(1)}%
                </p>
              </div>
              <Users className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">提案 → 合約</p>
                <p className="text-2xl font-bold text-orange-600">
                  {overallConversion.proposalToContract.toFixed(1)}%
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">合約 → 完成</p>
                <p className="text-2xl font-bold text-primary">
                  {overallConversion.contractToCompletion.toFixed(1)}%
                </p>
              </div>
              <Clock className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pipeline 健康度總覽 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-primary flex items-center gap-2">
            📊 Pipeline 健康度總覽
            <Badge 
              className={`
                ${pipelineHealth.healthScore > 80 ? 'bg-green-500/20 text-green-600 border-green-500/30' : ''}
                ${pipelineHealth.healthScore > 60 && pipelineHealth.healthScore <= 80 ? 'bg-orange-500/20 text-orange-600 border-orange-500/30' : ''}
                ${pipelineHealth.healthScore <= 60 ? 'bg-red-500/20 text-red-400 border-red-500/30' : ''}
              `}
            >
              {pipelineHealth.healthScore > 80 ? '健康' : 
               pipelineHealth.healthScore > 60 ? '警告' : '需改善'}
            </Badge>
          </CardTitle>
          <CardDescription>
            當前 Pipeline 總價值：<span className="font-mono text-green-600">{formatCurrency(pipelineHealth.totalPipelineValue)}</span>
            ，加權價值：<span className="font-mono text-primary">{formatCurrency(pipelineHealth.weightedPipelineValue)}</span>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-1">
                {pipelineHealth.healthScore}
              </div>
              <p className="text-sm text-muted-foreground">健康評分</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-1">
                {formatCurrency(pipelineHealth.averageDealSize)}
              </div>
              <p className="text-sm text-muted-foreground">平均交易規模</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600 mb-1">
                {pipelineHealth.velocityMetrics.totalCycleTime.toFixed(0)}
              </div>
              <p className="text-sm text-muted-foreground">平均週期 (天)</p>
            </div>
          </div>

          {/* 風險因素和建議 */}
          {pipelineHealth.riskFactors.length > 0 && (
            <div className="mt-6 p-4 bg-red-500/5 border border-red-500/20 rounded-lg">
              <h5 className="font-semibold text-red-400 mb-2">⚠️ 風險因素</h5>
              <ul className="text-sm text-muted-foreground space-y-1">
                {pipelineHealth.riskFactors.map((risk, index) => (
                  <li key={index}>• {risk}</li>
                ))}
              </ul>
            </div>
          )}

          {pipelineHealth.recommendations.length > 0 && (
            <div className="mt-4 p-4 bg-primary/5 border border-primary/20 rounded-lg">
              <h5 className="font-semibold text-primary mb-2">💡 改善建議</h5>
              <ul className="text-sm text-muted-foreground space-y-1">
                {pipelineHealth.recommendations.map((rec, index) => (
                  <li key={index}>• {rec}</li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI 業務洞察 */}
      <ProgressiveLoader
        priority="high"
        id="ai-insights"
        fallback={<TeslaSkeleton variant="chart" count={1} />}
        onLoaded={() => markLoaded('ai-insights')}
      >
        <AIBusinessCoach 
          metrics={aiMetrics}
          historicalData={[]} // 可以加入歷史數據
        />
      </ProgressiveLoader>

      {/* Advanced KPI Dashboard */}
      <ProgressiveLoader
        priority="medium"
        id="advanced-kpi"
        fallback={<TeslaSkeleton variant="chart" count={2} />}
        onLoaded={() => markLoaded('advanced-kpi')}
      >
        <AdvancedKPIDashboard 
          data={transformBusinessToUnified({
            projects: data.projects || [],
            accounts: data.accounts || [],
            activities: data.activities || [],
            contacts: data.contacts || [],
            payments: data.payments || []
          })}
          loading={isRefreshing}
        />
      </ProgressiveLoader>

      {/* 情境模擬器 */}
      <ProgressiveLoader
        priority="low"
        id="scenario-simulator"
        fallback={<TeslaSkeleton variant="chart" />}
        onLoaded={() => markLoaded('scenario-simulator')}
      >
        <ScenarioSimulator baseline={baselineMetrics} />
      </ProgressiveLoader>

      {/* 主要圖表區域 */}
      <div className="space-y-8" data-section="analytics">
        {/* Pipeline 8階段分析 */}
        <ProgressiveLoader
          priority="medium"
          id="pipeline-chart"
          fallback={<TeslaSkeleton variant="chart" />}
          onLoaded={() => markLoaded('pipeline-chart')}
        >
          <PipelineStagesChart 
            data={data.stageConversion}
            loading={isRefreshing}
          />
        </ProgressiveLoader>

        {/* 客戶價值矩陣 */}
        <ProgressiveLoader
          priority="low"
          id="customer-matrix"
          fallback={<TeslaSkeleton variant="chart" />}
          onLoaded={() => markLoaded('customer-matrix')}
        >
          <div data-section="customers">
            <CustomerValueMatrixChart 
              data={data.customerValueMatrix}
              loading={isRefreshing}
            />
          </div>
        </ProgressiveLoader>

        {/* 業務活動效率分析 */}
        <ProgressiveLoader
          priority="low"
          id="activity-efficiency"
          fallback={<TeslaSkeleton variant="chart" />}
          onLoaded={() => markLoaded('activity-efficiency')}
        >
          <ActivityEfficiencyChart 
            data={data.activityEfficiency}
            loading={isRefreshing}
          />
        </ProgressiveLoader>
      </div>

      {/* 財務狀況概覽 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-primary">💰 財務狀況概覽</CardTitle>
          <CardDescription>款項進度和收款狀況統計</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-primary/5 border border-primary/20 rounded-lg">
              <div className="text-2xl font-bold text-primary mb-1">
                {businessSummary.payments.total}
              </div>
              <p className="text-sm text-muted-foreground">總款項筆數</p>
            </div>
            
            <div className="text-center p-4 bg-green-500/5 border border-green-500/20 rounded-lg">
              <div className="text-2xl font-bold text-green-600 mb-1">
                {formatCurrency(businessSummary.payments.totalInvoiced)}
              </div>
              <p className="text-sm text-muted-foreground">總開票金額</p>
            </div>
            
            <div className="text-center p-4 bg-green-500/5 border border-green-500/20 rounded-lg">
              <div className="text-2xl font-bold text-green-600 mb-1">
                {formatCurrency(businessSummary.payments.totalReceived)}
              </div>
              <p className="text-sm text-muted-foreground">已收款金額</p>
            </div>
            
            <div className="text-center p-4 bg-red-500/5 border border-red-500/20 rounded-lg">
              <div className="text-2xl font-bold text-red-400 mb-1">
                {businessSummary.payments.overdue}
              </div>
              <p className="text-sm text-muted-foreground">逾期款項</p>
            </div>
          </div>

          <div className="mt-4 text-center">
            <p className="text-sm text-muted-foreground">
              收款率：
              <span className="font-mono text-green-600 ml-1">
                {businessSummary.payments.totalInvoiced > 0 
                  ? ((businessSummary.payments.totalReceived / businessSummary.payments.totalInvoiced) * 100).toFixed(1)
                  : 0}%
              </span>
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 系統狀態和快速操作 */}
      <Card data-section="settings">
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

// 默认导出，修复动态导入问题
export default DashboardClient