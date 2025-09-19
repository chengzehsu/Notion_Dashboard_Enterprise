'use client'

/**
 * Stage Conversion Chart - 8階段轉化漏斗圖
 * 基於《The Model》方法論的業務階段轉化分析
 */

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { AlertTriangle, TrendingUp, TrendingDown, Clock, Target } from 'lucide-react'
import { BusinessAnalyticsEngine, StageConversion } from '@/lib/kpi/business-analytics'
import { ProcessedProject, ProcessedAccount, ProcessedActivity, BusinessStage } from '@/lib/business-data/etl-processor'

interface StageConversionChartProps {
  projects: ProcessedProject[]
  accounts: ProcessedAccount[]
  activities: ProcessedActivity[]
  loading?: boolean
  className?: string
}

export function StageConversionChart({ 
  projects, 
  accounts, 
  activities, 
  loading = false,
  className 
}: StageConversionChartProps) {
  const analytics = React.useMemo(() => {
    if (!projects.length) return null
    const engine = new BusinessAnalyticsEngine()
    return engine.calculateCoreKPIs(projects, accounts, activities)
  }, [projects, accounts, activities])

  if (loading) {
    return (
      <Card className={`tesla-card ${className}`}>
        <CardContent className="p-6">
          <div className="space-y-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-16 bg-gray-900/20 rounded-lg animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!analytics) {
    return (
      <Card className={`tesla-card ${className}`}>
        <CardContent className="p-6">
          <p className="text-gray-400 text-center">無法載入轉化數據</p>
        </CardContent>
      </Card>
    )
  }

  const stageColors = {
    [BusinessStage.BD]: '#ef4444',           // 紅色
    [BusinessStage.FIRST_VISIT]: '#f97316',  // 橙色
    [BusinessStage.SITE_SURVEY]: '#eab308',  // 黃色
    [BusinessStage.PROPOSAL]: '#22d3ee',     // 青色
    [BusinessStage.QUOTATION]: '#3b82f6',    // 藍色
    [BusinessStage.NEGOTIATION]: '#8b5cf6',  // 紫色
    [BusinessStage.CONTRACT]: '#10b981',     // 綠色
    [BusinessStage.COMPLETION]: '#059669',   // 深綠色
  }

  const stageIcons = {
    [BusinessStage.BD]: '🔍',
    [BusinessStage.FIRST_VISIT]: '👋',
    [BusinessStage.SITE_SURVEY]: '🏗️',
    [BusinessStage.PROPOSAL]: '📊',
    [BusinessStage.QUOTATION]: '💰',
    [BusinessStage.NEGOTIATION]: '🤝',
    [BusinessStage.CONTRACT]: '📝',
    [BusinessStage.COMPLETION]: '✅',
  }

  const getRiskLevel = (conversion: StageConversion) => {
    if (conversion.bottleneckRisk === 'high') return 'high'
    if (conversion.bottleneckRisk === 'medium') return 'medium'
    return 'low'
  }

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high': return 'text-red-400'
      case 'medium': return 'text-yellow-400'
      default: return 'text-green-400'
    }
  }

  const getRiskBadgeVariant = (risk: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (risk) {
      case 'high': return 'destructive'
      case 'medium': return 'secondary'
      default: return 'default'
    }
  }

  return (
    <Card className={`tesla-card tesla-card-glow ${className}`}>
      <CardHeader>
        <CardTitle className="text-tesla-blue flex items-center gap-2">
          <Target className="w-5 h-5" />
          8階段業務轉化漏斗分析
        </CardTitle>
        <div className="flex items-center gap-4 text-sm text-gray-400">
          <span>基於《The Model》方法論</span>
          <Badge variant="outline" className="text-tesla-orange border-tesla-orange">
            轉化率優化
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 整體轉化率摘要 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-900/30 rounded-lg">
          <div className="text-center">
            <div className="text-2xl font-bold text-tesla-blue mb-1">
              {analytics.conversionMetrics.overallConversion.toFixed(1)}%
            </div>
            <div className="text-sm text-gray-400">整體轉化率</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-400 mb-1">
              {analytics.conversionMetrics.stageConversions.filter(s => s.bottleneckRisk === 'low').length}
            </div>
            <div className="text-sm text-gray-400">健康階段</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-400 mb-1">
              {analytics.conversionMetrics.stageConversions.filter(s => s.bottleneckRisk === 'high').length}
            </div>
            <div className="text-sm text-gray-400">瓶頸階段</div>
          </div>
        </div>

        {/* 階段轉化詳情 */}
        <div className="space-y-4">
          {analytics.conversionMetrics.stageConversions.map((conversion, index) => {
            const isLastStage = index === analytics.conversionMetrics.stageConversions.length - 1
            const stageColor = stageColors[conversion.fromStage]
            const riskLevel = getRiskLevel(conversion)
            
            return (
              <div key={`${conversion.fromStage}-${conversion.toStage}`} className="relative">
                {/* 階段卡片 */}
                <div className="flex items-center gap-4 p-4 bg-gray-800/50 rounded-lg border border-gray-700/50 hover:border-gray-600/50 transition-colors">
                  {/* 階段信息 */}
                  <div className="flex items-center gap-3 flex-1">
                    <div 
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold"
                      style={{ backgroundColor: stageColor }}
                    >
                      {stageIcons[conversion.fromStage]}
                    </div>
                    <div>
                      <div className="font-medium text-white">
                        {conversion.fromStage}
                      </div>
                      <div className="text-sm text-gray-400">
                        {conversion.totalOpportunities} 個機會
                      </div>
                    </div>
                  </div>

                  {/* 轉化率 */}
                  <div className="text-center min-w-[100px]">
                    <div className="text-2xl font-bold text-white mb-1">
                      {conversion.conversionRate.toFixed(1)}%
                    </div>
                    <div className="text-xs text-gray-400">轉化率</div>
                  </div>

                  {/* 平均停留時間 */}
                  <div className="text-center min-w-[80px]">
                    <div className="flex items-center gap-1 text-gray-300">
                      <Clock className="w-4 h-4" />
                      <span className="font-medium">
                        {Math.round(conversion.averageTimeInStage)}天
                      </span>
                    </div>
                    <div className="text-xs text-gray-400">平均停留</div>
                  </div>

                  {/* 風險等級 */}
                  <div className="text-center min-w-[80px]">
                    <Badge variant={getRiskBadgeVariant(riskLevel)} className="mb-1">
                      {riskLevel === 'high' ? '高風險' : riskLevel === 'medium' ? '中風險' : '低風險'}
                    </Badge>
                    {riskLevel === 'high' && (
                      <div className="flex items-center justify-center">
                        <AlertTriangle className="w-4 h-4 text-red-400" />
                      </div>
                    )}
                  </div>

                  {/* 趨勢指標 */}
                  <div className="text-center min-w-[60px]">
                    {conversion.conversionRate > 50 ? (
                      <TrendingUp className="w-5 h-5 text-green-400 mx-auto" />
                    ) : (
                      <TrendingDown className="w-5 h-5 text-red-400 mx-auto" />
                    )}
                  </div>
                </div>

                {/* 轉化進度條 */}
                <div className="mt-2 mx-4">
                  <Progress 
                    value={conversion.conversionRate} 
                    className="h-2"
                    style={{ 
                      '--progress-foreground': stageColor 
                    } as React.CSSProperties}
                  />
                </div>

                {/* 連接箭頭 */}
                {!isLastStage && (
                  <div className="flex justify-center py-2">
                    <div className="w-0 h-0 border-l-[8px] border-r-[8px] border-t-[12px] border-l-transparent border-r-transparent border-t-gray-600"></div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* 關鍵洞察 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <Card className="bg-gray-900/30 border-yellow-500/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-yellow-400 text-sm flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                瓶頸分析
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {analytics.conversionMetrics.stageConversions
                .filter(s => s.bottleneckRisk === 'high')
                .map(stage => (
                  <div key={stage.fromStage} className="text-sm text-gray-300">
                    • {stage.fromStage}: {stage.conversionRate.toFixed(1)}% 轉化率
                  </div>
                ))}
              {analytics.conversionMetrics.stageConversions.filter(s => s.bottleneckRisk === 'high').length === 0 && (
                <div className="text-sm text-green-400">✓ 無明顯瓶頸階段</div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-gray-900/30 border-green-500/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-green-400 text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                優化建議
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="text-sm text-gray-300">
                • 優化轉化率最低的前2個階段
              </div>
              <div className="text-sm text-gray-300">
                • 縮短平均停留時間超過45天的階段
              </div>
              <div className="text-sm text-gray-300">
                • 標準化高轉化率階段的成功模式
              </div>
            </CardContent>
          </Card>
        </div>
      </CardContent>
    </Card>
  )
}