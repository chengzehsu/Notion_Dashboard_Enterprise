'use client'

import { RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'

interface DashboardHeaderProps {
  title: string
  subtitle?: string
  lastUpdated?: string
  onRefresh?: () => void
  isRefreshing?: boolean
  className?: string
}

export function DashboardHeader({
  title,
  subtitle,
  lastUpdated,
  onRefresh,
  isRefreshing = false,
  className,
}: DashboardHeaderProps) {
  return (
    <div className={cn('flex flex-col space-y-2 lg:flex-row lg:items-center lg:justify-between', className)}>
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        {subtitle && (
          <p className="text-muted-foreground">{subtitle}</p>
        )}
        {lastUpdated && (
          <p className="text-xs text-muted-foreground">
            最後更新: {new Date(lastUpdated).toLocaleString('zh-TW')}
          </p>
        )}
      </div>
      
      {onRefresh && (
        <div className="flex items-center space-x-2">
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className={cn(
              'inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
              'disabled:pointer-events-none disabled:opacity-50',
              'bg-primary text-primary-foreground hover:bg-primary/90',
              'h-9 px-4 py-2'
            )}
          >
            <RefreshCw 
              className={cn(
                'mr-2 h-4 w-4',
                isRefreshing && 'animate-spin'
              )} 
            />
            {isRefreshing ? '更新中...' : '重新整理'}
          </button>
        </div>
      )}
    </div>
  )
}