/**
 * Phase 2.3: Dashboard Error Boundary Component
 * Provides graceful error handling for dynamic components
 */

'use client'

import React, { Component, ErrorInfo, ReactNode } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlertTriangle, RefreshCw } from 'lucide-react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
  onError?: (error: Error, errorInfo: ErrorInfo) => void
  componentName?: string
}

interface State {
  hasError: boolean
  error?: Error
  errorInfo?: ErrorInfo
}

export class DashboardErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Dashboard Error Boundary caught an error:', error, errorInfo)
    
    // Call the onError callback if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo)
    }
    
    this.setState({
      error,
      errorInfo
    })
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined })
  }

  render() {
    if (this.state.hasError) {
      // Custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback
      }

      // Default error UI
      return (
        <Card className="border-red-200 bg-red-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              組件載入錯誤
              {this.props.componentName && (
                <span className="text-sm font-normal text-muted-foreground">
                  ({this.props.componentName})
                </span>
              )}
            </CardTitle>
            <CardDescription className="text-red-600">
              {this.state.error?.message || '發生未知錯誤'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                請嘗試重新載入組件，如果問題持續存在，請聯繫技術支援。
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={this.handleRetry}
                className="flex items-center gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                重試
              </Button>
            </div>
            
            {process.env.NODE_ENV === 'development' && this.state.errorInfo && (
              <details className="mt-4 p-3 bg-gray-100 rounded text-xs">
                <summary className="cursor-pointer font-semibold">錯誤詳情 (開發模式)</summary>
                <pre className="mt-2 overflow-auto">
                  {this.state.error?.stack}
                  {'\n\n'}
                  {this.state.errorInfo.componentStack}
                </pre>
              </details>
            )}
          </CardContent>
        </Card>
      )
    }

    return this.props.children
  }
}

/**
 * Phase 2.3: Higher-order component for wrapping components with error boundaries
 */
export function withErrorBoundary<T extends {}>(
  Component: React.ComponentType<T>,
  componentName?: string,
  fallback?: ReactNode
) {
  const WrappedComponent = (props: T) => (
    <DashboardErrorBoundary 
      componentName={componentName}
      fallback={fallback}
      onError={(error, errorInfo) => {
        console.error(`Error in ${componentName || 'Unknown Component'}:`, error, errorInfo)
      }}
    >
      <Component {...props} />
    </DashboardErrorBoundary>
  )
  
  WrappedComponent.displayName = `withErrorBoundary(${componentName || Component.displayName || Component.name})`
  
  return WrappedComponent
}

/**
 * Phase 2.3: Lightweight error fallback component
 */
export function ErrorFallback({ 
  componentName, 
  onRetry 
}: { 
  componentName?: string
  onRetry?: () => void 
}) {
  return (
    <div className="flex items-center justify-center p-8 border border-red-200 bg-red-50/50 rounded-lg">
      <div className="text-center">
        <AlertTriangle className="h-8 w-8 text-red-500 mx-auto mb-2" />
        <h3 className="text-sm font-semibold text-red-600">
          {componentName ? `${componentName} 載入失敗` : '組件載入失敗'}
        </h3>
        <p className="text-xs text-muted-foreground mt-1">
          請檢查網路連接或稍後重試
        </p>
        {onRetry && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            className="mt-3"
          >
            <RefreshCw className="h-3 w-3 mr-1" />
            重試
          </Button>
        )}
      </div>
    </div>
  )
}