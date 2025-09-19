'use client'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface LoadingSkeletonProps {
  className?: string
}

export function LoadingSkeleton({ className }: LoadingSkeletonProps) {
  return (
    <div className={cn('space-y-6', className)}>
      {/* Header skeleton */}
      <div className="space-y-2">
        <div className="h-8 bg-muted rounded-md w-64 animate-pulse" />
        <div className="h-4 bg-muted rounded-md w-96 animate-pulse" />
      </div>
      
      {/* Metrics cards skeleton */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 bg-muted rounded w-24 animate-pulse" />
              <div className="h-4 w-4 bg-muted rounded animate-pulse" />
            </CardHeader>
            <CardContent>
              <div className="h-7 bg-muted rounded animate-pulse" />
              <div className="h-3 bg-muted rounded w-20 mt-2 animate-pulse" />
            </CardContent>
          </Card>
        ))}
      </div>
      
      {/* Charts skeleton */}
      <div className="grid gap-6 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <div className="h-5 bg-muted rounded w-32 animate-pulse" />
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-muted rounded animate-pulse" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

export function ChartLoadingSkeleton({ className }: LoadingSkeletonProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <div className="h-5 bg-muted rounded w-32 animate-pulse" />
      </CardHeader>
      <CardContent>
        <div className="h-64 bg-muted rounded animate-pulse" />
      </CardContent>
    </Card>
  )
}