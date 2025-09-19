/**
 * Tesla-styled Chart Loading Skeleton
 * Provides consistent loading states across all chart components
 */

'use client';

import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

interface ChartLoadingSkeletonProps {
  className?: string;
  showHeader?: boolean;
  headerHeight?: 'sm' | 'md' | 'lg';
  chartHeight?: number;
  animated?: boolean;
}

export function ChartLoadingSkeleton({
  className = '',
  showHeader = true,
  headerHeight = 'md',
  chartHeight = 300,
  animated = true,
}: ChartLoadingSkeletonProps) {
  const animationClass = animated ? 'animate-tesla-pulse' : '';
  
  const headerHeights = {
    sm: 'h-4',
    md: 'h-6', 
    lg: 'h-8',
  };

  return (
    <Card className={`tesla-card tesla-glow ${className}`}>
      {showHeader && (
        <CardHeader className="pb-3">
          <div className={`bg-tesla-electric-blue/20 rounded ${headerHeights[headerHeight]} ${animationClass}`} />
          <div className="flex space-x-2 mt-2">
            <div className={`bg-gray-600/30 rounded h-3 w-16 ${animationClass}`} />
            <div className={`bg-gray-600/30 rounded h-3 w-20 ${animationClass}`} />
          </div>
        </CardHeader>
      )}
      
      <CardContent className="p-6">
        <div 
          className={`bg-gray-800/30 rounded-lg flex flex-col justify-center space-y-4 ${animationClass}`}
          style={{ height: `${chartHeight}px` }}
        >
          {/* Chart area simulation */}
          <div className="flex justify-between items-end space-x-2 px-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className={`bg-tesla-electric-blue/30 rounded-t ${animationClass}`}
                style={{
                  height: `${Math.random() * 60 + 20}%`,
                  width: '12%',
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            ))}
          </div>
          
          {/* Legend simulation */}
          <div className="flex justify-center space-x-4 px-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full bg-tesla-neon-green/40 ${animationClass}`} />
                <div className={`bg-gray-600/30 rounded h-3 w-12 ${animationClass}`} />
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * KPI Card Loading Skeleton
 */
export function KpiCardSkeleton({ className = '' }: { className?: string }) {
  return (
    <Card className={`tesla-card tesla-glow ${className}`}>
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Title */}
          <div className="bg-gray-600/30 rounded h-4 w-32 animate-tesla-pulse" />
          
          {/* Main metric */}
          <div className="bg-tesla-electric-blue/20 rounded h-10 w-24 animate-tesla-pulse" />
          
          {/* Trend indicator */}
          <div className="flex items-center space-x-2">
            <div className="bg-tesla-neon-green/30 rounded h-4 w-4 animate-tesla-pulse" />
            <div className="bg-gray-600/30 rounded h-3 w-16 animate-tesla-pulse" />
          </div>
          
          {/* Mini chart */}
          <div className="h-16 bg-gray-800/30 rounded flex items-end space-x-1 p-2">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="bg-tesla-electric-blue/30 rounded-t animate-tesla-pulse"
                style={{
                  height: `${Math.random() * 80 + 20}%`,
                  width: '6px',
                  animationDelay: `${i * 0.05}s`,
                }}
              />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Dashboard Grid Skeleton
 */
interface DashboardSkeletonProps {
  kpiCount?: number;
  chartCount?: number;
  className?: string;
}

export function DashboardSkeleton({
  kpiCount = 4,
  chartCount = 4,
  className = '',
}: DashboardSkeletonProps) {
  return (
    <div className={`space-y-8 ${className}`}>
      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: kpiCount }).map((_, i) => (
          <div 
            key={`kpi-${i}`}
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <KpiCardSkeleton className="animate-tesla-glow" />
          </div>
        ))}
      </div>
      
      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Array.from({ length: chartCount }).map((_, i) => (
          <div 
            key={`chart-${i}`}
            style={{ animationDelay: `${(kpiCount + i) * 0.1}s` }}
          >
            <ChartLoadingSkeleton 
              chartHeight={350}
              className="animate-tesla-glow"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Progressive Loading Skeleton
 * Shows different stages of loading
 */
interface ProgressiveLoadingSkeletonProps {
  stage: 'initializing' | 'loading-data' | 'processing' | 'rendering';
  progress?: number;
  className?: string;
}

export function ProgressiveLoadingSkeleton({
  stage,
  progress = 0,
  className = '',
}: ProgressiveLoadingSkeletonProps) {
  const stageMessages = {
    initializing: 'Initializing Tesla Dashboard...',
    'loading-data': 'Loading Notion Data...',
    processing: 'Processing Business Intelligence...',
    rendering: 'Rendering Tesla Charts...',
  };

  return (
    <div className={`tesla-card tesla-glow p-8 text-center ${className}`}>
      <div className="space-y-6">
        {/* Tesla Logo-style Loading Icon */}
        <div className="mx-auto w-16 h-16 relative">
          <div className="absolute inset-0 rounded-full border-4 border-tesla-electric-blue/20" />
          <div 
            className="absolute inset-0 rounded-full border-4 border-tesla-electric-blue border-t-transparent animate-spin"
            style={{ animationDuration: '1s' }}
          />
        </div>
        
        {/* Stage Message */}
        <div className="text-tesla-electric-blue text-lg font-medium">
          {stageMessages[stage]}
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-gray-800 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-tesla-electric-blue to-tesla-neon-green h-2 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
        
        {/* Progress Percentage */}
        <div className="text-gray-400 text-sm">
          {Math.round(progress)}% Complete
        </div>
        
        {/* Loading Animation */}
        <div className="flex justify-center space-x-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-tesla-electric-blue animate-bounce"
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Error State Component
 */
interface ErrorSkeletonProps {
  error: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorSkeleton({ 
  error, 
  onRetry, 
  className = '' 
}: ErrorSkeletonProps) {
  return (
    <Card className={`tesla-card border-red-500 ${className}`}>
      <CardContent className="p-8 text-center">
        <div className="space-y-4">
          {/* Error Icon */}
          <div className="mx-auto w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
            <div className="w-6 h-6 text-red-400">⚠</div>
          </div>
          
          {/* Error Message */}
          <div className="text-red-400 font-medium">
            Failed to Load Chart
          </div>
          
          <div className="text-gray-400 text-sm">
            {error}
          </div>
          
          {/* Retry Button */}
          {onRetry && (
            <button
              onClick={onRetry}
              className="px-4 py-2 bg-tesla-electric-blue hover:bg-tesla-electric-blue/80 text-white rounded-lg transition-colors"
            >
              Retry
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}