/**
 * Phase 2.1: Standalone KPI Cards Component
 * Extracted from DashboardClient for better modularity
 */

'use client'

import { MetricCard } from '@/components/dashboard/metric-card'
import { Card, CardContent } from '@/components/ui/card'
import { 
  TrendingUp, 
  Users, 
  Target, 
  DollarSign,
  Building2,
  Activity,
  Briefcase,
  Clock
} from 'lucide-react'
import { formatCurrency } from '@/lib/dashboard-data'

interface BusinessSummary {
  projects: { total: number; totalValue: number }
  accounts: { total: number }
  activities: { total: number; totalTimeSpent: number }
  payments: { total: number; totalInvoiced: number; totalReceived: number; overdue: number }
}

interface ConversionMetrics {
  overallConversion: number
  leadToOpportunity: number
  proposalToContract: number
  contractToCompletion: number
}

interface PipelineHealth {
  healthScore: number
}

interface KPICardsProps {
  businessSummary: BusinessSummary
  conversionMetrics: ConversionMetrics
  pipelineHealth?: PipelineHealth
  isRefreshing?: boolean
}

export function KPICards({ 
  businessSummary, 
  conversionMetrics, 
  pipelineHealth,
  isRefreshing = false 
}: KPICardsProps) {
  return (
    <>
      {/* 核心業務指標總覽 */}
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

      {/* 轉化率指標卡片 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-2">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">整體轉化率</p>
                <p className="text-2xl font-bold text-primary">
                  {conversionMetrics.overallConversion.toFixed(1)}%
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
                  {conversionMetrics.leadToOpportunity.toFixed(1)}%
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
                  {conversionMetrics.proposalToContract.toFixed(1)}%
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
                  {conversionMetrics.contractToCompletion.toFixed(1)}%
                </p>
              </div>
              <Clock className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}