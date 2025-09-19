'use client'

import { Cloud, CloudOff, Zap, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface MCPStatusIndicatorProps {
  isMCPAvailable: boolean
  className?: string
}

export function MCPStatusIndicator({ isMCPAvailable, className }: MCPStatusIndicatorProps) {
  return (
    <div className={cn('flex items-center space-x-2 text-sm', className)}>
      <div className="flex items-center space-x-1">
        {isMCPAvailable ? (
          <>
            <div className="flex items-center">
              <Zap className="h-3 w-3 text-blue-500 mr-1" />
              <Cloud className="h-3 w-3 text-green-500" />
            </div>
            <span className="text-green-600 text-xs font-medium">
              MCP Active
            </span>
          </>
        ) : (
          <>
            <div className="flex items-center">
              <AlertTriangle className="h-3 w-3 text-amber-500 mr-1" />
              <CloudOff className="h-3 w-3 text-gray-500" />
            </div>
            <span className="text-amber-600 text-xs font-medium">
              Direct API
            </span>
          </>
        )}
      </div>
      
      {/* 狀態提示 */}
      <div className="text-xs text-muted-foreground">
        {isMCPAvailable 
          ? '透過 MCP 高效連接'
          : '使用傳統 API 連接'
        }
      </div>
    </div>
  )
}