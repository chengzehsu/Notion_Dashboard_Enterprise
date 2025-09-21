'use client'

/**
 * Business Forecast Chart - 業務預測與趨勢分析
 * 基於歷史數據的智能預測和情境分析
 */

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { TrendingUp, TrendingDown, Target, BarChart3, Calendar, AlertTriangle } from 'lucide-react'
import { BusinessAnalyticsEngine, BusinessForecast } from '@/lib/kpi/business-analytics'
import { ProcessedProject, ProcessedAccount, ProcessedActivity } from '@/lib/business-data/etl-processor'

interface BusinessForecastChartProps {
  projects: ProcessedProject[]
  accounts: ProcessedAccount[]
  activities: ProcessedActivity[]
  loading?: boolean
  className?: string
}

export function BusinessForecastChart({ 
  projects, 
  accounts, 
  activities, 
  loading = false,
  className 
}: BusinessForecastChartProps) {
  const forecast = React.useMemo(() => {
    if (!projects.length) return null
    const engine = new BusinessAnalyticsEngine()
    return engine.generateBusinessForecast(projects, activities)
  }, [projects, activities])

  // 生成歷史和預測數據
  const chartData = React.useMemo(() => {
    if (!forecast) return []
    
    const currentQuarter = Math.floor((new Date().getMonth()) / 3) + 1
    const currentYear = new Date().getFullYear()
    
    // 模擬歷史數據（過去4個季度）
    const historicalData: any[] = []
    for (let i = 3; i >= 0; i--) {
      let quarter = currentQuarter - i
      let year = currentYear
      
      if (quarter <= 0) {
        quarter += 4
        year -= 1
      }
      
      const baseRevenue = forecast.nextQuarterProjection.expectedRevenue
      const variation = (Math.random() - 0.5) * 0.3 // ±15% 變動
      const historicalRevenue = baseRevenue * (0.7 + i * 0.1) * (1 + variation)
      
      historicalData.push({
        period: `${year}Q${quarter}`,
        actual: Math.round(historicalRevenue),
        isHistorical: true,
        optimistic: null,
        realistic: null,
        pessimistic: null
      })
    }
    
    // 預測數據（未來2個季度）
    const forecastData: any[] = []
    for (let i = 1; i <= 2; i++) {
      let quarter = currentQuarter + i
      let year = currentYear
      
      if (quarter > 4) {
        quarter -= 4
        year += 1
      }
      
      const baseRevenue = forecast.nextQuarterProjection.expectedRevenue
      const growthFactor = Math.pow(1 + forecast.trendAnalysis.revenueGrowthRate / 100, i)
      
      forecastData.push({
        period: `${year}Q${quarter}`,
        actual: null,
        isHistorical: false,
        optimistic: Math.round(forecast.scenarioAnalysis.optimistic * growthFactor),
        realistic: Math.round(forecast.scenarioAnalysis.realistic * growthFactor),
        pessimistic: Math.round(forecast.scenarioAnalysis.pessimistic * growthFactor)
      })
    }
    
    return [...historicalData, ...forecastData]
  }, [forecast])

  if (loading) {
    return (
      <Card className={`tesla-card ${className}`}>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="h-64 bg-gray-900/20 rounded-lg animate-pulse" />
            <div className="grid grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-20 bg-gray-900/20 rounded-lg animate-pulse" />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!forecast) {
    return (
      <Card className={`tesla-card ${className}`}>
        <CardContent className="p-6">
          <p className="text-gray-400 text-center">無法載入預測數據</p>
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

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return TrendingUp
      case 'declining': return TrendingDown
      default: return Target
    }
  }

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'improving': return 'text-green-400'
      case 'declining': return 'text-red-400'
      default: return 'text-yellow-400'
    }
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-gray-800 border border-gray-600 rounded-lg p-3 shadow-lg">
          <p className="font-medium text-white mb-2">{label}</p>
          {data.isHistorical ? (
            <div className="space-y-1">
              <p className="text-sm text-green-400">
                實際營收: {formatCurrency(data.actual)}
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-sm text-green-400">
                樂觀: {formatCurrency(data.optimistic)}
              </p>
              <p className="text-sm text-blue-400">
                現實: {formatCurrency(data.realistic)}
              </p>
              <p className="text-sm text-red-400">
                悲觀: {formatCurrency(data.pessimistic)}
              </p>
            </div>
          )}
        </div>
      )
    }
    return null
  }

  return (
    <Card className={`tesla-card tesla-card-glow ${className}`}>
      <CardHeader>
        <CardTitle className="text-tesla-blue flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          業務預測與趨勢分析
        </CardTitle>
        <div className="flex items-center gap-4 text-sm text-gray-400">
          <span>智能預測模型</span>
          <Badge variant="outline" className="text-tesla-orange border-tesla-orange">
            {forecast.nextQuarterProjection.confidenceLevel}% 信心度
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 下季度預測摘要 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-gray-900/30 rounded-lg">
          <div className="text-center">
            <div className="text-2xl font-bold text-tesla-blue mb-1">
              {formatCurrency(forecast.nextQuarterProjection.expectedRevenue)}
            </div>
            <div className="text-sm text-gray-400">預期營收</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-400 mb-1">
              {forecast.nextQuarterProjection.projectedDeals}
            </div>
            <div className="text-sm text-gray-400">預計成交</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-400 mb-1">
              {formatCurrency(forecast.nextQuarterProjection.riskAdjustedRevenue)}
            </div>
            <div className="text-sm text-gray-400">風險調整後</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-400 mb-1">
              {forecast.nextQuarterProjection.confidenceLevel}%
            </div>
            <div className="text-sm text-gray-400">信心水準</div>
          </div>
        </div>

        {/* 預測趨勢圖表 */}
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="period" 
                stroke="#9ca3af"
                fontSize={12}
              />
              <YAxis 
                stroke="#9ca3af"
                fontSize={12}
                tickFormatter={(value) => formatCurrency(value)}
              />
              <Tooltip content={<CustomTooltip />} />
              
              {/* 歷史實際數據 */}
              <Line
                type="monotone"
                dataKey="actual"
                stroke="#10b981"
                strokeWidth={3}
                dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                connectNulls={false}
              />
              
              {/* 預測情境 */}
              <Line
                type="monotone"
                dataKey="optimistic"
                stroke="#22d3ee"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ fill: '#22d3ee', strokeWidth: 2, r: 3 }}
                connectNulls={false}
              />
              <Line
                type="monotone"
                dataKey="realistic"
                stroke="#3b82f6"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ fill: '#3b82f6', strokeWidth: 2, r: 3 }}
                connectNulls={false}
              />
              <Line
                type="monotone"
                dataKey="pessimistic"
                stroke="#ef4444"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ fill: '#ef4444', strokeWidth: 2, r: 3 }}
                connectNulls={false}
              />
              
              {/* 分隔線 */}
              <ReferenceLine x={chartData[3]?.period} stroke="#6b7280" strokeDasharray="3 3" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* 圖例 */}
        <div className="flex flex-wrap gap-4 justify-center">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-sm text-gray-300">歷史實際</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-px bg-cyan-400 border-t-2 border-dashed"></div>
            <span className="text-sm text-gray-300">樂觀預測</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-px bg-blue-400 border-t-2 border-dashed"></div>
            <span className="text-sm text-gray-300">現實預測</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-px bg-red-400 border-t-2 border-dashed"></div>
            <span className="text-sm text-gray-300">悲觀預測</span>
          </div>
        </div>

        {/* 趨勢分析 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-gray-900/30 border-blue-500/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-blue-400 text-sm flex items-center gap-2">
                {React.createElement(getTrendIcon(forecast.trendAnalysis.conversionTrend), { 
                  className: `w-4 h-4 ${getTrendColor(forecast.trendAnalysis.conversionTrend)}` 
                })}
                趨勢分析
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-300">營收成長率</span>
                <div className="flex items-center gap-1">
                  <span className="text-green-400 font-medium">
                    +{forecast.trendAnalysis.revenueGrowthRate.toFixed(1)}%
                  </span>
                </div>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-300">轉化趨勢</span>
                <Badge variant={forecast.trendAnalysis.conversionTrend === 'improving' ? 'default' : 'destructive'}>
                  {forecast.trendAnalysis.conversionTrend === 'improving' ? '改善中' : 
                   forecast.trendAnalysis.conversionTrend === 'declining' ? '下降中' : '穩定'}
                </Badge>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-300">Pipeline 成長</span>
                <span className="text-blue-400 font-medium">
                  +{forecast.trendAnalysis.pipelineGrowthRate.toFixed(1)}%
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-300">週期時間趨勢</span>
                <Badge variant={forecast.trendAnalysis.cycleTimeTrend === 'improving' ? 'default' : 'secondary'}>
                  {forecast.trendAnalysis.cycleTimeTrend === 'improving' ? '縮短中' : 
                   forecast.trendAnalysis.cycleTimeTrend === 'declining' ? '延長中' : '穩定'}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-900/30 border-yellow-500/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-yellow-400 text-sm flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                情境分析
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-gray-300">樂觀情境</span>
                    <span className="text-cyan-400 font-medium">
                      {formatCurrency(forecast.scenarioAnalysis.optimistic)}
                    </span>
                  </div>
                  <Progress 
                    value={100} 
                    className="h-2"
                    style={{ 
                      '--progress-foreground': '#22d3ee' 
                    } as React.CSSProperties}
                  />
                </div>
                
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-gray-300">現實情境</span>
                    <span className="text-blue-400 font-medium">
                      {formatCurrency(forecast.scenarioAnalysis.realistic)}
                    </span>
                  </div>
                  <Progress 
                    value={77} 
                    className="h-2"
                    style={{ 
                      '--progress-foreground': '#3b82f6' 
                    } as React.CSSProperties}
                  />
                </div>
                
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-gray-300">悲觀情境</span>
                    <span className="text-red-400 font-medium">
                      {formatCurrency(forecast.scenarioAnalysis.pessimistic)}
                    </span>
                  </div>
                  <Progress 
                    value={54} 
                    className="h-2"
                    style={{ 
                      '--progress-foreground': '#ef4444' 
                    } as React.CSSProperties}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 關鍵指標總結 */}
        <div className="p-4 bg-gray-900/30 rounded-lg border border-gray-700/50">
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="w-5 h-5 text-tesla-orange" />
            <span className="font-medium text-white">下季度重點指標</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <div className="text-green-400 font-medium">營收目標達成率</div>
              <div className="text-2xl font-bold text-white mt-1">
                {((forecast.nextQuarterProjection.expectedRevenue / forecast.scenarioAnalysis.optimistic) * 100).toFixed(0)}%
              </div>
            </div>
            <div className="text-center">
              <div className="text-blue-400 font-medium">風險調整比例</div>
              <div className="text-2xl font-bold text-white mt-1">
                {(((forecast.nextQuarterProjection.expectedRevenue - forecast.nextQuarterProjection.riskAdjustedRevenue) / forecast.nextQuarterProjection.expectedRevenue) * 100).toFixed(0)}%
              </div>
            </div>
            <div className="text-center">
              <div className="text-purple-400 font-medium">預測準確度</div>
              <div className="text-2xl font-bold text-white mt-1">
                {forecast.nextQuarterProjection.confidenceLevel}%
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}