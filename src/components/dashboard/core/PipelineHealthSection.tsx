/**
 * Phase 2.1: Standalone Pipeline Health Section Component
 * Extracted from DashboardClient for better modularity
 */

'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/lib/dashboard-data'

interface PipelineHealth {
  healthScore: number
  totalPipelineValue: number
  weightedPipelineValue: number
  averageDealSize: number
  velocityMetrics: {
    totalCycleTime: number
  }
  riskFactors: string[]
  recommendations: string[]
}

interface PipelineHealthSectionProps {
  pipelineHealth: PipelineHealth
}

export function PipelineHealthSection({ pipelineHealth }: PipelineHealthSectionProps) {
  return (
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
  )
}