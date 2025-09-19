'use client'

import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartLoadingSkeleton } from '@/components/dashboard/loading-skeleton'
import { TeamPerformance } from '@/lib/dashboard-data'

interface TeamPerformanceChartProps {
  data: TeamPerformance[]
  loading?: boolean
  className?: string
}

export function TeamPerformanceChart({ 
  data, 
  loading = false, 
  className 
}: TeamPerformanceChartProps) {
  if (loading) {
    return <ChartLoadingSkeleton className={className} />
  }

  if (!data || data.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>團隊績效</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center text-muted-foreground">
            暫無團隊數據
          </div>
        </CardContent>
      </Card>
    )
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const member = data.find(d => d.member === label)
      return (
        <div className="bg-card border rounded-lg p-3 shadow-lg">
          <p className="font-medium">{label}</p>
          <p className="text-sm text-green-600">
            已完成: {member?.completedTasks} 個任務
          </p>
          <p className="text-sm text-yellow-600">
            進行中: {member?.inProgressTasks} 個任務
          </p>
          <p className="text-sm text-muted-foreground">
            平均完成時間: {member?.avgCompletionTime.toFixed(1)} 天
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>團隊績效</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis 
              dataKey="member" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12 }}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar 
              dataKey="completedTasks" 
              stackId="tasks"
              fill="#22C55E" 
              name="已完成"
              radius={[0, 0, 4, 4]}
            />
            <Bar 
              dataKey="inProgressTasks" 
              stackId="tasks"
              fill="#F59E0B" 
              name="進行中"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

export default TeamPerformanceChart