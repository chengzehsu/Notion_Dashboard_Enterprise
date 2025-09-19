/**
 * 簡化的漸進式載入系統
 * 避免複雜的依賴關係，專注於核心功能
 */

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

interface ProgressiveLoadingProps {
  children: React.ReactNode;
  priority: 'high' | 'medium' | 'low';
  id: string;
  fallback?: React.ReactNode;
  onLoaded?: () => void;
}

/**
 * 簡化的漸進式載入容器
 */
export function ProgressiveLoader({
  children,
  priority,
  id,
  fallback,
  onLoaded,
}: ProgressiveLoadingProps) {
  const [isLoaded, setIsLoaded] = useState(priority === 'high');

  useEffect(() => {
    if (priority === 'high') {
      onLoaded?.();
      return;
    }

    const delay = priority === 'medium' ? 500 : 1000;
    const timer = setTimeout(() => {
      setIsLoaded(true);
      onLoaded?.();
    }, delay);

    return () => clearTimeout(timer);
  }, [priority, onLoaded]);

  if (!isLoaded) {
    return fallback || <TeslaSkeleton variant="card" />;
  }

  return (
    <div data-component-id={id}>
      {children}
    </div>
  );
}

/**
 * 簡化的 Tesla 風格骨架屏幕
 */
interface SkeletonProps {
  variant: 'card' | 'chart' | 'list' | 'kpi' | 'text';
  className?: string;
  count?: number;
}

export function TeslaSkeleton({ variant, className = '', count = 1 }: SkeletonProps) {
  const baseClasses = 'bg-muted/20 animate-pulse rounded';

  const renderSkeleton = () => {
    switch (variant) {
      case 'kpi':
        return (
          <Card className={`border ${className}`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2 flex-1">
                  <div className={`h-4 w-24 ${baseClasses}`} />
                  <div className={`h-8 w-32 ${baseClasses}`} />
                  <div className={`h-3 w-20 ${baseClasses}`} />
                </div>
                <div className={`w-12 h-12 rounded-full ${baseClasses}`} />
              </div>
            </CardContent>
          </Card>
        );

      case 'chart':
        return (
          <Card className={`border ${className}`}>
            <CardHeader>
              <div className={`h-6 w-48 ${baseClasses}`} />
              <div className={`h-4 w-64 ${baseClasses}`} />
            </CardHeader>
            <CardContent>
              <div className={`h-64 w-full rounded-lg ${baseClasses}`} />
            </CardContent>
          </Card>
        );

      default:
        return (
          <Card className={`border ${className}`}>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className={`h-6 w-48 ${baseClasses}`} />
                <div className={`h-4 w-full ${baseClasses}`} />
                <div className={`h-4 w-3/4 ${baseClasses}`} />
              </div>
            </CardContent>
          </Card>
        );
    }
  };

  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i}>
          {renderSkeleton()}
        </div>
      ))}
    </>
  );
}

/**
 * 簡化的載入管理 Hook
 */
export function useProgressiveLoading() {
  const [loadedComponents, setLoadedComponents] = useState(new Set<string>());

  const markLoaded = (componentId: string) => {
    setLoadedComponents(prev => {
      const newSet = new Set(prev);
      newSet.add(componentId);
      return newSet;
    });
  };

  const isLoaded = (componentId: string) => {
    return loadedComponents.has(componentId);
  };

  const getPriority = (componentId: string): 'high' | 'medium' | 'low' => {
    const highPriority = ['kpi-cards', 'ai-insights'];
    const mediumPriority = ['advanced-kpi', 'pipeline-chart'];
    
    if (highPriority.includes(componentId)) return 'high';
    if (mediumPriority.includes(componentId)) return 'medium';
    return 'low';
  };

  return {
    markLoaded,
    isLoaded,
    getPriority,
  };
}