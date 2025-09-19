'use client'

import { AlertCircle, RefreshCw } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface ErrorStateProps {
  title?: string
  message: string
  onRetry?: () => void
  className?: string
}

export function ErrorState({
  title = '載入失敗',
  message,
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <Card className={cn('', className)}>
      <CardContent className="flex flex-col items-center justify-center py-12 space-y-4">
        <AlertCircle className="h-12 w-12 text-destructive" />
        <div className="text-center space-y-2">
          <h3 className="text-lg font-semibold">{title}</h3>
          <p className="text-sm text-muted-foreground max-w-md">
            {message}
          </p>
        </div>
        {onRetry && (
          <button
            onClick={onRetry}
            className={cn(
              'inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
              'disabled:pointer-events-none disabled:opacity-50',
              'bg-primary text-primary-foreground hover:bg-primary/90',
              'h-9 px-4 py-2'
            )}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            重試
          </button>
        )}
      </CardContent>
    </Card>
  )
}

interface DashboardErrorProps {
  error: Error
  onRetry?: () => void
}

export function DashboardError({ error, onRetry }: DashboardErrorProps) {
  return (
    <div className="container mx-auto py-10">
      <ErrorState
        title="儀表板載入錯誤"
        message={error.message || '無法載入儀表板資料，請檢查網路連線或 Notion API 設定。'}
        onRetry={onRetry}
      />
    </div>
  )
}