'use client'

import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  Legend 
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartLoadingSkeleton } from '@/components/dashboard/loading-skeleton'
import { SalesStageData } from '@/lib/dashboard-data'

interface SalesFunnelChartProps {
  data: SalesStageData[]
  loading?: boolean
  className?: string
}

export function SalesFunnelChart({ 
  data, 
  loading = false, 
  className 
}: SalesFunnelChartProps) {
  if (loading) {
    return <ChartLoadingSkeleton className={className} />
  }

  if (!data || data.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>銷售階段分析</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center text-muted-foreground">
            暫無銷售數據
          </div>
        </CardContent>
      </Card>
    )
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-card border rounded-lg p-3 shadow-lg">
          <p className="font-medium">{data.stage}</p>
          <p className="text-sm text-muted-foreground">
            數量: {data.count} 個機會
          </p>
          <p className="text-sm text-muted-foreground">
            價值: NT$ {data.value.toLocaleString()}
          </p>
          <p className="text-sm text-muted-foreground">
            佔比: {((data.count / data.reduce((sum: number, item: SalesStageData) => sum + item.count, 0)) * 100).toFixed(1)}%
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>銷售階段分析</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data as any}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ stage, percent }: any) => 
                percent > 0.05 ? `${stage} ${(percent * 100).toFixed(0)}%` : ''
              }
              outerRadius={100}
              fill="#8884d8"
              dataKey="count"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              verticalAlign="bottom" 
              height={36}
              formatter={(value) => value}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

export default SalesFunnelChart