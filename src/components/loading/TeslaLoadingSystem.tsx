/**
 * TeslaLoadingSystem - Tesla 智能載入系統
 * 
 * 統一管理全局載入狀態，支援多種載入狀態和優先級管理
 */

'use client';

import React, { createContext, useContext, useCallback, useReducer, useEffect, useMemo } from 'react';
import { TeslaLoader, TeslaLoaderProps } from '@/components/ui/TeslaLoader';
import { TeslaSkeleton } from '@/components/ui/TeslaSkeleton';

// 載入狀態類型
export type TeslaLoadingState = 
  | 'idle' 
  | 'loading' 
  | 'success' 
  | 'error' 
  | 'timeout';

// 載入優先級
export type TeslaLoadingPriority = 'low' | 'normal' | 'high' | 'critical';

// 載入任務配置
export interface TeslaLoadingTask {
  id: string;
  name: string;
  state: TeslaLoadingState;
  priority: TeslaLoadingPriority;
  progress?: number;
  message?: string;
  error?: string;
  startTime?: number;
  endTime?: number;
  timeout?: number;
  dependencies?: string[];
  onComplete?: () => void;
  onError?: (error: Error) => void;
  onTimeout?: () => void;
}

// 載入系統狀態
interface TeslaLoadingSystemState {
  tasks: Record<string, TeslaLoadingTask>;
  globalLoading: boolean;
  globalProgress: number;
  currentPriority: TeslaLoadingPriority;
  queue: string[];
  history: Array<{
    taskId: string;
    action: string;
    timestamp: number;
    duration?: number;
  }>;
}

// 操作類型
type TeslaLoadingAction = 
  | { type: 'ADD_TASK'; payload: TeslaLoadingTask }
  | { type: 'UPDATE_TASK'; payload: { id: string; updates: Partial<TeslaLoadingTask> } }
  | { type: 'REMOVE_TASK'; payload: string }
  | { type: 'START_TASK'; payload: string }
  | { type: 'COMPLETE_TASK'; payload: string }
  | { type: 'FAIL_TASK'; payload: { id: string; error: string } }
  | { type: 'TIMEOUT_TASK'; payload: string }
  | { type: 'UPDATE_PROGRESS'; payload: { id: string; progress: number; message?: string } }
  | { type: 'CLEAR_ALL' }
  | { type: 'SET_PRIORITY'; payload: TeslaLoadingPriority };

// 初始狀態
const initialState: TeslaLoadingSystemState = {
  tasks: {},
  globalLoading: false,
  globalProgress: 0,
  currentPriority: 'normal',
  queue: [],
  history: [],
};

// 優先級排序
const priorityOrder = { critical: 4, high: 3, normal: 2, low: 1 };

// Reducer 函數
function loadingReducer(state: TeslaLoadingSystemState, action: TeslaLoadingAction): TeslaLoadingSystemState {
  switch (action.type) {
    case 'ADD_TASK': {
      const task = { ...action.payload, startTime: Date.now() };
      const newTasks = { ...state.tasks, [task.id]: task };
      
      // 按優先級排序佇列
      const newQueue = [...state.queue, task.id]
        .sort((a, b) => {
          const taskA = newTasks[a];
          const taskB = newTasks[b];
          return priorityOrder[taskB.priority] - priorityOrder[taskA.priority];
        });

      const globalLoading = Object.values(newTasks).some(t => t.state === 'loading');
      const globalProgress = calculateGlobalProgress(newTasks);

      return {
        ...state,
        tasks: newTasks,
        queue: newQueue,
        globalLoading,
        globalProgress,
        history: [...state.history, { taskId: task.id, action: 'ADD', timestamp: Date.now() }],
      };
    }

    case 'UPDATE_TASK': {
      const { id, updates } = action.payload;
      const existingTask = state.tasks[id];
      if (!existingTask) return state;

      const updatedTask = { ...existingTask, ...updates };
      const newTasks = { ...state.tasks, [id]: updatedTask };
      
      const globalLoading = Object.values(newTasks).some(t => t.state === 'loading');
      const globalProgress = calculateGlobalProgress(newTasks);

      return {
        ...state,
        tasks: newTasks,
        globalLoading,
        globalProgress,
        history: [...state.history, { taskId: id, action: 'UPDATE', timestamp: Date.now() }],
      };
    }

    case 'START_TASK': {
      const taskId = action.payload;
      const task = state.tasks[taskId];
      if (!task || task.state !== 'idle') return state;

      const updatedTask = { ...task, state: 'loading' as TeslaLoadingState, startTime: Date.now() };
      const newTasks = { ...state.tasks, [taskId]: updatedTask };
      
      return {
        ...state,
        tasks: newTasks,
        globalLoading: true,
        history: [...state.history, { taskId, action: 'START', timestamp: Date.now() }],
      };
    }

    case 'COMPLETE_TASK': {
      const taskId = action.payload;
      const task = state.tasks[taskId];
      if (!task) return state;

      const duration = task.startTime ? Date.now() - task.startTime : 0;
      const updatedTask = { ...task, state: 'success' as TeslaLoadingState, endTime: Date.now() };
      const newTasks = { ...state.tasks, [taskId]: updatedTask };
      
      const globalLoading = Object.values(newTasks).some(t => t.state === 'loading');
      const globalProgress = calculateGlobalProgress(newTasks);

      return {
        ...state,
        tasks: newTasks,
        globalLoading,
        globalProgress,
        queue: state.queue.filter(id => id !== taskId),
        history: [...state.history, { taskId, action: 'COMPLETE', timestamp: Date.now(), duration }],
      };
    }

    case 'FAIL_TASK': {
      const { id, error } = action.payload;
      const task = state.tasks[id];
      if (!task) return state;

      const duration = task.startTime ? Date.now() - task.startTime : 0;
      const updatedTask = { ...task, state: 'error' as TeslaLoadingState, error, endTime: Date.now() };
      const newTasks = { ...state.tasks, [id]: updatedTask };
      
      const globalLoading = Object.values(newTasks).some(t => t.state === 'loading');

      return {
        ...state,
        tasks: newTasks,
        globalLoading,
        queue: state.queue.filter(taskId => taskId !== id),
        history: [...state.history, { taskId: id, action: 'FAIL', timestamp: Date.now(), duration }],
      };
    }

    case 'UPDATE_PROGRESS': {
      const { id, progress, message } = action.payload;
      const task = state.tasks[id];
      if (!task) return state;

      const updatedTask = { ...task, progress, message };
      const newTasks = { ...state.tasks, [id]: updatedTask };
      const globalProgress = calculateGlobalProgress(newTasks);

      return {
        ...state,
        tasks: newTasks,
        globalProgress,
      };
    }

    case 'REMOVE_TASK': {
      const taskId = action.payload;
      const { [taskId]: removed, ...remainingTasks } = state.tasks;
      
      const globalLoading = Object.values(remainingTasks).some(t => t.state === 'loading');
      const globalProgress = calculateGlobalProgress(remainingTasks);

      return {
        ...state,
        tasks: remainingTasks,
        globalLoading,
        globalProgress,
        queue: state.queue.filter(id => id !== taskId),
      };
    }

    case 'CLEAR_ALL': {
      return {
        ...initialState,
        history: state.history, // 保留歷史紀錄
      };
    }

    case 'SET_PRIORITY': {
      return {
        ...state,
        currentPriority: action.payload,
      };
    }

    default:
      return state;
  }
}

// 計算全局進度
function calculateGlobalProgress(tasks: Record<string, TeslaLoadingTask>): number {
  const taskArray = Object.values(tasks);
  if (taskArray.length === 0) return 0;

  const totalProgress = taskArray.reduce((sum, task) => {
    if (task.state === 'success') return sum + 100;
    if (task.state === 'loading') return sum + (task.progress || 0);
    return sum;
  }, 0);

  return Math.round(totalProgress / taskArray.length);
}

// Context 定義
interface TeslaLoadingContextType {
  // 狀態
  state: TeslaLoadingSystemState;
  
  // 操作函數
  addTask: (task: Omit<TeslaLoadingTask, 'state' | 'startTime'>) => void;
  updateTask: (id: string, updates: Partial<TeslaLoadingTask>) => void;
  removeTask: (id: string) => void;
  startTask: (id: string) => void;
  completeTask: (id: string) => void;
  failTask: (id: string, error: string) => void;
  updateProgress: (id: string, progress: number, message?: string) => void;
  clearAll: () => void;
  
  // 工具函數
  getTask: (id: string) => TeslaLoadingTask | undefined;
  getTasksByPriority: (priority: TeslaLoadingPriority) => TeslaLoadingTask[];
  getActiveTasks: () => TeslaLoadingTask[];
  isLoading: (id?: string) => boolean;
  getProgress: (id?: string) => number;
  
  // 進階函數
  createTaskGroup: (tasks: Array<Omit<TeslaLoadingTask, 'state' | 'startTime'>>) => void;
  executeSequentially: (taskIds: string[]) => Promise<void>;
  executeParallel: (taskIds: string[]) => Promise<void>;
}

const TeslaLoadingContext = createContext<TeslaLoadingContextType | null>(null);

// Provider 組件
interface TeslaLoadingProviderProps {
  children: React.ReactNode;
  defaultPriority?: TeslaLoadingPriority;
  maxHistory?: number;
  enableAutoCleanup?: boolean;
  cleanupDelay?: number;
}

export const TeslaLoadingProvider: React.FC<TeslaLoadingProviderProps> = ({
  children,
  defaultPriority = 'normal',
  maxHistory = 100,
  enableAutoCleanup = true,
  cleanupDelay = 5000,
}) => {
  const [state, dispatch] = useReducer(loadingReducer, {
    ...initialState,
    currentPriority: defaultPriority,
  });

  // 自動清理完成的任務
  useEffect(() => {
    if (!enableAutoCleanup) return;

    const timer = setInterval(() => {
      const now = Date.now();
      Object.values(state.tasks).forEach(task => {
        if (
          (task.state === 'success' || task.state === 'error') &&
          task.endTime &&
          now - task.endTime > cleanupDelay
        ) {
          dispatch({ type: 'REMOVE_TASK', payload: task.id });
        }
      });
    }, cleanupDelay);

    return () => clearInterval(timer);
  }, [state.tasks, enableAutoCleanup, cleanupDelay]);

  // 歷史紀錄限制
  useEffect(() => {
    if (state.history.length > maxHistory) {
      const newHistory = state.history.slice(-maxHistory);
      // 這裡不直接修改 state，而是當作參考資訊
    }
  }, [state.history.length, maxHistory]);

  // 操作函數
  const addTask = useCallback((task: Omit<TeslaLoadingTask, 'state' | 'startTime'>) => {
    const fullTask: TeslaLoadingTask = {
      ...task,
      state: 'idle',
    };
    dispatch({ type: 'ADD_TASK', payload: fullTask });
  }, []);

  const updateTask = useCallback((id: string, updates: Partial<TeslaLoadingTask>) => {
    dispatch({ type: 'UPDATE_TASK', payload: { id, updates } });
  }, []);

  const removeTask = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_TASK', payload: id });
  }, []);

  const startTask = useCallback((id: string) => {
    dispatch({ type: 'START_TASK', payload: id });
  }, []);

  const completeTask = useCallback((id: string) => {
    const task = state.tasks[id];
    if (task?.onComplete) {
      task.onComplete();
    }
    dispatch({ type: 'COMPLETE_TASK', payload: id });
  }, [state.tasks]);

  const failTask = useCallback((id: string, error: string) => {
    const task = state.tasks[id];
    if (task?.onError) {
      task.onError(new Error(error));
    }
    dispatch({ type: 'FAIL_TASK', payload: { id, error } });
  }, [state.tasks]);

  const updateProgress = useCallback((id: string, progress: number, message?: string) => {
    dispatch({ type: 'UPDATE_PROGRESS', payload: { id, progress, message } });
  }, []);

  const clearAll = useCallback(() => {
    dispatch({ type: 'CLEAR_ALL' });
  }, []);

  // 工具函數
  const getTask = useCallback((id: string) => state.tasks[id], [state.tasks]);

  const getTasksByPriority = useCallback((priority: TeslaLoadingPriority) => {
    return Object.values(state.tasks).filter(task => task.priority === priority);
  }, [state.tasks]);

  const getActiveTasks = useCallback(() => {
    return Object.values(state.tasks).filter(task => task.state === 'loading');
  }, [state.tasks]);

  const isLoading = useCallback((id?: string) => {
    if (id) {
      return state.tasks[id]?.state === 'loading';
    }
    return state.globalLoading;
  }, [state.tasks, state.globalLoading]);

  const getProgress = useCallback((id?: string) => {
    if (id) {
      return state.tasks[id]?.progress || 0;
    }
    return state.globalProgress;
  }, [state.tasks, state.globalProgress]);

  // 進階函數
  const createTaskGroup = useCallback((tasks: Array<Omit<TeslaLoadingTask, 'state' | 'startTime'>>) => {
    tasks.forEach(task => addTask(task));
  }, [addTask]);

  const executeSequentially = useCallback(async (taskIds: string[]) => {
    for (const taskId of taskIds) {
      const task = state.tasks[taskId];
      if (!task) continue;

      startTask(taskId);
      
      // 模擬任務執行
      await new Promise<void>((resolve, reject) => {
        const timeout = task.timeout ? setTimeout(() => {
          failTask(taskId, 'Task timeout');
          if (task.onTimeout) task.onTimeout();
          reject(new Error('Task timeout'));
        }, task.timeout) : null;

        // 這裡會由實際的業務邏輯完成任務
        setTimeout(() => {
          if (timeout) clearTimeout(timeout);
          completeTask(taskId);
          resolve();
        }, Math.random() * 2000 + 1000); // 模擬 1-3 秒完成
      });
    }
  }, [state.tasks, startTask, completeTask, failTask]);

  const executeParallel = useCallback(async (taskIds: string[]) => {
    const promises = taskIds.map(taskId => {
      const task = state.tasks[taskId];
      if (!task) return Promise.resolve();

      startTask(taskId);
      
      return new Promise<void>((resolve, reject) => {
        const timeout = task.timeout ? setTimeout(() => {
          failTask(taskId, 'Task timeout');
          if (task.onTimeout) task.onTimeout();
          reject(new Error('Task timeout'));
        }, task.timeout) : null;

        setTimeout(() => {
          if (timeout) clearTimeout(timeout);
          completeTask(taskId);
          resolve();
        }, Math.random() * 2000 + 1000);
      });
    });

    await Promise.all(promises);
  }, [state.tasks, startTask, completeTask, failTask]);

  const contextValue = useMemo(() => ({
    state,
    addTask,
    updateTask,
    removeTask,
    startTask,
    completeTask,
    failTask,
    updateProgress,
    clearAll,
    getTask,
    getTasksByPriority,
    getActiveTasks,
    isLoading,
    getProgress,
    createTaskGroup,
    executeSequentially,
    executeParallel,
  }), [
    state,
    addTask,
    updateTask,
    removeTask,
    startTask,
    completeTask,
    failTask,
    updateProgress,
    clearAll,
    getTask,
    getTasksByPriority,
    getActiveTasks,
    isLoading,
    getProgress,
    createTaskGroup,
    executeSequentially,
    executeParallel,
  ]);

  return (
    <TeslaLoadingContext.Provider value={contextValue}>
      {children}
    </TeslaLoadingContext.Provider>
  );
};

// Hook 使用
export const useTeslaLoadingSystem = () => {
  const context = useContext(TeslaLoadingContext);
  if (!context) {
    throw new Error('useTeslaLoadingSystem must be used within a TeslaLoadingProvider');
  }
  return context;
};

// 全局載入指示器組件
interface TeslaGlobalLoadingProps {
  showProgress?: boolean;
  showTasks?: boolean;
  position?: 'top' | 'bottom' | 'center';
  className?: string;
}

export const TeslaGlobalLoading: React.FC<TeslaGlobalLoadingProps> = ({
  showProgress = true,
  showTasks = false,
  position = 'top',
  className = '',
}) => {
  const { state, isLoading, getProgress } = useTeslaLoadingSystem();

  if (!isLoading()) return null;

  const positionClasses = {
    top: 'fixed top-0 left-0 right-0 z-50',
    bottom: 'fixed bottom-0 left-0 right-0 z-50',
    center: 'fixed inset-0 z-50 flex items-center justify-center',
  };

  const activeTasks = Object.values(state.tasks).filter(task => task.state === 'loading');
  const currentTask = activeTasks[0]; // 顯示第一個活躍任務

  if (position === 'center') {
    return (
      <div className={`${positionClasses[position]} ${className}`}>
        <div className="bg-tesla-background/80 backdrop-blur-sm p-8 rounded-lg border border-tesla-border">
          <TeslaLoader
            variant="electric"
            size="lg"
            message={currentTask?.message || currentTask?.name}
            progress={showProgress ? getProgress() : undefined}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`${positionClasses[position]} ${className}`}>
      <div className="bg-tesla-background/95 backdrop-blur-sm border-b border-tesla-border p-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <TeslaLoader variant="dots" size="sm" />
            
            {currentTask && (
              <div>
                <div className="text-sm font-medium text-tesla-foreground">
                  {currentTask.name}
                </div>
                {currentTask.message && (
                  <div className="text-xs text-tesla-foreground/70">
                    {currentTask.message}
                  </div>
                )}
              </div>
            )}
          </div>

          {showProgress && (
            <div className="flex items-center gap-3">
              <div className="text-sm text-tesla-foreground/70">
                {getProgress()}%
              </div>
              
              <div className="w-32 h-2 bg-tesla-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-tesla-electric-blue-400 transition-all duration-300"
                  style={{ width: `${getProgress()}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {showTasks && activeTasks.length > 1 && (
          <div className="mt-3 max-w-7xl mx-auto">
            <div className="text-xs text-tesla-foreground/60 mb-2">
              活躍任務 ({activeTasks.length})
            </div>
            <div className="flex gap-2 overflow-x-auto">
              {activeTasks.map(task => (
                <div 
                  key={task.id}
                  className="flex-shrink-0 px-2 py-1 bg-tesla-muted/50 rounded text-xs"
                >
                  {task.name}
                  {task.progress && (
                    <span className="ml-1 text-tesla-electric-blue-400">
                      {task.progress}%
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// 任務狀態顯示組件
interface TeslaTaskStatusProps {
  taskId: string;
  variant?: 'compact' | 'detailed';
  className?: string;
}

export const TeslaTaskStatus: React.FC<TeslaTaskStatusProps> = ({
  taskId,
  variant = 'compact',
  className = '',
}) => {
  const { getTask } = useTeslaLoadingSystem();
  const task = getTask(taskId);

  if (!task) return null;

  const statusColors = {
    idle: 'text-tesla-foreground/50',
    loading: 'text-tesla-electric-blue-400',
    success: 'text-tesla-neon-green-400',
    error: 'text-tesla-alert-red-400',
    timeout: 'text-tesla-energy-orange-400',
  };

  const statusIcons = {
    idle: '⏸️',
    loading: '🔄',
    success: '✓',
    error: '✗',
    timeout: '⏰',
  };

  if (variant === 'compact') {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <span className={statusColors[task.state]}>
          {statusIcons[task.state]}
        </span>
        <span className="text-sm text-tesla-foreground">{task.name}</span>
        {task.progress !== undefined && (
          <span className="text-xs text-tesla-foreground/70">
            {task.progress}%
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`p-4 bg-tesla-card rounded-lg border border-tesla-border ${className}`}>
      <div className="flex items-start justify-between mb-2">
        <div>
          <h4 className="font-medium text-tesla-foreground">{task.name}</h4>
          {task.message && (
            <p className="text-sm text-tesla-foreground/70 mt-1">{task.message}</p>
          )}
        </div>
        <div className={`flex items-center gap-1 ${statusColors[task.state]}`}>
          <span>{statusIcons[task.state]}</span>
          <span className="text-sm capitalize">{task.state}</span>
        </div>
      </div>

      {task.progress !== undefined && (
        <div className="mb-3">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-tesla-foreground/70">進度</span>
            <span className="text-tesla-foreground">{task.progress}%</span>
          </div>
          <div className="w-full h-2 bg-tesla-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-tesla-electric-blue-400 transition-all duration-300"
              style={{ width: `${task.progress}%` }}
            />
          </div>
        </div>
      )}

      {task.error && (
        <div className="text-sm text-tesla-alert-red-400 bg-tesla-alert-red-500/10 p-2 rounded">
          {task.error}
        </div>
      )}

      <div className="flex justify-between text-xs text-tesla-foreground/50 mt-3">
        <span>優先級: {task.priority}</span>
        {task.startTime && (
          <span>
            開始: {new Date(task.startTime).toLocaleTimeString()}
          </span>
        )}
      </div>
    </div>
  );
};

// 簡化的 TeslaLoadingSystem 組件
const TeslaLoadingSystem: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  return <div className="tesla-loading-system">{children}</div>;
};

export default TeslaLoadingSystem;