/**
 * Phase 2.1: Standalone Charts Section Component
 * Phase 2.2: Lazy-loaded heavy chart components
 */

'use client'

import dynamic from 'next/dynamic'

// Phase 2.2: Lazy load heavy chart components
const PipelineStagesChart = dynamic(() => import('@/components/charts/pipeline-stages-chart'), {
  ssr: false,
  loading: () => <div className="h-80 bg-gray-200 rounded animate-pulse" />
})

const CustomerValueMatrixChart = dynamic(() => import('@/components/charts/customer-value-matrix'), {
  ssr: false,
  loading: () => <div className="h-80 bg-gray-200 rounded animate-pulse" />
})

const ActivityEfficiencyChart = dynamic(() => import('@/components/charts/activity-efficiency-chart'), {
  ssr: false,
  loading: () => <div className="h-80 bg-gray-200 rounded animate-pulse" />
})

interface ChartsSectionProps {
  stageConversion: any
  customerValueMatrix: any
  activityEfficiency: any
  isRefreshing?: boolean
}

export default function ChartsSection({ 
  stageConversion, 
  customerValueMatrix, 
  activityEfficiency,
  isRefreshing = false 
}: ChartsSectionProps) {
  return (
    <div className="space-y-8" data-section="analytics">
      {/* Pipeline 8階段分析 */}
      <PipelineStagesChart 
        data={stageConversion}
        loading={isRefreshing}
      />

      {/* 客戶價值矩陣 */}
      <div data-section="customers">
        <CustomerValueMatrixChart 
          data={customerValueMatrix}
          loading={isRefreshing}
        />
      </div>

      {/* 業務活動效率分析 */}
      <ActivityEfficiencyChart 
        data={activityEfficiency}
        loading={isRefreshing}
      />
    </div>
  )
}