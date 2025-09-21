/**
 * ProgressiveLoader - Tesla 漸進式載入系統
 * 
 * 智能優先級載入控制，確保關鍵內容優先顯示
 * 支援內容分層載入和性能自適應
 */

'use client';

import React, { 
  createContext, 
  useContext, 
  useCallback, 
  useEffect, 
  useState, 
  useRef,
  useMemo,
  ReactNode 
} from 'react';
import { TeslaSkeleton } from '@/components/ui/TeslaSkeleton';
import { TeslaLoader } from '@/components/ui/TeslaLoader';
import { useTeslaLoadingSystem } from './TeslaLoadingSystem';
import { useTeslaAnimation } from '@/hooks/use-tesla-animation';

// 載入優先級定義
export type TeslaLoadPriority = 'critical' | 'high' | 'normal' | 'low' | 'background';

// 載入階段定義
export type TeslaLoadStage = 'pending' | 'loading' | 'loaded' | 'error' | 'timeout';

// 載入項目配置
export interface TeslaLoadItem {
  id: string;
  priority: TeslaLoadPriority;
  loader: () => Promise<any>;
  fallback?: ReactNode;
  timeout?: number;
  retries?: number;
  dependencies?: string[];
  estimatedTime?: number;
  cache?: boolean;
}

// 載入狀態
interface TeslaLoadState {
  stage: TeslaLoadStage;
  data?: any;
  error?: Error;
  progress: number;
  startTime: number;
  endTime?: number;
  retryCount: number;
}

// 載入管理器狀態
interface TeslaProgressiveLoaderState {
  items: Record<string, TeslaLoadItem>;
  states: Record<string, TeslaLoadState>;
  queue: string[];
  activeLoads: Set<string>;
  completedLoads: Set<string>;
  failedLoads: Set<string>;
  globalProgress: number;
  currentStage: TeslaLoadPriority;
  performanceMode: 'high' | 'normal' | 'low';
  cache: Map<string, any>;
}

// 優先級順序
const priorityOrder: Record<TeslaLoadPriority, number> = {
  critical: 5,
  high: 4,
  normal: 3,
  low: 2,
  background: 1,
};

// 性能模式配置
const performanceConfigs = {
  high: {
    maxConcurrent: 6,
    timeoutMultiplier: 1,
    retryDelay: 500,
    stageDelay: 0,
  },
  normal: {
    maxConcurrent: 4,
    timeoutMultiplier: 1.5,
    retryDelay: 1000,
    stageDelay: 100,
  },
  low: {
    maxConcurrent: 2,
    timeoutMultiplier: 2,
    retryDelay: 2000,
    stageDelay: 300,
  },
};

// Context 定義
interface TeslaProgressiveLoaderContextType {
  state: TeslaProgressiveLoaderState;
  addItem: (item: TeslaLoadItem) => void;
  removeItem: (id: string) => void;
  startLoad: (id: string) => Promise<void>;
  retryLoad: (id: string) => Promise<void>;
  clearCache: (id?: string) => void;
  getLoadState: (id: string) => TeslaLoadState | undefined;
  isLoaded: (id: string) => boolean;
  isLoading: (id: string) => boolean;
  hasError: (id: string) => boolean;
  getProgress: (id?: string) => number;
  setPerformanceMode: (mode: 'high' | 'normal' | 'low') => void;
  startStageLoad: (priority: TeslaLoadPriority) => Promise<void>;
  preloadItems: (ids: string[]) => Promise<void>;
}

const TeslaProgressiveLoaderContext = createContext<TeslaProgressiveLoaderContextType | null>(null);

// Provider 組件
interface TeslaProgressiveLoaderProviderProps {
  children: ReactNode;
  maxConcurrent?: number;
  enableCache?: boolean;
  enableAutoRetry?: boolean;
  performanceMode?: 'high' | 'normal' | 'low';
  onStageComplete?: (stage: TeslaLoadPriority) => void;
  onAllComplete?: () => void;
  onError?: (id: string, error: Error) => void;
}

export const TeslaProgressiveLoaderProvider: React.FC<TeslaProgressiveLoaderProviderProps> = ({
  children,
  maxConcurrent,
  enableCache = true,
  enableAutoRetry = true,
  performanceMode: initialPerformanceMode = 'normal',
  onStageComplete,
  onAllComplete,
  onError,
}) => {
  const [state, setState] = useState<TeslaProgressiveLoaderState>(() => ({
    items: {},
    states: {},
    queue: [],
    activeLoads: new Set(),
    completedLoads: new Set(),
    failedLoads: new Set(),
    globalProgress: 0,
    currentStage: 'critical',
    performanceMode: initialPerformanceMode,
    cache: new Map(),
  }));

  const loadingPromises = useRef<Map<string, Promise<any>>>(new Map());
  const { addTask, updateProgress, completeTask, failTask } = useTeslaLoadingSystem();

  // 設備性能檢測
  useEffect(() => {
    const detectPerformance = () => {
      const connection = (navigator as any).connection;
      const cores = navigator.hardwareConcurrency || 4;
      const memory = (performance as any).memory?.usedJSHeapSize || 0;

      let detectedMode: 'high' | 'normal' | 'low' = 'normal';

      if (connection) {
        if (connection.effectiveType === '4g' && cores >= 8) {
          detectedMode = 'high';
        } else if (connection.effectiveType === '3g' || cores <= 2) {
          detectedMode = 'low';
        }
      }

      if (memory > 100 * 1024 * 1024) { // > 100MB
        detectedMode = 'low';
      }

      setState(prev => ({ ...prev, performanceMode: detectedMode }));
    };

    detectPerformance();
  }, []);

  // 計算全局進度
  const calculateGlobalProgress = useCallback((states: Record<string, TeslaLoadState>) => {
    const stateArray = Object.values(states);
    if (stateArray.length === 0) return 0;

    const totalProgress = stateArray.reduce((sum, state) => {
      switch (state.stage) {
        case 'loaded': return sum + 100;
        case 'loading': return sum + state.progress;
        case 'error': return sum + 0;
        default: return sum;
      }
    }, 0);

    return Math.round(totalProgress / stateArray.length);
  }, []);

  // 添加載入項目
  const addItem = useCallback((item: TeslaLoadItem) => {
    setState(prev => {
      const newItems = { ...prev.items, [item.id]: item };
      const newStates = {
        ...prev.states,
        [item.id]: {
          stage: 'pending' as TeslaLoadStage,
          progress: 0,
          startTime: Date.now(),
          retryCount: 0,
        },
      };

      // 按優先級排序佇列
      const newQueue = [...prev.queue, item.id].sort((a, b) => {
        const priorityA = newItems[a]?.priority || 'normal';
        const priorityB = newItems[b]?.priority || 'normal';
        return priorityOrder[priorityB] - priorityOrder[priorityA];
      });

      return {
        ...prev,
        items: newItems,
        states: newStates,
        queue: newQueue,
        globalProgress: calculateGlobalProgress(newStates),
      };
    });

    // 註冊到載入系統
    addTask({
      id: item.id,
      name: `載入項目: ${item.id}`,
      priority: item.priority === 'critical' ? 'critical' : 
               item.priority === 'high' ? 'high' : 'normal',
      timeout: item.timeout,
    });
  }, [addTask, calculateGlobalProgress]);

  // 移除載入項目
  const removeItem = useCallback((id: string) => {
    setState(prev => {
      const { [id]: removedItem, ...remainingItems } = prev.items;
      const { [id]: removedState, ...remainingStates } = prev.states;
      
      const newActiveLoads = new Set(prev.activeLoads);
      const newCompletedLoads = new Set(prev.completedLoads);
      const newFailedLoads = new Set(prev.failedLoads);
      
      newActiveLoads.delete(id);
      newCompletedLoads.delete(id);
      newFailedLoads.delete(id);

      return {
        ...prev,
        items: remainingItems,
        states: remainingStates,
        queue: prev.queue.filter(queueId => queueId !== id),
        activeLoads: newActiveLoads,
        completedLoads: newCompletedLoads,
        failedLoads: newFailedLoads,
        globalProgress: calculateGlobalProgress(remainingStates),
      };
    });

    loadingPromises.current.delete(id);
  }, [calculateGlobalProgress]);

  // 執行載入
  const executeLoad = useCallback(async (id: string): Promise<any> => {
    const item = state.items[id];
    if (!item) throw new Error(`載入項目 ${id} 不存在`);

    // 檢查快取
    if (enableCache && state.cache.has(id)) {
      return state.cache.get(id);
    }

    // 檢查依賴
    if (item.dependencies) {
      for (const depId of item.dependencies) {
        if (!state.completedLoads.has(depId)) {
          throw new Error(`依賴項目 ${depId} 尚未完成`);
        }
      }
    }

    // 更新狀態為載入中
    setState(prev => ({
      ...prev,
      states: {
        ...prev.states,
        [id]: {
          ...prev.states[id],
          stage: 'loading',
          startTime: Date.now(),
        },
      },
      activeLoads: new Set([...prev.activeLoads, id]),
    }));

    try {
      const config = performanceConfigs[state.performanceMode];
      const timeout = (item.timeout || 10000) * config.timeoutMultiplier;

      // 建立載入 Promise
      const loadPromise = Promise.race([
        item.loader(),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('載入超時')), timeout)
        ),
      ]);

      // 模擬進度更新
      const progressInterval = setInterval(() => {
        setState(prev => {
          const currentState = prev.states[id];
          if (currentState?.stage === 'loading' && currentState.progress < 90) {
            const newProgress = Math.min(currentState.progress + Math.random() * 20, 90);
            updateProgress(id, newProgress);
            
            return {
              ...prev,
              states: {
                ...prev.states,
                [id]: {
                  ...currentState,
                  progress: newProgress,
                },
              },
              globalProgress: calculateGlobalProgress({
                ...prev.states,
                [id]: { ...currentState, progress: newProgress },
              }),
            };
          }
          return prev;
        });
      }, 100);

      const result = await loadPromise;
      clearInterval(progressInterval);

      // 更新狀態為已完成
      setState(prev => {
        const newActiveLoads = new Set(prev.activeLoads);
        const newCompletedLoads = new Set(prev.completedLoads);
        newActiveLoads.delete(id);
        newCompletedLoads.add(id);

        const newStates = {
          ...prev.states,
          [id]: {
            ...prev.states[id],
            stage: 'loaded' as TeslaLoadStage,
            data: result,
            progress: 100,
            endTime: Date.now(),
          },
        };

        return {
          ...prev,
          states: newStates,
          activeLoads: newActiveLoads,
          completedLoads: newCompletedLoads,
          globalProgress: calculateGlobalProgress(newStates),
        };
      });

      // 快取結果
      if (enableCache && item.cache !== false) {
        state.cache.set(id, result);
      }

      completeTask(id);
      return result;

    } catch (error) {
      // 處理錯誤
      setState(prev => {
        const newActiveLoads = new Set(prev.activeLoads);
        const newFailedLoads = new Set(prev.failedLoads);
        newActiveLoads.delete(id);
        newFailedLoads.add(id);

        const newStates = {
          ...prev.states,
          [id]: {
            ...prev.states[id],
            stage: 'error' as TeslaLoadStage,
            error: error as Error,
            endTime: Date.now(),
          },
        };

        return {
          ...prev,
          states: newStates,
          activeLoads: newActiveLoads,
          failedLoads: newFailedLoads,
          globalProgress: calculateGlobalProgress(newStates),
        };
      });

      failTask(id, (error as Error).message);
      
      if (onError) {
        onError(id, error as Error);
      }

      // 自動重試
      if (enableAutoRetry && state.states[id].retryCount < (item.retries || 2)) {
        const config = performanceConfigs[state.performanceMode];
        setTimeout(() => {
          retryLoad(id);
        }, config.retryDelay * (state.states[id].retryCount + 1));
      }

      throw error;
    }
  }, [state, enableCache, updateProgress, completeTask, failTask, onError, calculateGlobalProgress]);

  // 開始載入
  const startLoad = useCallback(async (id: string): Promise<void> => {
    if (loadingPromises.current.has(id)) {
      return loadingPromises.current.get(id);
    }

    const promise = executeLoad(id);
    loadingPromises.current.set(id, promise);

    try {
      await promise;
    } finally {
      loadingPromises.current.delete(id);
    }
  }, [executeLoad]);

  // 重試載入
  const retryLoad = useCallback(async (id: string): Promise<void> => {
    setState(prev => ({
      ...prev,
      states: {
        ...prev.states,
        [id]: {
          ...prev.states[id],
          stage: 'pending',
          retryCount: prev.states[id].retryCount + 1,
        },
      },
      failedLoads: new Set([...prev.failedLoads].filter(fId => fId !== id)),
    }));

    return startLoad(id);
  }, [startLoad]);

  // 清除快取
  const clearCache = useCallback((id?: string) => {
    setState(prev => {
      const newCache = new Map(prev.cache);
      if (id) {
        newCache.delete(id);
      } else {
        newCache.clear();
      }
      return { ...prev, cache: newCache };
    });
  }, []);

  // 工具函數
  const getLoadState = useCallback((id: string) => state.states[id], [state.states]);
  const isLoaded = useCallback((id: string) => state.completedLoads.has(id), [state.completedLoads]);
  const isLoading = useCallback((id: string) => state.activeLoads.has(id), [state.activeLoads]);
  const hasError = useCallback((id: string) => state.failedLoads.has(id), [state.failedLoads]);
  const getProgress = useCallback((id?: string) => {
    if (id) return state.states[id]?.progress || 0;
    return state.globalProgress;
  }, [state.states, state.globalProgress]);

  // 設定性能模式
  const setPerformanceMode = useCallback((mode: 'high' | 'normal' | 'low') => {
    setState(prev => ({ ...prev, performanceMode: mode }));
  }, []);

  // 階段載入
  const startStageLoad = useCallback(async (priority: TeslaLoadPriority): Promise<void> => {
    const config = performanceConfigs[state.performanceMode];
    const stageItems = Object.values(state.items)
      .filter(item => item.priority === priority && !state.completedLoads.has(item.id))
      .slice(0, maxConcurrent || config.maxConcurrent);

    setState(prev => ({ ...prev, currentStage: priority }));

    const promises = stageItems.map(item => startLoad(item.id));
    
    try {
      await Promise.allSettled(promises);
      
      if (onStageComplete) {
        onStageComplete(priority);
      }

      // 檢查是否所有項目都完成
      const allCompleted = Object.keys(state.items).every(id => 
        state.completedLoads.has(id) || state.failedLoads.has(id)
      );

      if (allCompleted && onAllComplete) {
        onAllComplete();
      }
    } catch (error) {
      console.error(`階段 ${priority} 載入失敗:`, error);
    }

    // 階段間延遲
    if (config.stageDelay > 0) {
      await new Promise(resolve => setTimeout(resolve, config.stageDelay));
    }
  }, [state, maxConcurrent, startLoad, onStageComplete, onAllComplete]);

  // 預載入
  const preloadItems = useCallback(async (ids: string[]): Promise<void> => {
    const promises = ids
      .filter(id => state.items[id] && !state.completedLoads.has(id))
      .map(id => startLoad(id));
    
    await Promise.allSettled(promises);
  }, [state.items, state.completedLoads, startLoad]);

  const contextValue = useMemo(() => ({
    state,
    addItem,
    removeItem,
    startLoad,
    retryLoad,
    clearCache,
    getLoadState,
    isLoaded,
    isLoading,
    hasError,
    getProgress,
    setPerformanceMode,
    startStageLoad,
    preloadItems,
  }), [
    state,
    addItem,
    removeItem,
    startLoad,
    retryLoad,
    clearCache,
    getLoadState,
    isLoaded,
    isLoading,
    hasError,
    getProgress,
    setPerformanceMode,
    startStageLoad,
    preloadItems,
  ]);

  return (
    <TeslaProgressiveLoaderContext.Provider value={contextValue}>
      {children}
    </TeslaProgressiveLoaderContext.Provider>
  );
};

// Hook 使用
export const useTeslaProgressiveLoader = () => {
  const context = useContext(TeslaProgressiveLoaderContext);
  if (!context) {
    throw new Error('useTeslaProgressiveLoader must be used within a TeslaProgressiveLoaderProvider');
  }
  return context;
};

// 漸進式載入組件
interface TeslaProgressiveComponentProps {
  id: string;
  priority: TeslaLoadPriority;
  loader: () => Promise<any>;
  children: (data: any, state: TeslaLoadState) => ReactNode;
  fallback?: ReactNode;
  errorFallback?: (error: Error, retry: () => void) => ReactNode;
  timeout?: number;
  retries?: number;
  dependencies?: string[];
  enableCache?: boolean;
  className?: string;
}

export const TeslaProgressiveComponent: React.FC<TeslaProgressiveComponentProps> = ({
  id,
  priority,
  loader,
  children,
  fallback,
  errorFallback,
  timeout = 10000,
  retries = 2,
  dependencies,
  enableCache = true,
  className = '',
}) => {
  const { 
    addItem, 
    startLoad, 
    retryLoad, 
    getLoadState, 
    isLoaded, 
    isLoading, 
    hasError 
  } = useTeslaProgressiveLoader();
  
  const { ref, isAnimating } = useTeslaAnimation({
    variant: 'teslaEntrance',
    duration: 600,
  });

  const [mounted, setMounted] = useState(false);

  // 組件掛載時註冊載入項目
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

  // 自動開始載入（根據優先級）
  useEffect(() => {
    if (mounted && !isLoaded(id) && !isLoading(id) && !hasError(id)) {
      if (priority === 'critical' || priority === 'high') {
        startLoad(id);
      }
    }
  }, [id, priority, mounted, isLoaded, isLoading, hasError, startLoad]);

  const loadState = getLoadState(id);

  if (!loadState) {
    return fallback || <TeslaSkeleton className={className} />;
  }

  // 載入中狀態
  if (loadState.stage === 'loading') {
    return (
      <div className={className}>
        {fallback || (
          <TeslaSkeleton 
            variant="custom"
            className="h-32"
          />
        )}
      </div>
    );
  }

  // 錯誤狀態
  if (loadState.stage === 'error') {
    if (errorFallback) {
      return (
        <div className={className}>
          {errorFallback(loadState.error!, () => retryLoad(id))}
        </div>
      );
    }

    return (
      <div className={`${className} p-4 bg-tesla-alert-red-500/10 border border-tesla-alert-red-500/20 rounded-lg`}>
        <div className="text-tesla-alert-red-400 text-sm font-medium mb-2">
          載入失敗
        </div>
        <div className="text-tesla-foreground/70 text-xs mb-3">
          {loadState.error?.message || '未知錯誤'}
        </div>
        <button
          onClick={() => retryLoad(id)}
          className="px-3 py-1 bg-tesla-alert-red-500 text-white text-xs rounded hover:bg-tesla-alert-red-600 transition-colors"
        >
          重試載入
        </button>
      </div>
    );
  }

  // 載入完成狀態
  if (loadState.stage === 'loaded') {
    return (
      <div ref={ref as any} className={className}>
        {children(loadState.data, loadState)}
      </div>
    );
  }

  // 待載入狀態
  return fallback || <TeslaSkeleton className={className} />;
};

// 階段載入控制組件
interface TeslaStageLoaderProps {
  stages?: TeslaLoadPriority[];
  autoStart?: boolean;
  showProgress?: boolean;
  className?: string;
  children?: ReactNode;
}

export const TeslaStageLoader: React.FC<TeslaStageLoaderProps> = ({
  stages = ['critical', 'high', 'normal', 'low', 'background'],
  autoStart = true,
  showProgress = true,
  className = '',
  children,
}) => {
  const { startStageLoad, state } = useTeslaProgressiveLoader();
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // 自動開始階段載入
  useEffect(() => {
    if (autoStart && currentStageIndex < stages.length && !isLoading) {
      const stage = stages[currentStageIndex];
      setIsLoading(true);
      
      startStageLoad(stage).finally(() => {
        setIsLoading(false);
        setCurrentStageIndex(prev => prev + 1);
      });
    }
  }, [autoStart, currentStageIndex, stages, isLoading, startStageLoad]);

  const currentStage = stages[currentStageIndex];
  const progress = Math.round((currentStageIndex / stages.length) * 100);

  if (currentStageIndex >= stages.length) {
    return <>{children}</>;
  }

  return (
    <div className={`${className} flex flex-col items-center justify-center p-8`}>
      <TeslaLoader
        variant="electric"
        size="lg"
        message={`載入階段: ${currentStage}`}
        progress={showProgress ? progress : undefined}
      />
      
      {showProgress && (
        <div className="mt-4 w-full max-w-md">
          <div className="flex justify-between text-sm text-tesla-foreground/70 mb-2">
            <span>載入進度</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full h-2 bg-tesla-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-tesla-electric-blue-400 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-2 text-xs text-tesla-foreground/50 text-center">
            階段 {currentStageIndex + 1} / {stages.length}: {currentStage}
          </div>
        </div>
      )}
    </div>
  );
};

export default TeslaProgressiveComponent;