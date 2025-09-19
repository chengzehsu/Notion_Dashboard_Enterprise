'use client'

import { Wifi, WifiOff, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'

interface RealTimeIndicatorProps {
  isConnected: boolean
  isRefreshing: boolean
  lastUpdated: string
  className?: string
}

export function RealTimeIndicator({
  isConnected,
  isRefreshing,
  lastUpdated,
  className
}: RealTimeIndicatorProps) {
  const formatLastUpdated = (timestamp: string) => {
    if (!timestamp) return '尚未更新'
    
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMinutes = Math.floor(diffMs / (1000 * 60))
    
    if (diffMinutes < 1) {
      return '剛剛更新'
    } else if (diffMinutes < 60) {
      return `${diffMinutes} 分鐘前更新`
    } else {
      return date.toLocaleString('zh-TW')
    }
  }

  return (
    <div className={cn('flex items-center space-x-2 text-sm text-muted-foreground', className)}>
      {/* 連線狀態指示器 */}
      <div className="flex items-center space-x-1">
        {isConnected ? (
          <Wifi className="h-3 w-3 text-green-500" />
        ) : (
          <WifiOff className="h-3 w-3 text-red-500" />
        )}
        <span className={cn(
          'text-xs',
          isConnected ? 'text-green-600' : 'text-red-600'
        )}>
          {isConnected ? '已連線' : '連線中斷'}
        </span>
      </div>

      {/* 分隔符 */}
      <div className="w-px h-3 bg-border" />

      {/* 更新狀態 */}
      <div className="flex items-center space-x-1">
        {isRefreshing && (
          <RotateCcw className="h-3 w-3 animate-spin text-blue-500" />
        )}
        <span className="text-xs">
          {isRefreshing ? '更新中...' : formatLastUpdated(lastUpdated)}
        </span>
      </div>

      {/* 即時指示點 */}
      <div className="relative">
        <div className={cn(
          'h-2 w-2 rounded-full',
          isConnected && !isRefreshing ? 'bg-green-500' : 'bg-gray-400'
        )} />
        {isConnected && !isRefreshing && (
          <div className="absolute inset-0 h-2 w-2 rounded-full bg-green-500 animate-ping" />
        )}
      </div>
    </div>
  )
}