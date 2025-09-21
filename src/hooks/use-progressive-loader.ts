/**
 * useTeslaProgressiveLoader Hook - 漸進式載入輔助 Hook
 * 
 * 提供便捷的漸進式載入管理功能
 */

'use client';

import { useCallback, useEffect, useState } from 'react';
import { 
  useTeslaProgressiveLoader,
  TeslaLoadPriority,
  TeslaLoadItem 
} from '@/components/loading/ProgressiveLoader';

// Hook 配置選項
interface UseProgressiveLoadOptions {
  priority?: TeslaLoadPriority;
  timeout?: number;
  retries?: number;
  dependencies?: string[];
  enableCache?: boolean;
  autoStart?: boolean;
}

// Hook 返回值
interface UseProgressiveLoadReturn<T> {
  data: T | null;
  isLoading: boolean;
  isLoaded: boolean;
  hasError: boolean;
  error: Error | null;
  progress: number;
  reload: () => Promise<void>;
  retry: () => Promise<void>;
}

/**
 * 單項載入 Hook
 */
export function useProgressiveLoad<T>(
  id: string,
  loader: () => Promise<T>,
  options: UseProgressiveLoadOptions = {}
): UseProgressiveLoadReturn<T> {
  const {
    priority = 'normal',
    timeout = 10000,
    retries = 2,
    dependencies,
    enableCache = true,
    autoStart = true,
  } = options;

  const {
    addItem,
    startLoad,
    retryLoad,
    getLoadState,
    isLoaded,
    isLoading,
    hasError,
    getProgress,
  } = useTeslaProgressiveLoader();

  const [mounted, setMounted] = useState(false);

  // 註冊載入項目
  useEffect(() => {
    if (!mounted) {
      addItem({
        id,
        priority,
        loader,
        timeout,
        retries,
        dependencies,
        cache: enableCache,
      });
      setMounted(true);
    }
  }, [id, priority, loader, timeout, retries, dependencies, enableCache, addItem, mounted]);

  // 自動開始載入
  useEffect(() => {
    if (mounted && autoStart && !isLoaded(id) && !isLoading(id) && !hasError(id)) {
      startLoad(id);
    }
  }, [id, mounted, autoStart, isLoaded, isLoading, hasError, startLoad]);

  const loadState = getLoadState(id);

  const reload = useCallback(async () => {
    await startLoad(id);
  }, [id, startLoad]);

  const retry = useCallback(async () => {
    await retryLoad(id);
  }, [id, retryLoad]);

  return {
    data: loadState?.data || null,
    isLoading: isLoading(id),
    isLoaded: isLoaded(id),
    hasError: hasError(id),
    error: loadState?.error || null,
    progress: getProgress(id),
    reload,
    retry,
  };
}

/**
 * 批量載入 Hook
 */
export function useProgressiveLoadBatch<T>(
  items: Array<{
    id: string;
    loader: () => Promise<T>;
    priority?: TeslaLoadPriority;
    timeout?: number;
    retries?: number;
    dependencies?: string[];
  }>,
  options: {
    enableCache?: boolean;
    autoStart?: boolean;
    sequential?: boolean;
  } = {}
): {
  data: Record<string, T>;
  isLoading: boolean;
  isAllLoaded: boolean;
  hasAnyError: boolean;
  errors: Record<string, Error>;
  globalProgress: number;
  loadAll: () => Promise<void>;
  retryAll: () => Promise<void>;
  retryFailed: () => Promise<void>;
} {
  const {
    enableCache = true,
    autoStart = true,
    sequential = false,
  } = options;

  const {
    addItem,
    startLoad,
    retryLoad,
    getLoadState,
    isLoaded,
    isLoading,
    hasError,
    getProgress,
    preloadItems,
  } = useTeslaProgressiveLoader();

  const [mounted, setMounted] = useState(false);

  // 註冊所有載入項目
  useEffect(() => {
    if (!mounted) {
      items.forEach(item => {
        addItem({
          id: item.id,
          priority: item.priority || 'normal',
          loader: item.loader,
          timeout: item.timeout || 10000,
          retries: item.retries || 2,
          dependencies: item.dependencies,
          cache: enableCache,
        });
      });
      setMounted(true);
    }
  }, [items, enableCache, addItem, mounted]);

  // 自動開始載入
  useEffect(() => {
    if (mounted && autoStart) {
      if (sequential) {
        // 順序載入
        const loadSequentially = async () => {
          for (const item of items) {
            if (!isLoaded(item.id) && !isLoading(item.id) && !hasError(item.id)) {
              await startLoad(item.id).catch(() => {}); // 忽略錯誤，繼續下一個
            }
          }
        };
        loadSequentially();
      } else {
        // 並行載入
        const itemIds = items
          .filter(item => !isLoaded(item.id) && !isLoading(item.id) && !hasError(item.id))
          .map(item => item.id);
        
        if (itemIds.length > 0) {
          preloadItems(itemIds);
        }
      }
    }
  }, [mounted, autoStart, sequential, items, isLoaded, isLoading, hasError, startLoad, preloadItems]);

  // 收集數據和狀態
  const data: Record<string, T> = {};
  const errors: Record<string, Error> = {};
  let totalLoading = 0;
  let totalLoaded = 0;
  let totalErrors = 0;

  items.forEach(item => {
    const state = getLoadState(item.id);
    if (state?.data) {
      data[item.id] = state.data;
    }
    if (state?.error) {
      errors[item.id] = state.error;
    }
    if (isLoading(item.id)) totalLoading++;
    if (isLoaded(item.id)) totalLoaded++;
    if (hasError(item.id)) totalErrors++;
  });

  const loadAll = useCallback(async () => {
    const itemIds = items.map(item => item.id);
    if (sequential) {
      for (const id of itemIds) {
        await startLoad(id).catch(() => {});
      }
    } else {
      await preloadItems(itemIds);
    }
  }, [items, sequential, startLoad, preloadItems]);

  const retryAll = useCallback(async () => {
    const promises = items.map(item => retryLoad(item.id).catch(() => {}));
    await Promise.all(promises);
  }, [items, retryLoad]);

  const retryFailed = useCallback(async () => {
    const failedIds = items
      .filter(item => hasError(item.id))
      .map(item => item.id);
    
    const promises = failedIds.map(id => retryLoad(id).catch(() => {}));
    await Promise.all(promises);
  }, [items, hasError, retryLoad]);

  return {
    data,
    isLoading: totalLoading > 0,
    isAllLoaded: totalLoaded === items.length,
    hasAnyError: totalErrors > 0,
    errors,
    globalProgress: getProgress(),
    loadAll,
    retryAll,
    retryFailed,
  };
}

/**
 * 條件載入 Hook
 */
export function useConditionalLoad<T>(
  id: string,
  loader: () => Promise<T>,
  condition: boolean,
  options: UseProgressiveLoadOptions = {}
): UseProgressiveLoadReturn<T> {
  const {
    priority = 'normal',
    timeout = 10000,
    retries = 2,
    dependencies,
    enableCache = true,
  } = options;

  const {
    addItem,
    removeItem,
    startLoad,
    retryLoad,
    getLoadState,
    isLoaded,
    isLoading,
    hasError,
    getProgress,
  } = useTeslaProgressiveLoader();

  // 根據條件添加或移除載入項目
  useEffect(() => {
    if (condition) {
      addItem({
        id,
        priority,
        loader,
        timeout,
        retries,
        dependencies,
        cache: enableCache,
      });
    } else {
      removeItem(id);
    }

    return () => {
      if (condition) {
        removeItem(id);
      }
    };
  }, [
    condition,
    id,
    priority,
    loader,
    timeout,
    retries,
    dependencies,
    enableCache,
    addItem,
    removeItem,
  ]);

  const loadState = getLoadState(id);

  const reload = useCallback(async () => {
    if (condition) {
      await startLoad(id);
    }
  }, [condition, id, startLoad]);

  const retry = useCallback(async () => {
    if (condition) {
      await retryLoad(id);
    }
  }, [condition, id, retryLoad]);

  return {
    data: loadState?.data || null,
    isLoading: condition ? isLoading(id) : false,
    isLoaded: condition ? isLoaded(id) : false,
    hasError: condition ? hasError(id) : false,
    error: loadState?.error || null,
    progress: condition ? getProgress(id) : 0,
    reload,
    retry,
  };
}

/**
 * 依賴載入 Hook
 */
export function useDependentLoad<T>(
  id: string,
  loader: () => Promise<T>,
  dependencyIds: string[],
  options: UseProgressiveLoadOptions = {}
): UseProgressiveLoadReturn<T> & {
  dependenciesLoaded: boolean;
  dependencyErrors: string[];
} {
  const { isLoaded, hasError } = useTeslaProgressiveLoader();

  // 檢查依賴狀態
  const dependenciesLoaded = dependencyIds.every(depId => isLoaded(depId));
  const dependencyErrors = dependencyIds.filter(depId => hasError(depId));

  const result = useProgressiveLoad(id, loader, {
    ...options,
    dependencies: dependencyIds,
    autoStart: dependenciesLoaded && dependencyErrors.length === 0,
  });

  return {
    ...result,
    dependenciesLoaded,
    dependencyErrors,
  };
}

/**
 * 階段載入管理 Hook
 */
export function useStageLoadManager(
  stages: TeslaLoadPriority[] = ['critical', 'high', 'normal', 'low', 'background']
): {
  currentStage: TeslaLoadPriority | null;
  stageIndex: number;
  totalStages: number;
  progress: number;
  isCompleted: boolean;
  startNextStage: () => Promise<void>;
  startAllStages: () => Promise<void>;
  resetStages: () => void;
} {
  const { startStageLoad } = useTeslaProgressiveLoader();
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const currentStage = currentStageIndex < stages.length ? stages[currentStageIndex] : null;
  const progress = Math.round((currentStageIndex / stages.length) * 100);

  const startNextStage = useCallback(async () => {
    if (currentStageIndex < stages.length) {
      await startStageLoad(stages[currentStageIndex]);
      setCurrentStageIndex(prev => {
        const nextIndex = prev + 1;
        if (nextIndex >= stages.length) {
          setIsCompleted(true);
        }
        return nextIndex;
      });
    }
  }, [currentStageIndex, stages, startStageLoad]);

  const startAllStages = useCallback(async () => {
    for (let i = currentStageIndex; i < stages.length; i++) {
      await startStageLoad(stages[i]);
      setCurrentStageIndex(i + 1);
    }
    setIsCompleted(true);
  }, [currentStageIndex, stages, startStageLoad]);

  const resetStages = useCallback(() => {
    setCurrentStageIndex(0);
    setIsCompleted(false);
  }, []);

  return {
    currentStage,
    stageIndex: currentStageIndex,
    totalStages: stages.length,
    progress,
    isCompleted,
    startNextStage,
    startAllStages,
    resetStages,
  };
}