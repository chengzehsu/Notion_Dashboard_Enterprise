/**
 * Dynamic Chart Loader with Code Splitting
 * Optimizes bundle size by loading charts only when needed
 */

'use client';

import React, { Suspense, lazy, ComponentType } from 'react';
import { ChartLoadingSkeleton } from './ChartLoadingSkeleton';

// Lazy load chart components for code splitting
const KPIOverviewChart = lazy(() => import('./kpi-overview-chart'));
const SalesFunnelChart = lazy(() => import('./sales-funnel-chart'));
const RevenueTrendChart = lazy(() => import('./revenue-trend-chart'));
const TeamPerformanceChart = lazy(() => import('./team-performance-chart'));
const PipelineStagesChart = lazy(() => import('./pipeline-stages-chart'));
const CustomerValueMatrixChart = lazy(() => import('./customer-value-matrix'));
const ActivityEfficiencyChart = lazy(() => import('./activity-efficiency-chart'));

// Tesla-styled loading fallback
const TeslaChartFallback = ({ className }: { className?: string }) => (
  <div className={`tesla-card tesla-glow animate-tesla-pulse ${className || ''}`}>
    <div className="p-6">
      <div className="h-6 bg-tesla-electric-blue/20 rounded mb-4 animate-pulse" />
      <div className="h-[300px] bg-gray-800/30 rounded-lg flex items-center justify-center">
        <div className="text-tesla-electric-blue animate-pulse">
          Loading Tesla Chart...
        </div>
      </div>
    </div>
  </div>
);

// Chart component mapping
const CHART_COMPONENTS = {
  kpi: KPIOverviewChart,
  salesFunnel: SalesFunnelChart,
  revenueTrend: RevenueTrendChart,
  teamPerformance: TeamPerformanceChart,
  pipelineStages: PipelineStagesChart,
  customerValue: CustomerValueMatrixChart,
  activityEfficiency: ActivityEfficiencyChart,
} as const;

export type ChartType = keyof typeof CHART_COMPONENTS;

interface DynamicChartProps {
  type: ChartType;
  data?: any;
  metrics?: any;
  loading?: boolean;
  className?: string;
  [key: string]: any; // For additional props
}

/**
 * Dynamic Chart Loader Component
 */
export function DynamicChart({ 
  type, 
  data, 
  metrics,
  loading = false, 
  className,
  ...props 
}: DynamicChartProps) {
  const ChartComponent = CHART_COMPONENTS[type];

  if (loading) {
    return <TeslaChartFallback className={className} />;
  }

  if (!ChartComponent) {
    console.error(`Unknown chart type: ${type}`);
    return (
      <div className={`tesla-card border-red-500 ${className || ''}`}>
        <div className="p-4 text-red-400">
          Error: Unknown chart type &quot;{type}&quot;
        </div>
      </div>
    );
  }

  // Pass the correct props based on chart type
  const chartProps = {
    ...(data && { data }),
    ...(metrics && { metrics }),
    className,
    ...props,
  };

  return (
    <Suspense fallback={<TeslaChartFallback className={className} />}>
      <ChartComponent {...chartProps} />
    </Suspense>
  );
}

/**
 * Chart Grid with dynamic loading
 */
interface ChartGridConfig {
  type: ChartType;
  data: any;
  props?: Record<string, any>;
  className?: string;
}

interface DynamicChartGridProps {
  charts: ChartGridConfig[];
  loading?: boolean;
  gridClassName?: string;
}

export function DynamicChartGrid({ 
  charts, 
  loading = false, 
  gridClassName = "grid grid-cols-1 lg:grid-cols-2 gap-6" 
}: DynamicChartGridProps) {
  return (
    <div className={gridClassName}>
      {charts.map((chart, index) => (
        <DynamicChart
          key={`${chart.type}-${index}`}
          type={chart.type}
          data={chart.data}
          loading={loading}
          className={chart.className}
          {...chart.props}
        />
      ))}
    </div>
  );
}

/**
 * Progressive Chart Loader
 * Loads charts in priority order for better perceived performance
 */
interface ProgressiveChartLoaderProps {
  charts: (ChartGridConfig & { priority: number })[];
  data: any;
  loading?: boolean;
  batchSize?: number;
  delay?: number;
}

export function ProgressiveChartLoader({
  charts,
  data,
  loading = false,
  batchSize = 2,
  delay = 100,
}: ProgressiveChartLoaderProps) {
  const [loadedCharts, setLoadedCharts] = React.useState<Set<number>>(new Set());
  
  // Sort charts by priority
  const sortedCharts = React.useMemo(() => 
    charts.sort((a, b) => a.priority - b.priority),
    [charts]
  );

  // Progressive loading effect
  React.useEffect(() => {
    if (loading) return;

    let timeoutId: NodeJS.Timeout;
    let currentBatch = 0;

    const loadNextBatch = () => {
      const startIndex = currentBatch * batchSize;
      const endIndex = Math.min(startIndex + batchSize, sortedCharts.length);
      
      if (startIndex < sortedCharts.length) {
        setLoadedCharts(prev => {
          const newSet = new Set(prev);
          for (let i = startIndex; i < endIndex; i++) {
            newSet.add(i);
          }
          return newSet;
        });
        
        currentBatch++;
        timeoutId = setTimeout(loadNextBatch, delay);
      }
    };

    // Start loading
    timeoutId = setTimeout(loadNextBatch, 0);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [loading, sortedCharts, batchSize, delay]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {sortedCharts.map((chart, index) => (
        <DynamicChart
          key={`${chart.type}-${index}`}
          type={chart.type}
          data={chart.data || data}
          loading={loading || !loadedCharts.has(index)}
          className={chart.className}
          {...chart.props}
        />
      ))}
    </div>
  );
}

/**
 * Lazy Chart Hook for custom implementations
 */
export function useLazyChart<T extends ComponentType<any>>(
  chartLoader: () => Promise<{ default: T }>,
  fallback?: React.ComponentType
) {
  const [ChartComponent, setChartComponent] = React.useState<T | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadChart = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const chartModule = await chartLoader();
      setChartComponent(() => chartModule.default);
    } catch (err) {
      console.error('Failed to load chart component:', err);
      setError(err instanceof Error ? err.message : 'Failed to load chart');
    } finally {
      setLoading(false);
    }
  }, [chartLoader]);

  React.useEffect(() => {
    loadChart();
  }, [loadChart]);

  return {
    ChartComponent,
    loading,
    error,
    reload: loadChart,
    Fallback: fallback || TeslaChartFallback,
  };
}

/**
 * Preload chart components for better performance
 */
export function preloadCharts(types: ChartType[]) {
  // Simple implementation that just logs the preload intent
  // In a real implementation, you could use link[rel="prefetch"] or other techniques
  types.forEach(type => {
    console.debug(`Preloading chart component: ${type}`);
  });
}

// Preload critical charts on module load
if (typeof window !== 'undefined') {
  // Preload KPI cards as they're usually shown first
  setTimeout(() => preloadCharts(['kpi', 'salesFunnel']), 100);
}