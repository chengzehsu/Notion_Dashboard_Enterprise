/**
 * Unified Dashboard Data Hook
 * Consolidates all data fetching hooks into a single, optimized implementation
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { unifiedNotionService, ProcessedNotionData } from '@/lib/unified-notion-service';
import { usePerformanceMonitoring } from '@/lib/monitoring';

export interface DashboardData {
  // Enterprise Business Data (Primary)
  projects: ProcessedNotionData[];
  accounts: ProcessedNotionData[];
  activities: ProcessedNotionData[];
  contacts: ProcessedNotionData[];
  payments: ProcessedNotionData[];
  
  // Legacy Data (Backward Compatibility)
  sales: ProcessedNotionData[];
  tasks: ProcessedNotionData[];
  deals: ProcessedNotionData[];
}

export interface DashboardState {
  data: DashboardData | null;
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  loadingProgress: number; // 0-100
  healthStatus: 'healthy' | 'degraded' | 'unhealthy';
}

export interface UseUnifiedDashboardOptions {
  autoRefresh?: boolean;
  refreshInterval?: number; // milliseconds
  loadLegacyData?: boolean;
  onDataUpdate?: (data: DashboardData) => void;
  onError?: (error: string) => void;
  enablePerformanceTracking?: boolean;
}

export function useUnifiedDashboardData(options: UseUnifiedDashboardOptions = {}) {
  const {
    autoRefresh = true,
    refreshInterval = 30000, // 30 seconds
    loadLegacyData = true,
    onDataUpdate,
    onError,
    enablePerformanceTracking = true,
  } = options;

  const [state, setState] = useState<DashboardState>({
    data: null,
    loading: true,
    error: null,
    lastUpdated: null,
    loadingProgress: 0,
    healthStatus: 'healthy',
  });

  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const monitoring = usePerformanceMonitoring();

  /**
   * Load all dashboard data with progress tracking
   */
  const loadData = useCallback(async () => {
    // Cancel any ongoing requests
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    abortControllerRef.current = new AbortController();
    const startTime = Date.now();

    setState(prev => ({
      ...prev,
      loading: true,
      error: null,
      loadingProgress: 0,
    }));

    try {
      // Step 1: Initialize service (10% progress)
      await unifiedNotionService.initialize();
      setState(prev => ({ ...prev, loadingProgress: 10 }));

      // Step 2: Health check (20% progress)
      const healthCheck = await unifiedNotionService.healthCheck();
      setState(prev => ({ 
        ...prev, 
        loadingProgress: 20,
        healthStatus: healthCheck.status,
      }));

      // Step 3: Load business data (70% progress)
      const businessDataPromise = unifiedNotionService.loadBusinessData();
      setState(prev => ({ ...prev, loadingProgress: 50 }));
      
      const businessData = await businessDataPromise;
      setState(prev => ({ ...prev, loadingProgress: 70 }));

      // Step 4: Load legacy data if requested (90% progress)
      let legacyData: {
        sales: ProcessedNotionData[];
        tasks: ProcessedNotionData[];
        deals: ProcessedNotionData[];
      } = {
        sales: [],
        tasks: [],
        deals: [],
      };

      if (loadLegacyData) {
        try {
          legacyData = await unifiedNotionService.loadLegacyData();
          console.log('✅ Legacy data loaded successfully', {
            sales: legacyData.sales.length,
            tasks: legacyData.tasks.length,
            deals: legacyData.deals.length
          });
        } catch (legacyError) {
          console.warn('⚠️ Failed to load legacy data, continuing with business data only:', legacyError);
          // 提供空的 legacy 資料結構，讓系統繼續運行
          legacyData = {
            sales: [],
            tasks: [],
            deals: []
          };
        }
      }
      
      setState(prev => ({ ...prev, loadingProgress: 90 }));

      // Step 5: Combine and finalize data (100% progress)
      const combinedData: DashboardData = {
        ...businessData,
        ...legacyData,
      };

      const duration = Date.now() - startTime;
      
      // Performance tracking
      if (enablePerformanceTracking) {
        monitoring.recordMetric('dashboardLoadTime', duration);
      }

      // Update state
      setState({
        data: combinedData,
        loading: false,
        error: null,
        lastUpdated: new Date(),
        loadingProgress: 100,
        healthStatus: healthCheck.status,
      });

      // Trigger callback
      if (onDataUpdate) {
        onDataUpdate(combinedData);
      }

      console.log(`✅ Tesla Dashboard data loaded successfully in ${duration}ms`);
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      
      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
        loadingProgress: 0,
      }));

      if (onError) {
        onError(errorMessage);
      }

      console.error('❌ Failed to load dashboard data:', error);
    }
  }, [loadLegacyData, onDataUpdate, onError, enablePerformanceTracking, monitoring]);

  /**
   * Manual refresh function
   */
  const refresh = useCallback(async () => {
    await loadData();
  }, [loadData]);

  /**
   * Clear cache and reload
   */
  const clearCacheAndReload = useCallback(async () => {
    unifiedNotionService.clearCache();
    await loadData();
  }, [loadData]);

  /**
   * Get cache statistics
   */
  const getCacheStats = useCallback(() => {
    return unifiedNotionService.getCacheStats();
  }, []);

  /**
   * Auto-refresh setup
   */
  useEffect(() => {
    // Initial load
    loadData();

    // Setup auto-refresh
    if (autoRefresh && refreshInterval > 0) {
      refreshIntervalRef.current = setInterval(() => {
        loadData();
      }, refreshInterval);
    }

    // Cleanup
    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [loadData, autoRefresh, refreshInterval]);

  /**
   * Visibility change handling (reload when tab becomes visible)
   */
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && autoRefresh) {
        // Reload data when tab becomes visible
        loadData();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [loadData, autoRefresh]);

  return {
    // State
    ...state,
    
    // Actions
    refresh,
    clearCacheAndReload,
    
    // Utilities
    getCacheStats,
    
    // Derived state
    isHealthy: state.healthStatus === 'healthy',
    hasData: state.data !== null,
    isEmpty: state.data !== null && Object.values(state.data).every(arr => arr.length === 0),
    
    // Data access helpers
    getBusinessData: () => state.data ? {
      projects: state.data.projects,
      accounts: state.data.accounts,
      activities: state.data.activities,
      contacts: state.data.contacts,
      payments: state.data.payments,
    } : null,
    
    getLegacyData: () => state.data ? {
      sales: state.data.sales,
      tasks: state.data.tasks,
      deals: state.data.deals,
    } : null,
  };
}

/**
 * Simplified hook for business data only
 */
export function useBusinessDashboardData(options: Omit<UseUnifiedDashboardOptions, 'loadLegacyData'> = {}) {
  return useUnifiedDashboardData({
    ...options,
    loadLegacyData: false,
  });
}

/**
 * Hook for legacy data compatibility
 */
export function useLegacyDashboardData(options: UseUnifiedDashboardOptions = {}) {
  const result = useUnifiedDashboardData(options);
  
  // Transform to legacy format for backward compatibility
  return {
    ...result,
    salesData: result.data?.sales || [],
    tasksData: result.data?.tasks || [],
    dealsData: result.data?.deals || [],
  };
}