/**
 * Tesla Progressive Loader 使用範例
 * 
 * 展示漸進式載入系統的各種使用場景
 */

'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { TeslaButton } from '@/components/ui/TeslaButton';
import { TeslaCard } from '@/components/ui/TeslaCard';

// 模擬 KPI Card 組件
const TeslaKPICard: React.FC<{
  label: string;
  value: string | number;
  trend: 'up' | 'down' | 'stable';
  status: 'success' | 'warning' | 'danger';
  loading?: boolean;
}> = ({ label, value, trend, status, loading = false }) => (
  <div className="p-4 bg-tesla-bg-card border border-tesla-border-primary rounded-lg">
    <div className="text-sm text-tesla-fg-muted">{label}</div>
    <div className="text-2xl font-bold text-tesla-fg-primary">
      {loading ? '載入中...' : value}
    </div>
    <div className={`text-xs ${
      status === 'success' ? 'text-green-400' :
      status === 'warning' ? 'text-yellow-400' :
      'text-red-400'
    }`}>
      {trend === 'up' ? '↗' : trend === 'down' ? '↘' : '→'}
    </div>
  </div>
);

// 模擬 Progressive Loader 組件和 Hooks
const TeslaProgressiveLoaderProvider: React.FC<{
  children: React.ReactNode;
  maxConcurrent?: number;
  enableCache?: boolean;
  enableAutoRetry?: boolean;
  performanceMode?: string;
  onStageComplete?: (stage: string) => void;
  onAllComplete?: () => void;
  onError?: (id: string, error: any) => void;
}> = ({ children }) => <div>{children}</div>;

const TeslaProgressiveComponent: React.FC<{
  id: string;
  priority: string;
  loader: () => Promise<any>;
  className?: string;
  errorFallback?: (error: any, retry: () => void) => React.ReactNode;
  children: (data: any) => React.ReactNode;
}> = ({ loader, children, errorFallback, className }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await loader();
      setData(result);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [loader]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) return <div className={className}>載入中...</div>;
  if (error && errorFallback) return <div className={className}>{errorFallback(error, loadData)}</div>;
  if (error) return <div className={className}>載入失敗</div>;
  if (!data) return <div className={className}>無數據</div>;

  return <div className={className}>{children(data)}</div>;
};

const TeslaStageLoader: React.FC<{
  stages: string[];
  autoStart?: boolean;
  showProgress?: boolean;
  className?: string;
  children: React.ReactNode;
}> = ({ stages, autoStart = false, showProgress = true, className, children }) => {
  const [currentStage, setCurrentStage] = useState(0);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (autoStart) {
      const timer = setTimeout(() => setCompleted(true), 2000);
      return () => clearTimeout(timer);
    }
  }, [autoStart]);

  if (!completed) {
    return (
      <div className={`${className} text-center`}>
        {showProgress && (
          <div className="mb-4">
            <div className="text-sm text-tesla-fg-muted mb-2">
              載入階段: {stages[currentStage]} ({currentStage + 1}/{stages.length})
            </div>
            <div className="w-full h-2 bg-tesla-muted rounded-full">
              <div 
                className="h-full bg-tesla-electric-blue rounded-full transition-all duration-300"
                style={{ width: `${((currentStage + 1) / stages.length) * 100}%` }}
              />
            </div>
          </div>
        )}
        <div className="text-tesla-fg-muted">載入中...</div>
      </div>
    );
  }

  return <div className={className}>{children}</div>;
};

// 模擬 Hooks
const useProgressiveLoad = (id: string, loader: () => Promise<any>, options: any = {}) => {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const retry = useCallback(async () => {
    try {
      setIsLoading(true);
      setHasError(false);
      const result = await loader();
      setData(result);
    } catch {
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [loader]);

  useEffect(() => {
    retry();
  }, [retry]);

  return { data, isLoading, hasError, retry };
};

const useProgressiveLoadBatch = (loaders: Array<{ id: string; loader: () => Promise<any>; priority: string }>) => {
  const [data, setData] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isAllLoaded, setIsAllLoaded] = useState(false);
  const [hasAnyError, setHasAnyError] = useState(false);
  const [globalProgress, setGlobalProgress] = useState(0);

  const retryFailed = useCallback(() => {
    setGlobalProgress(0);
    setIsLoading(true);
    setHasAnyError(false);
    
    // 模擬批量載入
    setTimeout(() => {
      const mockData: Record<string, any> = {};
      loaders.forEach(({ id }) => {
        mockData[id] = { loaded: true, timestamp: Date.now() };
      });
      setData(mockData);
      setGlobalProgress(100);
      setIsLoading(false);
      setIsAllLoaded(true);
    }, 1500);
  }, [loaders]);

  useEffect(() => {
    retryFailed();
  }, [retryFailed]);

  return {
    data,
    isLoading,
    isAllLoaded,
    hasAnyError,
    globalProgress,
    retryFailed
  };
};

const useConditionalLoad = (id: string, loader: () => Promise<any>, condition: boolean, options: any = {}) => {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (condition) {
      setIsLoading(true);
      loader()
        .then(setData)
        .catch(() => setHasError(true))
        .finally(() => setIsLoading(false));
    }
  }, [condition, loader]);

  return { data, isLoading, hasError };
};

const useStageLoadManager = (stages: string[]) => {
  const [currentStage, setCurrentStage] = useState<string | null>(null);
  const [stageIndex, setStageIndex] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const progress = Math.round((stageIndex / stages.length) * 100);

  const startNextStage = () => {
    if (stageIndex < stages.length - 1) {
      setStageIndex(prev => prev + 1);
      setCurrentStage(stages[stageIndex + 1]);
    } else {
      setIsCompleted(true);
    }
  };

  const startAllStages = () => {
    setStageIndex(stages.length - 1);
    setCurrentStage(stages[stages.length - 1]);
    setIsCompleted(true);
  };

  const resetStages = () => {
    setStageIndex(0);
    setCurrentStage(stages[0]);
    setIsCompleted(false);
  };

  return {
    currentStage,
    stageIndex,
    totalStages: stages.length,
    progress,
    isCompleted,
    startNextStage,
    startAllStages,
    resetStages
  };
};

// 模擬 API 函數
const simulateApiCall = (delay: number, data: any, failRate: number = 0) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < failRate) {
        reject(new Error('模擬 API 錯誤'));
      } else {
        resolve(data);
      }
    }, delay);
  });
};

// 基本使用範例
const BasicProgressiveLoadExample: React.FC = () => {
  const {
    data: userData,
    isLoading: userLoading,
    hasError: userError,
    retry: retryUser,
  } = useProgressiveLoad(
    'user-data',
    () => simulateApiCall(2000, { name: '張三', email: 'zhang@tesla.com' }),
    {
      priority: 'critical',
      timeout: 5000,
      retries: 3,
    }
  );

  const {
    data: settingsData,
    isLoading: settingsLoading,
    hasError: settingsError,
    retry: retrySettings,
  } = useProgressiveLoad(
    'user-settings',
    () => simulateApiCall(1500, { theme: 'dark', language: 'zh-TW' }),
    {
      priority: 'high',
      dependencies: ['user-data'],
    }
  );

  return (
    <TeslaCard title="基本漸進式載入" className="mb-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 bg-tesla-bg-secondary rounded-lg">
          <div>
            <h4 className="font-medium text-tesla-foreground">用戶資料 (Critical)</h4>
            <p className="text-sm text-tesla-foreground/70">
              {userLoading && '載入中...'}
              {userData ? `用戶: ${(userData as any).name}` : null}
              {userError && '載入失敗'}
            </p>
          </div>
          {userError && (
            <TeslaButton variant="secondary" size="sm" onClick={retryUser}>
              重試
            </TeslaButton>
          )}
        </div>

        <div className="flex items-center justify-between p-4 bg-tesla-bg-secondary rounded-lg">
          <div>
            <h4 className="font-medium text-tesla-foreground">用戶設定 (High)</h4>
            <p className="text-sm text-tesla-foreground/70">
              {settingsLoading && '載入中...'}
              {settingsData ? `主題: ${(settingsData as any).theme}` : null}
              {settingsError && '載入失敗'}
            </p>
          </div>
          {settingsError && (
            <TeslaButton variant="secondary" size="sm" onClick={retrySettings}>
              重試
            </TeslaButton>
          )}
        </div>
      </div>
    </TeslaCard>
  );
};

// 批量載入範例
const BatchProgressiveLoadExample: React.FC = () => {
  const {
    data: batchData,
    isLoading: batchLoading,
    isAllLoaded,
    hasAnyError,
    globalProgress,
    retryFailed,
  } = useProgressiveLoadBatch([
    {
      id: 'sales-data',
      loader: () => simulateApiCall(1000, { total: 1250000, growth: 15.2 }),
      priority: 'critical',
    },
    {
      id: 'projects-data',
      loader: () => simulateApiCall(1500, { active: 12, completed: 45 }),
      priority: 'high',
    },
    {
      id: 'analytics-data',
      loader: () => simulateApiCall(2000, { visitors: 8543, conversion: 3.2 }, 0.3),
      priority: 'normal',
    },
  ]);

  return (
    <TeslaCard title="批量載入範例" className="mb-6">
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-2">
          <span>載入進度</span>
          <span>{globalProgress}%</span>
        </div>
        <div className="w-full h-2 bg-tesla-muted rounded-full overflow-hidden">
          <div 
            className="h-full bg-tesla-electric-blue-400 transition-all duration-300"
            style={{ width: `${globalProgress}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <TeslaKPICard
          label="銷售總額"
          value={(batchData['sales-data'] as any)?.total || 0}
          trend="up"
          status="success"
          loading={batchLoading && !batchData['sales-data']}
        />
        
        <TeslaKPICard
          label="活躍專案"
          value={(batchData['projects-data'] as any)?.active || 0}
          trend="stable"
          status="success"
          loading={batchLoading && !batchData['projects-data']}
        />
        
        <TeslaKPICard
          label="網站訪客"
          value={(batchData['analytics-data'] as any)?.visitors || 0}
          trend="up"
          status="success"
          loading={batchLoading && !batchData['analytics-data']}
        />
      </div>

      {hasAnyError && (
        <div className="mt-4 flex justify-center">
          <TeslaButton variant="secondary" onClick={retryFailed}>
            重試失敗項目
          </TeslaButton>
        </div>
      )}
    </TeslaCard>
  );
};

// 條件載入範例
const ConditionalLoadExample: React.FC = () => {
  const [enableAdvanced, setEnableAdvanced] = useState(false);

  const {
    data: advancedData,
    isLoading: advancedLoading,
    hasError: advancedError,
  } = useConditionalLoad(
    'advanced-analytics',
    () => simulateApiCall(3000, { 
      segments: ['新客戶', '回購客戶', 'VIP客戶'],
      performance: { cpu: 45, memory: 67, network: 23 }
    }),
    enableAdvanced,
    { priority: 'normal' }
  );

  return (
    <TeslaCard title="條件載入範例" className="mb-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-tesla-foreground">啟用進階分析</span>
          <TeslaButton
            variant={enableAdvanced ? "primary" : "secondary"}
            size="sm"
            onClick={() => setEnableAdvanced(!enableAdvanced)}
          >
            {enableAdvanced ? '已啟用' : '啟用'}
          </TeslaButton>
        </div>

        {enableAdvanced && (
          <div className="p-4 bg-tesla-bg-secondary rounded-lg">
            {advancedLoading && (
              <div className="text-center text-tesla-foreground/70">
                載入進階分析中...
              </div>
            )}
            
            {advancedData ? (
              <div>
                <h4 className="font-medium text-tesla-foreground mb-2">客戶分群</h4>
                <div className="flex gap-2 mb-4">
                  {(advancedData as any).segments.map((segment: string, index: number) => (
                    <span 
                      key={index}
                      className="px-2 py-1 bg-tesla-electric-blue-400/10 text-tesla-electric-blue-400 rounded text-sm"
                    >
                      {segment}
                    </span>
                  ))}
                </div>
                
                <h4 className="font-medium text-tesla-foreground mb-2">系統效能</h4>
                <div className="space-y-2">
                  {Object.entries((advancedData as any).performance).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="text-tesla-foreground/70 capitalize">{key}</span>
                      <span className="text-tesla-foreground">{String(value)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
            
            {advancedError && (
              <div className="text-center text-tesla-alert-red-400">
                載入進階分析失敗
              </div>
            )}
          </div>
        )}
      </div>
    </TeslaCard>
  );
};

// 階段載入管理範例
const StageLoadManagerExample: React.FC = () => {
  const {
    currentStage,
    stageIndex,
    totalStages,
    progress,
    isCompleted,
    startNextStage,
    startAllStages,
    resetStages,
  } = useStageLoadManager(['critical', 'high', 'normal', 'low']);

  return (
    <TeslaCard title="階段載入管理" className="mb-6">
      <div className="space-y-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-tesla-foreground mb-2">
            {isCompleted ? '✓ 載入完成' : `階段 ${stageIndex + 1}/${totalStages}`}
          </div>
          {currentStage && (
            <div className="text-tesla-foreground/70 mb-4">
              目前階段: {currentStage}
            </div>
          )}
          
          <div className="w-full h-3 bg-tesla-muted rounded-full overflow-hidden mb-4">
            <div 
              className="h-full bg-tesla-electric-blue-400 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex gap-3 justify-center">
          <TeslaButton
            variant="primary"
            size="sm"
            onClick={startNextStage}
            disabled={isCompleted}
          >
            下一階段
          </TeslaButton>
          
          <TeslaButton
            variant="secondary"
            size="sm"
            onClick={startAllStages}
            disabled={isCompleted}
          >
            載入全部
          </TeslaButton>
          
          <TeslaButton
            variant="secondary"
            size="sm"
            onClick={resetStages}
          >
            重置
          </TeslaButton>
        </div>
      </div>
    </TeslaCard>
  );
};

// Progressive Component 範例
const ProgressiveComponentExample: React.FC = () => {
  return (
    <TeslaCard title="Progressive Component 範例" className="mb-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TeslaProgressiveComponent
          id="dashboard-chart"
          priority="high"
          loader={() => simulateApiCall(2000, {
            labels: ['Q1', 'Q2', 'Q3', 'Q4'],
            values: [120, 190, 300, 500]
          })}
          className="p-4 bg-tesla-background rounded-lg"
        >
          {(data) => (
            <div>
              <h4 className="font-medium text-tesla-foreground mb-2">季度數據</h4>
              <div className="space-y-2">
                {data.labels.map((label: string, index: number) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-tesla-foreground/70">{label}</span>
                    <span className="text-tesla-foreground font-medium">
                      {data.values[index]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </TeslaProgressiveComponent>

        <TeslaProgressiveComponent
          id="recent-activities"
          priority="normal"
          loader={() => simulateApiCall(1500, {
            activities: [
              { id: 1, title: '新增專案', time: '2分鐘前' },
              { id: 2, title: '客戶拜訪', time: '15分鐘前' },
              { id: 3, title: '提案送出', time: '1小時前' },
            ]
          })}
          className="p-4 bg-tesla-background rounded-lg"
          errorFallback={(error, retry) => (
            <div className="text-center">
              <p className="text-tesla-alert-red-400 mb-2">載入活動失敗</p>
              <TeslaButton variant="secondary" size="sm" onClick={retry}>
                重試
              </TeslaButton>
            </div>
          )}
        >
          {(data) => (
            <div>
              <h4 className="font-medium text-tesla-foreground mb-2">最近活動</h4>
              <div className="space-y-2">
                {data.activities.map((activity: any) => (
                  <div key={activity.id} className="flex justify-between">
                    <span className="text-tesla-foreground">{activity.title}</span>
                    <span className="text-tesla-foreground/50 text-sm">
                      {activity.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </TeslaProgressiveComponent>
      </div>
    </TeslaCard>
  );
};

// 主要範例組件
const ProgressiveLoaderExample: React.FC = () => {
  return (
    <TeslaProgressiveLoaderProvider
      maxConcurrent={3}
      enableCache={true}
      enableAutoRetry={true}
      performanceMode="normal"
      onStageComplete={(stage) => console.log(`階段 ${stage} 完成`)}
      onAllComplete={() => console.log('所有載入完成')}
      onError={(id, error) => console.error(`載入 ${id} 失敗:`, error)}
    >
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-tesla-foreground mb-2">
            Tesla Progressive Loader 範例
          </h1>
          <p className="text-tesla-foreground/70">
            展示各種漸進式載入使用場景
          </p>
        </div>

        <BasicProgressiveLoadExample />
        <BatchProgressiveLoadExample />
        <ConditionalLoadExample />
        <StageLoadManagerExample />
        <ProgressiveComponentExample />

        {/* Stage Loader 全頁面範例 */}
        <TeslaCard title="全頁面階段載入">
          <TeslaStageLoader
            stages={['critical', 'high', 'normal']}
            autoStart={false}
            showProgress={true}
            className="h-32"
          >
            <div className="text-center text-tesla-foreground">
              🎉 所有階段載入完成！
            </div>
          </TeslaStageLoader>
        </TeslaCard>
      </div>
    </TeslaProgressiveLoaderProvider>
  );
};

export default ProgressiveLoaderExample;