'use client'

/**
 * Customer Value Matrix Chart - 客戶價值矩陣圖 (Simplified)
 * 2x2 矩陣分析：價值 vs 機會
 */

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Users, DollarSign, TrendingUp, Star, AlertCircle, Eye, Zap } from 'lucide-react'
import { BusinessAnalyticsEngine, CustomerValueMatrix } from '@/lib/kpi/business-analytics'
import { ProcessedProject, ProcessedAccount, ProcessedActivity, CustomerSegment } from '@/lib/business-data/etl-processor'

interface CustomerValueMatrixChartProps {
  projects: ProcessedProject[]
  accounts: ProcessedAccount[]
  activities: ProcessedActivity[]
  loading?: boolean
  className?: string
}

export function CustomerValueMatrixChart({ 
  projects, 
  accounts, 
  activities, 
  loading = false,
  className 
}: CustomerValueMatrixChartProps) {
  const analytics = React.useMemo(() => {
    if (!accounts.length) return null
    const engine = new BusinessAnalyticsEngine()
    return engine.analyzeCustomerValueMatrix(accounts)
  }, [accounts])

  if (loading) {
    return (
      <Card className={`tesla-card ${className}`}>
        <CardContent className="p-6">
          <div className="h-96 bg-gray-900/20 rounded-lg animate-pulse" />
        </CardContent>
      </Card>
    )
  }

  if (!analytics) {
    return (
      <Card className={`tesla-card ${className}`}>
        <CardContent className="p-6">
          <p className="text-gray-400 text-center">無法載入客戶矩陣數據</p>
        </CardContent>
      </Card>
    )
  }

  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`
    }
    if (value >= 1000) {
      return `$${(value / 1000).toFixed(0)}K`
    }
    return `$${value.toFixed(0)}`
  }

  return (
    <Card className={`tesla-card tesla-card-glow ${className}`}>
      <CardHeader>
        <CardTitle className="text-tesla-blue flex items-center gap-2">
          <Users className="w-5 h-5" />
          客戶價值矩陣分析
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 矩陣圖 */}
        <div className="grid grid-cols-2 gap-4 h-80">
          {/* 左上：發展客戶 */}
          <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-blue-400" />
              <span className="font-semibold text-blue-400">發展客戶</span>
            </div>
            <div className="text-xs text-gray-400 mb-3">低價值 • 高機會</div>
            <div className="space-y-1 text-sm">
              <div>客戶數: {analytics.segments.development.count}</div>
              <div>總價值: {formatCurrency(analytics.segments.development.totalValue)}</div>
              <div>轉化率: {analytics.segments.development.conversionRate.toFixed(1)}%</div>
            </div>
          </div>

          {/* 右上：策略客戶 */}
          <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Star className="w-4 h-4 text-green-400" />
              <span className="font-semibold text-green-400">策略客戶</span>
            </div>
            <div className="text-xs text-gray-400 mb-3">高價值 • 高機會</div>
            <div className="space-y-1 text-sm">
              <div>客戶數: {analytics.segments.strategic.count}</div>
              <div>總價值: {formatCurrency(analytics.segments.strategic.totalValue)}</div>
              <div>轉化率: {analytics.segments.strategic.conversionRate.toFixed(1)}%</div>
            </div>
          </div>

          {/* 左下：監控客戶 */}
          <div className="p-4 bg-gray-500/10 border border-gray-500/20 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Eye className="w-4 h-4 text-gray-400" />
              <span className="font-semibold text-gray-400">監控客戶</span>
            </div>
            <div className="text-xs text-gray-400 mb-3">低價值 • 低機會</div>
            <div className="space-y-1 text-sm">
              <div>客戶數: {analytics.segments.monitor.count}</div>
              <div>總價值: {formatCurrency(analytics.segments.monitor.totalValue)}</div>
              <div>轉化率: {analytics.segments.monitor.conversionRate.toFixed(1)}%</div>
            </div>
          </div>

          {/* 右下：維護客戶 */}
          <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-yellow-400" />
              <span className="font-semibold text-yellow-400">維護客戶</span>
            </div>
            <div className="text-xs text-gray-400 mb-3">高價值 • 低機會</div>
            <div className="space-y-1 text-sm">
              <div>客戶數: {analytics.segments.maintain.count}</div>
              <div>總價值: {formatCurrency(analytics.segments.maintain.totalValue)}</div>
              <div>轉化率: {analytics.segments.maintain.conversionRate.toFixed(1)}%</div>
            </div>
          </div>
        </div>

        {/* 策略建議 */}
        <div className="space-y-4">
          <h4 className="text-lg font-semibold text-white flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-tesla-orange" />
            策略建議
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analytics.recommendations.map((recommendation, index) => (
              <div key={index} className="p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
                <div className="text-sm text-gray-300">
                  • {recommendation}
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}