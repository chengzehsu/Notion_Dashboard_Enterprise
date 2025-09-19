'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { LucideIcon } from 'lucide-react'

interface MetricCardProps {
  title: string
  value: string | number
  change?: number
  changeLabel?: string
  icon?: LucideIcon
  className?: string
  loading?: boolean
}

export function MetricCard({
  title,
  value,
  change,
  changeLabel = '與上期相比',
  icon: Icon,
  className,
  loading = false,
}: MetricCardProps) {
  const isPositive = change && change > 0
  const isNegative = change && change < 0

  if (loading) {
    return (
      <Card className={cn('', className)}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {title}
          </CardTitle>
          {Icon && (
            <Icon className="h-4 w-4 text-muted-foreground animate-pulse" />
          )}
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            <div className="h-7 bg-muted rounded animate-pulse" />
          </div>
          {change !== undefined && (
            <div className="h-4 bg-muted rounded mt-1 animate-pulse w-24" />
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={cn('transition-all hover:shadow-md', className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {Icon && (
          <Icon className="h-4 w-4 text-muted-foreground" />
        )}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {change !== undefined && (
          <p className="text-xs text-muted-foreground mt-1">
            <span
              className={cn(
                'font-medium',
                isPositive && 'text-green-600',
                isNegative && 'text-red-600'
              )}
            >
              {change > 0 && '+'}
              {change.toFixed(1)}%
            </span>{' '}
            {changeLabel}
          </p>
        )}
      </CardContent>
    </Card>
  )
}