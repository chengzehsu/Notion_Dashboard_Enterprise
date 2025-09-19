/**
 * Phase 2.1: Standalone Dashboard Header Component
 * Extracted from DashboardClient for better modularity
 */

'use client'

import { Button } from '@/components/ui/button'
import { RefreshCw } from 'lucide-react'

interface DashboardHeaderProps {
  title: string
  subtitle: string
  lastUpdated?: string
  onRefresh?: () => void
  isRefreshing?: boolean
}

export function DashboardHeader({ 
  title, 
  subtitle, 
  lastUpdated, 
  onRefresh, 
  isRefreshing = false 
}: DashboardHeaderProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          <p className="text-muted-foreground">{subtitle}</p>
        </div>
        
        {onRefresh && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            {isRefreshing ? '更新中...' : '刷新'}
          </Button>
        )}
      </div>
      
      {lastUpdated && (
        <div className="text-sm text-muted-foreground">
          最後更新：{new Date(lastUpdated).toLocaleString('zh-TW')}
        </div>
      )}
    </div>
  )
}