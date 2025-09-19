'use client'

/**
 * KPI Overview Chart - 核心 KPI 總覽組件
 * 展示關鍵業務指標的綜合儀表板
 */

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TeslaMetricCard } from '@/components/ui/tesla-metric-card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { TrendingUp, TrendingDown, Target, DollarSign, Users, Activity } from 'lucide-react'
import { CoreKPIs, BusinessAnalyticsEngine } from '@/lib/kpi/business-analytics'
import { ProcessedProject, ProcessedAccount, ProcessedActivity } from '@/lib/business-data/etl-processor'

interface KPIOverviewChartProps {
  projects: ProcessedProject[]
  accounts: ProcessedAccount[]
  activities: ProcessedActivity[]
  loading?: boolean
  className?: string
}

export function KPIOverviewChart({ 
  projects, 
  accounts, 
  activities, 
  loading = false,
  className 
}: KPIOverviewChartProps) {
  const analytics = React.useMemo(() => {
    if (!projects.length) return null
    const engine = new BusinessAnalyticsEngine()
    return engine.calculateCoreKPIs(projects, accounts, activities)
  }, [projects, accounts, activities])

  if (loading) {
    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 ${className}`}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-32 bg-gray-900/20 rounded-lg animate-pulse" />
        ))}
      </div>
    )
  }

  if (!analytics) {
    return (
      <Card className="tesla-card">
        <CardContent className="p-6">
          <p className="text-gray-400 text-center">無法載入 KPI 資料</p>
        </CardContent>
      </Card>
    )
  }

  const getTrendIcon = (value: number, threshold: number = 50) => {
    return value >= threshold ? TrendingUp : TrendingDown
  }

  const getTrendColor = (value: number, threshold: number = 50) => {
    return value >= threshold ? 'text-green-400' : 'text-red-400'
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* 核心轉化指標 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <TeslaMetricCard
          title="整體轉化率"
          value={analytics.conversionMetrics.overallConversion}
          unit="%"
          icon={Target}
          trend={{
            value: analytics.conversionMetrics.overallConversion > 15 ? 8.2 : -3.1,
            isPositive: analytics.conversionMetrics.overallConversion > 15
          }}
          variant="primary"
        />
        
        <TeslaMetricCard
          title="Lead → 機會"
          value={analytics.conversionMetrics.leadToOpportunity}
          unit="%"
          icon={Users}
          trend={{
            value: analytics.conversionMetrics.leadToOpportunity > 30 ? 12.4 : -5.7,
            isPositive: analytics.conversionMetrics.leadToOpportunity > 30
          }}
          variant="secondary"
        />
        
        <TeslaMetricCard
          title="提案 → 合約"
          value={analytics.conversionMetrics.proposalToContract}
          unit="%"
          icon={DollarSign}
          trend={{
            value: analytics.conversionMetrics.proposalToContract > 40 ? 15.8 : -8.2,
            isPositive: analytics.conversionMetrics.proposalToContract > 40
          }}
          variant="success"
        />
        
        <TeslaMetricCard
          title="Pipeline 速度"
          value={analytics.efficiencyMetrics.velocityScore}
          unit="分"
          icon={Activity}
          trend={{
            value: analytics.efficiencyMetrics.velocityScore > 70 ? 6.3 : -4.1,
            isPositive: analytics.efficiencyMetrics.velocityScore > 70
          }}
          variant="accent"
        />
      </div>

      {/* 效率與價值指標 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="tesla-card tesla-card-glow">
          <CardHeader>
            <CardTitle className="text-tesla-blue flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Pipeline 價值分析
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-300">總Pipeline 價值</span>
              <span className="text-2xl font-bold text-white">
                ${(analytics.valueMetrics.totalPipelineValue / 1000000).toFixed(1)}M
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-300">加權價值</span>
              <span className="text-xl font-semibold text-tesla-blue">
                ${(analytics.valueMetrics.weightedPipelineValue / 1000000).toFixed(1)}M
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-300">平均交易規模</span>
              <span className="text-lg font-medium text-green-400">
                ${(analytics.efficiencyMetrics.averageDealSize / 1000000).toFixed(2)}M
              </span>
            </div>
            <Progress 
              value={(analytics.valueMetrics.weightedPipelineValue / analytics.valueMetrics.totalPipelineValue) * 100} 
              className="h-2"
            />
          </CardContent>
        </Card>

        <Card className="tesla-card tesla-card-glow">
          <CardHeader>
            <CardTitle className="text-tesla-orange flex items-center gap-2">
              <Activity className="w-5 h-5" />
              營運效率指標
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-300">平均銷售週期</span>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-white">
                  {Math.round(analytics.efficiencyMetrics.averageCycleTime)}
                </span>
                <span className="text-gray-400">天</span>
                <Badge variant={analytics.efficiencyMetrics.averageCycleTime < 60 ? 'default' : 'destructive'}>
                  {analytics.efficiencyMetrics.averageCycleTime < 60 ? '優秀' : '需改善'}
                </Badge>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-300">活動效率</span>
              <span className="text-xl font-semibold text-tesla-orange">
                ${(analytics.efficiencyMetrics.activityEfficiency / 1000).toFixed(1)}K/小時
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-300">客戶生命週期價值</span>
              <span className="text-lg font-medium text-purple-400">
                ${(analytics.valueMetrics.customerLifetimeValue / 1000000).toFixed(1)}M
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 健康度指標 */}
      <Card className="tesla-card tesla-card-glow">
        <CardHeader>
          <CardTitle className="text-green-400 flex items-center gap-2">
            <Target className="w-5 h-5" />
            Pipeline 健康度監控
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400 mb-2">
                {analytics.healthMetrics.pipelineHealthScore}
              </div>
              <div className="text-sm text-gray-400">健康評分</div>
              <Progress 
                value={analytics.healthMetrics.pipelineHealthScore} 
                className="mt-2 h-2"
              />
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400 mb-2">
                {analytics.healthMetrics.customerSatisfactionNPS}
              </div>
              <div className="text-sm text-gray-400">客戶滿意度 NPS</div>
              <Badge variant={analytics.healthMetrics.customerSatisfactionNPS > 0 ? 'default' : 'destructive'} className="mt-2">
                {analytics.healthMetrics.customerSatisfactionNPS > 50 ? '優秀' : 
                 analytics.healthMetrics.customerSatisfactionNPS > 0 ? '良好' : '需改善'}
              </Badge>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-400 mb-2">
                {analytics.healthMetrics.retentionRate.toFixed(1)}%
              </div>
              <div className="text-sm text-gray-400">客戶保留率</div>
              <Progress 
                value={analytics.healthMetrics.retentionRate} 
                className="mt-2 h-2"
              />
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-red-400 mb-2">
                {analytics.healthMetrics.churnRate.toFixed(1)}%
              </div>
              <div className="text-sm text-gray-400">流失率</div>
              <Progress 
                value={100 - analytics.healthMetrics.churnRate} 
                className="mt-2 h-2"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default KPIOverviewChart;