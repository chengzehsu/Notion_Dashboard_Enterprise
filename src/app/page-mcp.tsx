'use client'

import { DashboardHeader } from '@/components/dashboard/dashboard-header'
import { MetricCard } from '@/components/dashboard/metric-card'
import { LoadingSkeleton } from '@/components/dashboard/loading-skeleton'
import { DashboardError } from '@/components/dashboard/error-state'
import { RealTimeIndicator } from '@/components/dashboard/real-time-indicator'
import { MCPStatusIndicator } from '@/components/dashboard/mcp-status-indicator'
import { SalesFunnelChart } from '@/components/charts/sales-funnel-chart'
import { RevenueTrendChart } from '@/components/charts/revenue-trend-chart'
import { TeamPerformanceChart } from '@/components/charts/team-performance-chart'
import { KPIOverviewChart } from '@/components/charts/kpi-overview-chart'
import { useMCPDashboardData } from '@/hooks/use-mcp-dashboard-data'
import { 
  TrendingUp, 
  Users, 
  Target, 
  DollarSign,
} from 'lucide-react'
import { DashboardDataProcessor } from '@/lib/dashboard-data'

export default function MCPDashboard() {
  const {
    data,
    loading,
    error,
    lastUpdated,
    isRefreshing,
    refresh: handleRefresh,
    clearError,
    isMCPAvailable
  } = useMCPDashboardData({
    autoRefreshInterval: 30000, // 30 seconds
    fallbackToDirectAPI: true, // 啟用 fallback
    onError: (error) => {
      console.error('MCP Dashboard error:', error)
    },
    onDataUpdate: (data) => {
      console.log('MCP Dashboard data updated:', {
        sales: data.sales.length,
        tasks: data.tasks.length,
        deals: data.deals.length,
        source: isMCPAvailable ? 'MCP' : 'Direct API'
      })
    }
  })

  if (loading && !data) {
    return (
      <div className="container mx-auto py-10">
        <LoadingSkeleton />
      </div>
    )
  }

  if (error && !data) {
    return <DashboardError error={error} onRetry={handleRefresh} />
  }

  if (!data) {
    return null
  }

  // 處理數據
  const dataProcessor = new DashboardDataProcessor(data.sales, data.tasks, data.deals)
  const metrics = dataProcessor.getMetrics()
  const salesStageData = dataProcessor.getSalesStageData()
  const teamPerformance = dataProcessor.getTeamPerformance()
  const monthlyRevenue = dataProcessor.getMonthlyRevenue()

  return (
    <div className="container mx-auto py-10 space-y-8">
      <div className="space-y-4">
        <DashboardHeader
          title="業務總監儀表板"
          subtitle={isMCPAvailable ? '透過 MCP 高效連接 Notion' : '使用傳統 API 連接 Notion'}
          lastUpdated={lastUpdated}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
        />
        
        {/* 連接狀態指示器 */}
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <RealTimeIndicator
              isConnected={!error}
              isRefreshing={isRefreshing}
              lastUpdated={lastUpdated}
            />
            
            <div className="w-px h-4 bg-border" />
            
            <MCPStatusIndicator 
              isMCPAvailable={isMCPAvailable}
            />
          </div>
          
          {error && data && (
            <div className="flex items-center space-x-2 text-sm">
              <span className="text-amber-600">資料可能不是最新的</span>
              <button
                onClick={clearError}
                className="text-xs text-muted-foreground hover:text-foreground underline"
              >
                忽略
              </button>
            </div>
          )}
        </div>

        {/* MCP 效能提示 */}
        {isMCPAvailable && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-start space-x-2">
              <div className="flex-shrink-0">
                <div className="h-2 w-2 bg-blue-500 rounded-full mt-2"></div>
              </div>
              <div>
                <p className="text-sm text-blue-800 font-medium">
                  🚀 MCP 模式已啟用
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  正在使用 Model Context Protocol 高效連接 Notion，享受更快的資料同步速度和更好的穩定性。
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 關鍵指標卡片 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="總銷售機會"
          value={metrics.totalSales.toLocaleString()}
          change={metrics.monthlyGrowth}
          changeLabel="較上月"
          icon={Target}
          loading={isRefreshing}
        />
        <MetricCard
          title="已完成任務"
          value={metrics.completedTasks.toLocaleString()}
          change={(metrics.taskCompletionRate * 100) - 80}
          changeLabel="較上月"
          icon={Users}
          loading={isRefreshing}
        />
        <MetricCard
          title="總營收"
          value={`NT$ ${metrics.totalRevenue.toLocaleString()}`}
          change={15.3}
          changeLabel="較上月"
          icon={DollarSign}
          loading={isRefreshing}
        />
        <MetricCard
          title="進行中交易"
          value={metrics.activeDeals.toLocaleString()}
          change={(metrics.conversionRate * 100) - 15}
          changeLabel="轉換率"
          icon={TrendingUp}
          loading={isRefreshing}
        />
      </div>

      {/* 圖表區域 */}
      <div className="grid gap-6 md:grid-cols-2">
        <SalesFunnelChart 
          data={salesStageData}
          loading={isRefreshing}
        />
        
        <KPIOverviewChart 
          projects={[]}
          accounts={[]}
          activities={[]}
          loading={isRefreshing}
        />
        
        <TeamPerformanceChart 
          data={teamPerformance}
          loading={isRefreshing}
        />
        
        <RevenueTrendChart 
          data={monthlyRevenue}
          loading={isRefreshing}
        />
      </div>

      {/* 開發模式資訊 */}
      {process.env.NODE_ENV === 'development' && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-xs text-gray-600">
          <h4 className="font-medium mb-2">開發模式資訊</h4>
          <div className="space-y-1">
            <div>MCP 狀態: {isMCPAvailable ? '✅ 可用' : '❌ 不可用'}</div>
            <div>資料來源: {isMCPAvailable ? 'MCP Protocol' : 'Direct Notion API'}</div>
            <div>最後更新: {lastUpdated}</div>
            <div>快取狀態: {error ? '❌ 錯誤' : '✅ 正常'}</div>
          </div>
        </div>
      )}
    </div>
  )
}