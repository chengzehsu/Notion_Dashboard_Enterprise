/**
 * Tesla Error Handling 使用範例
 * 
 * 展示錯誤處理系統的各種使用場景
 */

'use client';

import React, { useState, createContext, useContext, useCallback, useEffect } from 'react';
import { TeslaButton } from '@/components/ui/TeslaButton';
import { TeslaCard } from '@/components/ui/TeslaCard';

// 模擬 KPI Card 組件
const TeslaKPICard: React.FC<{
  label: string;
  value: string | number;
  trend: 'up' | 'down' | 'stable';
  status: 'success' | 'warning' | 'danger';
}> = ({ label, value, trend, status }) => (
  <div className="p-4 bg-tesla-bg-card border border-tesla-border-primary rounded-lg">
    <div className="text-sm text-tesla-fg-muted">{label}</div>
    <div className="text-2xl font-bold text-tesla-fg-primary">{value}</div>
    <div className={`text-xs ${
      status === 'success' ? 'text-green-400' :
      status === 'warning' ? 'text-yellow-400' : 'text-red-400'
    }`}>
      {trend === 'up' ? '↗' : trend === 'down' ? '↘' : '→'}
    </div>
  </div>
);

// 錯誤管理 Context
interface ErrorContextType {
  reportError: (error: Error | string, context?: any, severity?: string) => void;
  getStats: () => any;
  getErrors: () => any[];
  clearErrors: () => void;
}

const ErrorContext = createContext<ErrorContextType | null>(null);

// 模擬錯誤提供者
const TeslaErrorProvider: React.FC<{
  children: React.ReactNode;
  config?: any;
  errorBoundaryConfig?: any;
}> = ({ children }) => {
  const [errors, setErrors] = useState<any[]>([]);

  const reportError = useCallback((error: Error | string, context: any = {}, severity: string = 'medium') => {
    const errorObj = {
      id: Date.now().toString(),
      message: typeof error === 'string' ? error : error.message,
      timestamp: Date.now(),
      context,
      severity,
      type: 'custom'
    };
    setErrors(prev => [...prev, errorObj]);
  }, []);

  const getStats = useCallback(() => ({
    totalErrors: errors.length,
    resolvedErrors: 0,
    unresolvedErrors: errors.length,
    errorRate: errors.length * 0.5,
    errorsByType: { custom: errors.length },
    errorsBySeverity: { medium: errors.length }
  }), [errors.length]);

  const getErrors = useCallback(() => errors, [errors]);

  const clearErrors = useCallback(() => setErrors([]), []);

  return (
    <ErrorContext.Provider value={{ reportError, getStats, getErrors, clearErrors }}>
      {children}
    </ErrorContext.Provider>
  );
};

// 錯誤 Hook
const useTeslaError = () => {
  const context = useContext(ErrorContext);
  if (!context) {
    throw new Error('useTeslaError must be used within TeslaErrorProvider');
  }
  return context;
};

// 錯誤邊界組件
class TeslaErrorBoundary extends React.Component<{
  children: React.ReactNode;
  config?: any;
}, {
  hasError: boolean;
  error?: Error;
}> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 text-center bg-tesla-bg-card border border-red-500/30 rounded-lg">
          <h2 className="text-xl font-bold text-red-400 mb-4">錯誤邊界捕獲錯誤</h2>
          <p className="text-tesla-fg-muted mb-4">{this.state.error?.message}</p>
          <TeslaButton 
            variant="secondary" 
            onClick={() => this.setState({ hasError: false, error: undefined })}
          >
            重試
          </TeslaButton>
        </div>
      );
    }

    return this.props.children;
  }
}

// 錯誤頁面組件
const Tesla404Page: React.FC<{ error?: Error; onAction?: () => void; showBackButton?: boolean; actionText?: string }> = 
  ({ onAction, actionText = "返回首頁" }) => (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="text-center">
        <div className="text-6xl font-bold text-tesla-electric-blue mb-4">404</div>
        <h1 className="text-2xl font-bold text-tesla-fg-primary mb-4">頁面未找到</h1>
        <p className="text-tesla-fg-muted mb-8">抱歉，您請求的頁面不存在。</p>
        <TeslaButton onClick={onAction}>{actionText}</TeslaButton>
      </div>
    </div>
  );

const Tesla500Page: React.FC<{ error?: Error; onAction?: () => void; actionText?: string }> = 
  ({ onAction, actionText = "重試" }) => (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="text-center">
        <div className="text-6xl font-bold text-red-400 mb-4">500</div>
        <h1 className="text-2xl font-bold text-tesla-fg-primary mb-4">伺服器錯誤</h1>
        <p className="text-tesla-fg-muted mb-8">服務器發生錯誤，請稍後重試。</p>
        <TeslaButton onClick={onAction}>{actionText}</TeslaButton>
      </div>
    </div>
  );

const TeslaNetworkErrorPage: React.FC<{ error?: Error; onAction?: () => void; actionText?: string }> = 
  ({ onAction, actionText = "重試連接" }) => (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="text-center">
        <div className="text-4xl text-tesla-warning mb-4">🌐</div>
        <h1 className="text-2xl font-bold text-tesla-fg-primary mb-4">網路連接錯誤</h1>
        <p className="text-tesla-fg-muted mb-8">無法連接到網路，請檢查您的網路連接。</p>
        <TeslaButton onClick={onAction}>{actionText}</TeslaButton>
      </div>
    </div>
  );

const TeslaPermissionErrorPage: React.FC<{ error?: Error; onAction?: () => void; actionText?: string }> = 
  ({ onAction, actionText = "返回" }) => (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="text-center">
        <div className="text-4xl text-red-400 mb-4">🔒</div>
        <h1 className="text-2xl font-bold text-tesla-fg-primary mb-4">權限不足</h1>
        <p className="text-tesla-fg-muted mb-8">您沒有權限訪問此頁面。</p>
        <TeslaButton onClick={onAction}>{actionText}</TeslaButton>
      </div>
    </div>
  );

const TeslaMaintenancePage: React.FC<{ error?: Error; onAction?: () => void; actionText?: string }> = 
  ({ onAction, actionText = "重新載入" }) => (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="text-center">
        <div className="text-4xl text-tesla-warning mb-4">🔧</div>
        <h1 className="text-2xl font-bold text-tesla-fg-primary mb-4">系統維護中</h1>
        <p className="text-tesla-fg-muted mb-8">系統正在進行維護，請稍後重試。</p>
        <TeslaButton onClick={onAction}>{actionText}</TeslaButton>
      </div>
    </div>
  );

const TeslaTimeoutPage: React.FC<{ error?: Error; onAction?: () => void; actionText?: string }> = 
  ({ onAction, actionText = "重試" }) => (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="text-center">
        <div className="text-4xl text-tesla-warning mb-4">⏱️</div>
        <h1 className="text-2xl font-bold text-tesla-fg-primary mb-4">載入超時</h1>
        <p className="text-tesla-fg-muted mb-8">請求超時，請重試。</p>
        <TeslaButton onClick={onAction}>{actionText}</TeslaButton>
      </div>
    </div>
  );

const TeslaResourceNotFoundPage: React.FC<{ error?: Error; onAction?: () => void; actionText?: string }> = 
  ({ onAction, actionText = "返回" }) => (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="text-center">
        <div className="text-4xl text-tesla-electric-blue mb-4">📁</div>
        <h1 className="text-2xl font-bold text-tesla-fg-primary mb-4">資源未找到</h1>
        <p className="text-tesla-fg-muted mb-8">請求的資源不存在。</p>
        <TeslaButton onClick={onAction}>{actionText}</TeslaButton>
      </div>
    </div>
  );

const TeslaDevelopmentErrorPage: React.FC<{ 
  error?: Error; 
  stack?: string; 
  onReset?: () => void; 
}> = ({ error, stack, onReset }) => (
  <div className="min-h-screen flex items-center justify-center p-8">
    <div className="max-w-4xl w-full">
      <div className="text-center mb-8">
        <div className="text-4xl text-red-400 mb-4">⚠️</div>
        <h1 className="text-2xl font-bold text-tesla-fg-primary mb-4">開發模式錯誤</h1>
        <p className="text-tesla-fg-muted">開發環境中捕獲的錯誤信息</p>
      </div>
      <div className="bg-tesla-bg-secondary rounded-lg p-6 mb-6">
        <h3 className="text-lg font-semibold text-tesla-fg-primary mb-2">錯誤信息</h3>
        <p className="text-red-400 font-mono text-sm">{error?.message}</p>
      </div>
      {stack && (
        <div className="bg-tesla-bg-secondary rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-tesla-fg-primary mb-2">錯誤堆疊</h3>
          <pre className="text-tesla-fg-muted font-mono text-xs overflow-auto">{stack}</pre>
        </div>
      )}
      <div className="text-center">
        <TeslaButton onClick={onReset}>重置應用</TeslaButton>
      </div>
    </div>
  </div>
);

const TeslaErrorPageSelector: React.FC<any> = () => <div>錯誤頁面選擇器</div>;

// 錯誤觸發組件
const ErrorTriggerComponent: React.FC = () => {
  const { reportError, getStats, getErrors, clearErrors } = useTeslaError();
  const [errorStats, setErrorStats] = useState(() => ({}));

  const triggerJavaScriptError = () => {
    throw new Error('這是一個測試 JavaScript 錯誤');
  };

  const triggerCustomError = () => {
    reportError('這是一個自定義錯誤', {
      component: 'ErrorTriggerComponent',
      action: 'triggerCustomError',
      timestamp: Date.now(),
    }, 'high');
  };

  const triggerNetworkError = async () => {
    try {
      await fetch('/api/non-existent-endpoint');
    } catch (error) {
      reportError(error as Error, {
        endpoint: '/api/non-existent-endpoint',
        type: 'network',
      }, 'medium');
    }
  };

  const triggerPromiseRejection = () => {
    Promise.reject(new Error('未處理的 Promise 拒絕'));
  };

  const updateStats = () => {
    setErrorStats(getStats());
  };

  const clearAllErrors = () => {
    clearErrors();
    updateStats();
  };

  const stats = getStats();
  const errors = getErrors();

  return (
    <div className="space-y-6">
      <TeslaCard title="錯誤觸發測試" className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <TeslaButton 
            variant="secondary" 
            onClick={triggerJavaScriptError}
            className="w-full"
          >
            觸發 JavaScript 錯誤
          </TeslaButton>
          
          <TeslaButton 
            variant="secondary" 
            onClick={triggerCustomError}
            className="w-full"
          >
            觸發自定義錯誤
          </TeslaButton>
          
          <TeslaButton 
            variant="secondary" 
            onClick={triggerNetworkError}
            className="w-full"
          >
            觸發網路錯誤
          </TeslaButton>
          
          <TeslaButton 
            variant="secondary" 
            onClick={triggerPromiseRejection}
            className="w-full"
          >
            觸發 Promise 錯誤
          </TeslaButton>
        </div>

        <div className="flex gap-3 justify-center">
          <TeslaButton variant="secondary" onClick={updateStats}>
            更新統計
          </TeslaButton>
          <TeslaButton variant="secondary" onClick={clearAllErrors}>
            清除所有錯誤
          </TeslaButton>
        </div>
      </TeslaCard>

      {/* 錯誤統計 */}
      <TeslaCard title="錯誤統計資訊">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <TeslaKPICard
            label="總錯誤數"
            value={stats.totalErrors || 0}
            trend={stats.totalErrors > 0 ? 'up' : 'stable'}
            status={stats.totalErrors > 0 ? 'warning' : 'success'}
          />
          
          <TeslaKPICard
            label="已解決"
            value={stats.resolvedErrors || 0}
            trend="stable"
            status="success"
          />
          
          <TeslaKPICard
            label="未解決"
            value={stats.unresolvedErrors || 0}
            trend="stable"
            status={stats.unresolvedErrors > 0 ? 'danger' : 'success'}
          />
          
          <TeslaKPICard
            label="錯誤率"
            value={stats.errorRate || 0}
            trend="stable"
            status={stats.errorRate > 5 ? 'danger' : stats.errorRate > 2 ? 'warning' : 'success'}
          />
        </div>

        {/* 錯誤類型分布 */}
        {stats.errorsByType && Object.keys(stats.errorsByType).length > 0 && (
          <div className="mb-4">
            <h4 className="font-medium text-tesla-foreground mb-2">錯誤類型分布</h4>
            <div className="space-y-2">
              {Object.entries(stats.errorsByType).map(([type, count]) => (
                <div key={type} className="flex justify-between items-center">
                  <span className="text-tesla-foreground/70 capitalize">{type}</span>
                  <span className="text-tesla-foreground font-medium">{String(count)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 嚴重程度分布 */}
        {stats.errorsBySeverity && Object.keys(stats.errorsBySeverity).length > 0 && (
          <div className="mb-4">
            <h4 className="font-medium text-tesla-foreground mb-2">嚴重程度分布</h4>
            <div className="space-y-2">
              {Object.entries(stats.errorsBySeverity).map(([severity, count]) => (
                <div key={severity} className="flex justify-between items-center">
                  <span className={`capitalize ${
                    severity === 'critical' ? 'text-tesla-alert-red-400' :
                    severity === 'high' ? 'text-tesla-energy-orange-400' :
                    severity === 'medium' ? 'text-tesla-electric-blue-400' :
                    'text-tesla-foreground/70'
                  }`}>
                    {severity}
                  </span>
                  <span className="text-tesla-foreground font-medium">{String(count)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </TeslaCard>

      {/* 最近錯誤列表 */}
      {errors.length > 0 && (
        <TeslaCard title="最近錯誤">
          <div className="space-y-3">
            {errors.slice(0, 5).map((error) => (
              <div 
                key={error.id}
                className="p-3 bg-tesla-background rounded-lg border border-tesla-border"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                      error.severity === 'critical' ? 'bg-tesla-alert-red-500/20 text-tesla-alert-red-400' :
                      error.severity === 'high' ? 'bg-tesla-energy-orange-500/20 text-tesla-energy-orange-400' :
                      error.severity === 'medium' ? 'bg-tesla-electric-blue-500/20 text-tesla-electric-blue-400' :
                      'bg-tesla-foreground/10 text-tesla-foreground/70'
                    }`}>
                      {error.severity}
                    </span>
                    <span className="ml-2 text-xs text-tesla-foreground/50">
                      {error.type}
                    </span>
                  </div>
                  <span className="text-xs text-tesla-foreground/50">
                    {new Date(error.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                
                <p className="text-sm text-tesla-foreground mb-2">
                  {error.message}
                </p>
                
                {error.context && (
                  <details className="text-xs">
                    <summary className="cursor-pointer text-tesla-foreground/50 hover:text-tesla-foreground/70">
                      顯示上下文
                    </summary>
                    <pre className="mt-2 p-2 bg-tesla-muted rounded text-tesla-foreground/70 overflow-auto">
                      {JSON.stringify(error.context, null, 2)}
                    </pre>
                  </details>
                )}
              </div>
            ))}
          </div>
        </TeslaCard>
      )}
    </div>
  );
};

// 錯誤邊界測試組件
const ErrorBoundaryTestComponent: React.FC = () => {
  const [shouldError, setShouldError] = useState(false);

  if (shouldError) {
    throw new Error('ErrorBoundary 測試錯誤');
  }

  return (
    <TeslaCard title="錯誤邊界測試">
      <p className="text-tesla-foreground/70 mb-4">
        這個組件被 ErrorBoundary 包裹，點擊按鈕會觸發錯誤並被攔截
      </p>
      <TeslaButton 
        variant="secondary" 
        onClick={() => setShouldError(true)}
      >
        觸發 ErrorBoundary
      </TeslaButton>
    </TeslaCard>
  );
};

// 錯誤頁面展示組件
const ErrorPagesShowcase: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<string | null>(null);

  const errorPages = [
    { key: '404', label: '404 頁面未找到', component: Tesla404Page },
    { key: '500', label: '500 伺服器錯誤', component: Tesla500Page },
    { key: 'network', label: '網路錯誤', component: TeslaNetworkErrorPage },
    { key: 'permission', label: '權限錯誤', component: TeslaPermissionErrorPage },
    { key: 'maintenance', label: '維護模式', component: TeslaMaintenancePage },
    { key: 'timeout', label: '載入超時', component: TeslaTimeoutPage },
    { key: 'resource', label: '資源未找到', component: TeslaResourceNotFoundPage },
    { key: 'development', label: '開發錯誤', component: TeslaDevelopmentErrorPage },
  ];

  if (currentPage) {
    const pageConfig = errorPages.find(p => p.key === currentPage);
    if (pageConfig) {
      const Component = pageConfig.component;
      
      if (currentPage === 'development') {
        return (
          <Component
            error={new Error('開發模式測試錯誤')}
            stack="Error: 開發模式測試錯誤\n    at TestComponent (test.tsx:10:15)"
            onReset={() => setCurrentPage(null)}
          />
        );
      }
      
      return (
        <Component
          error={new Error('示例錯誤')}
          onAction={() => setCurrentPage(null)}
          showBackButton={false}
          actionText="返回展示"
        />
      );
    }
  }

  return (
    <TeslaCard title="錯誤頁面展示">
      <p className="text-tesla-foreground/70 mb-6">
        點擊下方按鈕查看不同類型的錯誤頁面
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {errorPages.map((page) => (
          <TeslaButton
            key={page.key}
            variant="secondary"
            size="sm"
            onClick={() => setCurrentPage(page.key)}
            className="w-full"
          >
            {page.label}
          </TeslaButton>
        ))}
      </div>
    </TeslaCard>
  );
};

// 主要範例組件
const ErrorHandlingExample: React.FC = () => {
  return (
    <TeslaErrorProvider
      config={{
        enableGlobalHandler: true,
        enablePromiseRejectionHandler: true,
        enableNetworkErrorHandler: true,
        enableErrorReporting: false,
        enableLocalStorage: true,
        enableStats: true,
        enableDebugLogging: true,
        onError: (error) => {
          console.log('錯誤已捕獲:', error);
        },
        onStatsUpdate: (stats) => {
          console.log('錯誤統計更新:', stats);
        },
      }}
      errorBoundaryConfig={{
        enableLogging: true,
        enableRetry: true,
        enableReload: true,
        showErrorDetails: true,
        developmentMode: true,
      }}
    >
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-tesla-foreground mb-2">
            Tesla Error Handling 範例
          </h1>
          <p className="text-tesla-foreground/70">
            展示完整的錯誤處理和恢復系統
          </p>
        </div>

        <ErrorTriggerComponent />

        <TeslaErrorBoundary
          config={{
            enableLogging: true,
            enableRetry: true,
            showErrorDetails: true,
            onError: (errorInfo) => {
              console.log('ErrorBoundary 捕獲錯誤:', errorInfo);
            },
          }}
        >
          <ErrorBoundaryTestComponent />
        </TeslaErrorBoundary>

        <ErrorPagesShowcase />

        {/* 錯誤頁面選擇器範例 */}
        <TeslaCard title="錯誤頁面選擇器">
          <p className="text-tesla-foreground/70 mb-4">
            使用 TeslaErrorPageSelector 根據錯誤類型自動顯示相應頁面
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <TeslaButton
              variant="secondary"
              size="sm"
              onClick={() => {
                const errorType = '404' as const;
                // 在實際應用中，這會根據路由或錯誤狀態自動選擇
                console.log('顯示錯誤頁面:', errorType);
              }}
            >
              自動選擇頁面
            </TeslaButton>
          </div>
        </TeslaCard>
      </div>
    </TeslaErrorProvider>
  );
};

export default ErrorHandlingExample;