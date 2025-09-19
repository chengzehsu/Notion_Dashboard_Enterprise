/**
 * 企業級業務 Dashboard 資料 Hook
 * 整合新的業務服務和 KPI 計算引擎
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { businessNotionService } from '@/lib/business-notion-service';
import { businessKPICalculator } from '@/lib/business-kpi-calculator';
import {
  Project,
  Account,
  Activity,
  Contact,
  Payment,
  StageConversionMetrics,
  CustomerValueMatrix,
  ActivityEfficiencyMetrics,
  PipelineHealthMetrics,
  BusinessDataSummary
} from '@/lib/business-data-models';

interface BusinessDashboardData {
  // 原始資料
  projects: Project[];
  accounts: Account[];
  activities: Activity[];
  contacts: Contact[];
  payments: Payment[];
  
  // KPI 分析結果
  stageConversion: StageConversionMetrics[];
  customerValueMatrix: CustomerValueMatrix[];
  activityEfficiency: ActivityEfficiencyMetrics[];
  pipelineHealth: PipelineHealthMetrics;
  businessSummary: BusinessDataSummary;
  
  // 額外指標
  overallConversion: {
    leadToOpportunity: number;
    opportunityToProposal: number;
    proposalToContract: number;
    contractToCompletion: number;
    overallConversion: number;
  };
  
  pipelineTrends: {
    monthlyPipelineValue: Array<{ month: string; value: number; count: number }>;
    growthRate: number;
    seasonalPattern: string[];
    forecast: Array<{ month: string; predictedValue: number }>;
  };
}

interface UsBusinessDashboardDataOptions {
  autoRefresh?: boolean;
  refreshInterval?: number; // 毫秒
  enableCache?: boolean;
  onDataUpdate?: (data: BusinessDashboardData) => void;
  onError?: (error: Error) => void;
}

interface UsBusinessDashboardDataReturn {
  data: BusinessDashboardData | null;
  loading: boolean;
  error: Error | null;
  lastUpdated: Date | null;
  refreshData: () => Promise<void>;
  clearCache: () => void;
  healthCheck: () => Promise<{
    projects: boolean;
    accounts: boolean;
    activities: boolean;
    contacts: boolean;
    payments: boolean;
  }>;
}

export function useBusinessDashboardData(
  options: UsBusinessDashboardDataOptions = {}
): UsBusinessDashboardDataReturn {
  const {
    autoRefresh = false,
    refreshInterval = 30000, // 30 秒
    enableCache = true,
    onDataUpdate,
    onError
  } = options;

  const [data, setData] = useState<BusinessDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const intervalRef = useRef<NodeJS.Timeout>();
  const mountedRef = useRef(true);

  // 載入資料的核心函數
  const loadData = useCallback(async () => {
    if (!mountedRef.current) return;

    try {
      setLoading(true);
      setError(null);

      // 並行載入所有基礎資料
      const [projects, accounts, activities, contacts, payments] = await Promise.all([
        businessNotionService.getProjects(),
        businessNotionService.getAccounts(),
        businessNotionService.getActivities(),
        businessNotionService.getContacts(),
        businessNotionService.getPayments(),
      ]);

      if (!mountedRef.current) return;

      // 並行執行 KPI 計算
      const [
        stageConversion,
        customerValueMatrix,
        activityEfficiency,
        pipelineHealth,
        businessSummary,
        overallConversion,
        pipelineTrends
      ] = await Promise.all([
        Promise.resolve(businessKPICalculator.calculateStageConversion(projects, activities)),
        Promise.resolve(businessKPICalculator.categorizeCustomers(accounts, projects)),
        Promise.resolve(businessKPICalculator.calculateActivityEfficiency(activities, projects)),
        Promise.resolve(businessKPICalculator.calculatePipelineHealth(projects, activities)),
        Promise.resolve(businessKPICalculator.generateBusinessSummary(projects, accounts, activities, payments)),
        Promise.resolve(businessKPICalculator.calculateOverallConversionRate(projects)),
        Promise.resolve(businessKPICalculator.analyzePipelineTrends(projects, 12))
      ]);

      if (!mountedRef.current) return;

      const dashboardData: BusinessDashboardData = {
        // 原始資料
        projects,
        accounts,
        activities,
        contacts,
        payments,
        
        // KPI 分析結果
        stageConversion,
        customerValueMatrix,
        activityEfficiency,
        pipelineHealth,
        businessSummary,
        overallConversion,
        pipelineTrends
      };

      setData(dashboardData);
      setLastUpdated(new Date());
      setLoading(false);

      // 觸發回調
      if (onDataUpdate) {
        onDataUpdate(dashboardData);
      }

    } catch (err) {
      console.error('Business Dashboard Data Loading Error:', err);
      
      if (!mountedRef.current) return;
      
      const error = err instanceof Error ? err : new Error('未知的資料載入錯誤');
      setError(error);
      setLoading(false);

      // 觸發錯誤回調
      if (onError) {
        onError(error);
      }
    }
  }, [onDataUpdate, onError]);

  // 手動刷新資料
  const refreshData = useCallback(async () => {
    await loadData();
  }, [loadData]);

  // 清除快取
  const clearCache = useCallback(() => {
    businessNotionService.clearCache();
    setData(null);
    setLastUpdated(null);
  }, []);

  // 健康檢查
  const healthCheck = useCallback(async () => {
    return await businessNotionService.validateDatabaseConnections();
  }, []);

  // 設置自動刷新
  useEffect(() => {
    if (autoRefresh && refreshInterval > 0) {
      intervalRef.current = setInterval(() => {
        if (!loading) {
          loadData();
        }
      }, refreshInterval);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [autoRefresh, refreshInterval, loading, loadData]);

  // 初始載入
  useEffect(() => {
    loadData();
  }, [loadData]);

  // 清理函數
  useEffect(() => {
    return () => {
      mountedRef.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    data,
    loading,
    error,
    lastUpdated,
    refreshData,
    clearCache,
    healthCheck
  };
}

// 特定資料的簡化 hooks

/**
 * 僅獲取 Pipeline 階段轉化資料
 */
export function usePipelineStages() {
  const { data, loading, error } = useBusinessDashboardData({
    autoRefresh: true,
    refreshInterval: 60000 // 1 分鐘刷新
  });

  return {
    stageConversion: data?.stageConversion || [],
    overallConversion: data?.overallConversion,
    loading,
    error
  };
}

/**
 * 僅獲取客戶價值矩陣資料
 */
export function useCustomerValueMatrix() {
  const { data, loading, error } = useBusinessDashboardData({
    autoRefresh: true,
    refreshInterval: 300000 // 5 分鐘刷新（客戶資料變化較慢）
  });

  return {
    customerMatrix: data?.customerValueMatrix || [],
    accounts: data?.accounts || [],
    loading,
    error
  };
}

/**
 * 僅獲取業務活動效率資料
 */
export function useActivityEfficiency() {
  const { data, loading, error } = useBusinessDashboardData({
    autoRefresh: true,
    refreshInterval: 120000 // 2 分鐘刷新
  });

  return {
    activityEfficiency: data?.activityEfficiency || [],
    activities: data?.activities || [],
    loading,
    error
  };
}

/**
 * 僅獲取 Pipeline 健康度資料
 */
export function usePipelineHealth() {
  const { data, loading, error } = useBusinessDashboardData({
    autoRefresh: true,
    refreshInterval: 180000 // 3 分鐘刷新
  });

  return {
    pipelineHealth: data?.pipelineHealth,
    pipelineTrends: data?.pipelineTrends,
    loading,
    error
  };
}

/**
 * 獲取業務總覽摘要
 */
export function useBusinessSummary() {
  const { data, loading, error, lastUpdated } = useBusinessDashboardData({
    autoRefresh: true,
    refreshInterval: 60000 // 1 分鐘刷新
  });

  return {
    summary: data?.businessSummary,
    lastUpdated,
    loading,
    error
  };
}

// 類型導出
export type {
  BusinessDashboardData,
  UsBusinessDashboardDataOptions,
  UsBusinessDashboardDataReturn
};