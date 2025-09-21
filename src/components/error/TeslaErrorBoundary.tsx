/**
 * TeslaErrorBoundary - Tesla 錯誤邊界系統
 * 
 * 提供優雅的錯誤處理和恢復機制
 * 支援錯誤日誌記錄和用戶友好的錯誤顯示
 */

'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { TeslaButton } from '@/components/ui/TeslaButton';
import { TeslaCard } from '@/components/ui/TeslaCard';
import { TeslaMotion } from '@/components/animations/TeslaAnimationEngine';

// 錯誤類型定義
export interface TeslaErrorInfo {
  error: Error;
  errorInfo: ErrorInfo;
  timestamp: number;
  url: string;
  userAgent: string;
  userId?: string;
  sessionId?: string;
  buildVersion?: string;
}

// 錯誤級別
export type TeslaErrorLevel = 'low' | 'medium' | 'high' | 'critical';

// 錯誤分類
export type TeslaErrorCategory = 
  | 'network'
  | 'validation'
  | 'permission'
  | 'data'
  | 'ui'
  | 'system'
  | 'unknown';

// 錯誤處理配置
export interface TeslaErrorBoundaryConfig {
  enableLogging?: boolean;
  enableReporting?: boolean;
  enableLocalStorage?: boolean;
  maxErrors?: number;
  fallbackComponent?: ReactNode;
  onError?: (errorInfo: TeslaErrorInfo) => void;
  onRecover?: () => void;
  reportEndpoint?: string;
  enableRetry?: boolean;
  enableReload?: boolean;
  showErrorDetails?: boolean;
  developmentMode?: boolean;
}

// 錯誤狀態
interface TeslaErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  errorId: string | null;
  timestamp: number | null;
  retryCount: number;
  isRecovering: boolean;
  errorHistory: TeslaErrorInfo[];
}

// 錯誤分析器
class TeslaErrorAnalyzer {
  static analyzeError(error: Error): {
    level: TeslaErrorLevel;
    category: TeslaErrorCategory;
    userFriendlyMessage: string;
    technicalMessage: string;
    suggestions: string[];
  } {
    const message = error.message?.toLowerCase() || '';
    const stack = error.stack?.toLowerCase() || '';

    // 網路錯誤
    if (message.includes('fetch') || message.includes('network') || message.includes('timeout')) {
      return {
        level: 'medium',
        category: 'network',
        userFriendlyMessage: '網路連線異常，請檢查您的網路連線',
        technicalMessage: error.message,
        suggestions: [
          '檢查網路連線',
          '重新整理頁面',
          '稍後再試',
        ],
      };
    }

    // 權限錯誤
    if (message.includes('unauthorized') || message.includes('forbidden') || message.includes('401') || message.includes('403')) {
      return {
        level: 'high',
        category: 'permission',
        userFriendlyMessage: '您沒有執行此操作的權限',
        technicalMessage: error.message,
        suggestions: [
          '聯絡系統管理員',
          '檢查登入狀態',
          '重新登入',
        ],
      };
    }

    // 資料錯誤
    if (message.includes('json') || message.includes('parse') || message.includes('invalid data')) {
      return {
        level: 'medium',
        category: 'data',
        userFriendlyMessage: '資料格式異常，請重新載入',
        technicalMessage: error.message,
        suggestions: [
          '重新載入頁面',
          '清除瀏覽器快取',
          '聯絡技術支援',
        ],
      };
    }

    // UI 渲染錯誤
    if (stack.includes('render') || message.includes('component') || message.includes('props')) {
      return {
        level: 'medium',
        category: 'ui',
        userFriendlyMessage: '介面渲染異常，將為您重新載入',
        technicalMessage: error.message,
        suggestions: [
          '重新整理頁面',
          '清除瀏覽器快取',
          '更新瀏覽器',
        ],
      };
    }

    // ChunkLoadError (代碼分割載入錯誤)
    if (message.includes('chunk') || message.includes('loading')) {
      return {
        level: 'high',
        category: 'system',
        userFriendlyMessage: '應用程式載入異常，將為您重新載入',
        technicalMessage: error.message,
        suggestions: [
          '重新整理頁面',
          '清除瀏覽器快取',
          '檢查網路連線',
        ],
      };
    }

    // 預設處理
    return {
      level: 'medium',
      category: 'unknown',
      userFriendlyMessage: '系統發生未知錯誤，我們正在處理',
      technicalMessage: error.message,
      suggestions: [
        '重新整理頁面',
        '稍後再試',
        '聯絡技術支援',
      ],
    };
  }

  static generateErrorId(): string {
    return `tesla_error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// 錯誤日誌器
class TeslaErrorLogger {
  private static instance: TeslaErrorLogger;
  private errors: TeslaErrorInfo[] = [];
  private maxErrors = 50;

  static getInstance(): TeslaErrorLogger {
    if (!TeslaErrorLogger.instance) {
      TeslaErrorLogger.instance = new TeslaErrorLogger();
    }
    return TeslaErrorLogger.instance;
  }

  logError(errorInfo: TeslaErrorInfo, config: TeslaErrorBoundaryConfig): void {
    // 加入錯誤歷史
    this.errors.unshift(errorInfo);
    
    // 限制錯誤數量
    if (this.errors.length > this.maxErrors) {
      this.errors = this.errors.slice(0, this.maxErrors);
    }

    // 本地儲存
    if (config.enableLocalStorage) {
      try {
        localStorage.setItem('tesla_error_logs', JSON.stringify(this.errors.slice(0, 10)));
      } catch (e) {
        console.warn('無法儲存錯誤日誌到 localStorage:', e);
      }
    }

    // 控制台日誌
    if (config.enableLogging) {
      console.group('🚨 Tesla Error Boundary');
      console.error('Error:', errorInfo.error);
      console.error('Error Info:', errorInfo.errorInfo);
      console.error('Stack:', errorInfo.error.stack);
      console.table({
        Timestamp: new Date(errorInfo.timestamp).toISOString(),
        URL: errorInfo.url,
        'User Agent': errorInfo.userAgent,
        'User ID': errorInfo.userId || 'Anonymous',
        'Session ID': errorInfo.sessionId || 'Unknown',
      });
      console.groupEnd();
    }

    // 錯誤回報
    if (config.enableReporting && config.reportEndpoint) {
      this.reportError(errorInfo, config.reportEndpoint);
    }

    // 自定義錯誤處理
    if (config.onError) {
      config.onError(errorInfo);
    }
  }

  private async reportError(errorInfo: TeslaErrorInfo, endpoint: string): Promise<void> {
    try {
      await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...errorInfo,
          error: {
            message: errorInfo.error.message,
            stack: errorInfo.error.stack,
            name: errorInfo.error.name,
          },
        }),
      });
    } catch (e) {
      console.warn('錯誤回報失敗:', e);
    }
  }

  getErrors(): TeslaErrorInfo[] {
    return [...this.errors];
  }

  clearErrors(): void {
    this.errors = [];
    try {
      localStorage.removeItem('tesla_error_logs');
    } catch (e) {
      // 忽略清除錯誤
    }
  }
}

// 預設錯誤顯示組件
interface TeslaDefaultErrorFallbackProps {
  error: Error;
  errorInfo: ErrorInfo;
  onRetry: () => void;
  onReload: () => void;
  onReport: () => void;
  retryCount: number;
  config: TeslaErrorBoundaryConfig;
  analysis: ReturnType<typeof TeslaErrorAnalyzer.analyzeError>;
}

const TeslaDefaultErrorFallback: React.FC<TeslaDefaultErrorFallbackProps> = ({
  error,
  errorInfo,
  onRetry,
  onReload,
  onReport,
  retryCount,
  config,
  analysis,
}) => {
  const isDevelopment = config.developmentMode || process.env.NODE_ENV === 'development';

  return (
    <TeslaMotion variant="teslaEntrance">
      <div className="min-h-screen bg-tesla-background flex items-center justify-center p-4">
        <TeslaCard className="max-w-2xl w-full">
          <div className="text-center">
            {/* 錯誤圖示 */}
            <div className="mb-6">
              <div className="w-20 h-20 mx-auto bg-tesla-alert-red-500/10 rounded-full flex items-center justify-center">
                <div className="text-4xl text-tesla-alert-red-400">⚠️</div>
              </div>
            </div>

            {/* 錯誤標題 */}
            <h1 className="text-2xl font-bold text-tesla-foreground mb-2">
              系統發生錯誤
            </h1>

            {/* 用戶友好訊息 */}
            <p className="text-tesla-foreground/70 mb-6">
              {analysis.userFriendlyMessage}
            </p>

            {/* 建議操作 */}
            {analysis.suggestions.length > 0 && (
              <div className="mb-6 p-4 bg-tesla-electric-blue-500/10 rounded-lg">
                <h3 className="text-sm font-medium text-tesla-electric-blue-400 mb-2">
                  建議解決方案
                </h3>
                <ul className="text-sm text-tesla-foreground/70 space-y-1">
                  {analysis.suggestions.map((suggestion, index) => (
                    <li key={index} className="flex items-center">
                      <span className="w-1.5 h-1.5 bg-tesla-electric-blue-400 rounded-full mr-2" />
                      {suggestion}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 操作按鈕 */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
              {config.enableRetry && (
                <TeslaButton
                  variant="primary"
                  onClick={onRetry}
                  disabled={retryCount >= 3}
                >
                  {retryCount > 0 ? `重試 (${retryCount}/3)` : '重試'}
                </TeslaButton>
              )}

              {config.enableReload && (
                <TeslaButton
                  variant="secondary"
                  onClick={onReload}
                >
                  重新載入頁面
                </TeslaButton>
              )}

              <TeslaButton
                variant="secondary"
                onClick={onReport}
              >
                回報問題
              </TeslaButton>
            </div>

            {/* 技術詳情 (開發模式或顯示詳情時) */}
            {(isDevelopment || config.showErrorDetails) && (
              <details className="text-left">
                <summary className="cursor-pointer text-sm text-tesla-foreground/50 hover:text-tesla-foreground/70 mb-3">
                  顯示技術詳情
                </summary>
                
                <div className="space-y-4 p-4 bg-tesla-muted/50 rounded-lg text-sm">
                  <div>
                    <h4 className="font-medium text-tesla-foreground mb-1">錯誤訊息</h4>
                    <code className="text-tesla-alert-red-400 font-mono text-xs break-all">
                      {error.message}
                    </code>
                  </div>
                  
                  {error.stack && (
                    <div>
                      <h4 className="font-medium text-tesla-foreground mb-1">堆疊追蹤</h4>
                      <pre className="text-tesla-foreground/70 font-mono text-xs overflow-auto max-h-32 bg-tesla-background p-2 rounded">
                        {error.stack}
                      </pre>
                    </div>
                  )}
                  
                  {errorInfo.componentStack && (
                    <div>
                      <h4 className="font-medium text-tesla-foreground mb-1">組件堆疊</h4>
                      <pre className="text-tesla-foreground/70 font-mono text-xs overflow-auto max-h-32 bg-tesla-background p-2 rounded">
                        {errorInfo.componentStack}
                      </pre>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-tesla-foreground/50">錯誤級別:</span>
                      <span className="ml-2 text-tesla-foreground">{analysis.level}</span>
                    </div>
                    <div>
                      <span className="text-tesla-foreground/50">錯誤分類:</span>
                      <span className="ml-2 text-tesla-foreground">{analysis.category}</span>
                    </div>
                    <div>
                      <span className="text-tesla-foreground/50">重試次數:</span>
                      <span className="ml-2 text-tesla-foreground">{retryCount}</span>
                    </div>
                    <div>
                      <span className="text-tesla-foreground/50">發生時間:</span>
                      <span className="ml-2 text-tesla-foreground">
                        {new Date().toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </details>
            )}
          </div>
        </TeslaCard>
      </div>
    </TeslaMotion>
  );
};

// 錯誤邊界主組件
export class TeslaErrorBoundary extends Component<
  {
    children: ReactNode;
    config?: Partial<TeslaErrorBoundaryConfig>;
  },
  TeslaErrorBoundaryState
> {
  private config: TeslaErrorBoundaryConfig;
  private logger = TeslaErrorLogger.getInstance();

  constructor(props: { children: ReactNode; config?: Partial<TeslaErrorBoundaryConfig> }) {
    super(props);

    // 預設配置
    this.config = {
      enableLogging: true,
      enableReporting: false,
      enableLocalStorage: true,
      maxErrors: 50,
      enableRetry: true,
      enableReload: true,
      showErrorDetails: false,
      developmentMode: process.env.NODE_ENV === 'development',
      ...props.config,
    };

    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: null,
      timestamp: null,
      retryCount: 0,
      isRecovering: false,
      errorHistory: [],
    };
  }

  static getDerivedStateFromError(error: Error): Partial<TeslaErrorBoundaryState> {
    return {
      hasError: true,
      error,
      errorId: TeslaErrorAnalyzer.generateErrorId(),
      timestamp: Date.now(),
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    const teslaErrorInfo: TeslaErrorInfo = {
      error,
      errorInfo,
      timestamp: Date.now(),
      url: window.location.href,
      userAgent: navigator.userAgent,
      userId: this.getUserId(),
      sessionId: this.getSessionId(),
      buildVersion: process.env.NEXT_PUBLIC_BUILD_VERSION,
    };

    // 記錄錯誤
    this.logger.logError(teslaErrorInfo, this.config);

    // 更新狀態
    this.setState(prevState => ({
      errorInfo,
      errorHistory: [teslaErrorInfo, ...prevState.errorHistory].slice(0, 10),
    }));

    // 自動重試邏輯 (特定錯誤類型)
    const analysis = TeslaErrorAnalyzer.analyzeError(error);
    if (analysis.category === 'network' || analysis.category === 'system') {
      setTimeout(() => {
        if (this.state.retryCount < 2) {
          this.handleRetry();
        }
      }, 2000);
    }
  }

  private getUserId(): string | undefined {
    // 從 localStorage 或其他地方獲取用戶 ID
    try {
      return localStorage.getItem('tesla_user_id') || undefined;
    } catch {
      return undefined;
    }
  }

  private getSessionId(): string | undefined {
    // 從 sessionStorage 或其他地方獲取會話 ID
    try {
      return sessionStorage.getItem('tesla_session_id') || undefined;
    } catch {
      return undefined;
    }
  }

  private handleRetry = (): void => {
    this.setState(prevState => ({
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: prevState.retryCount + 1,
      isRecovering: true,
    }));

    // 恢復回調
    setTimeout(() => {
      this.setState({ isRecovering: false });
      if (this.config.onRecover) {
        this.config.onRecover();
      }
    }, 500);
  };

  private handleReload = (): void => {
    window.location.reload();
  };

  private handleReport = (): void => {
    if (this.state.error && this.state.errorInfo) {
      const analysis = TeslaErrorAnalyzer.analyzeError(this.state.error);
      
      // 開啟郵件客戶端
      const subject = encodeURIComponent(`Tesla 錯誤回報: ${analysis.category}`);
      const body = encodeURIComponent(`
錯誤詳情:
- 錯誤訊息: ${this.state.error.message}
- 錯誤級別: ${analysis.level}
- 錯誤分類: ${analysis.category}
- 發生時間: ${new Date(this.state.timestamp || Date.now()).toISOString()}
- 頁面 URL: ${window.location.href}
- 用戶代理: ${navigator.userAgent}

技術訊息:
${analysis.technicalMessage}

請描述您執行的操作:
[請在此處描述您在錯誤發生前的操作]
      `);

      window.open(`mailto:support@tesla-dashboard.com?subject=${subject}&body=${body}`);
    }
  };

  render(): ReactNode {
    if (this.state.hasError && this.state.error && this.state.errorInfo) {
      // 自定義錯誤組件
      if (this.config.fallbackComponent) {
        return this.config.fallbackComponent;
      }

      // 錯誤分析
      const analysis = TeslaErrorAnalyzer.analyzeError(this.state.error);

      // 預設錯誤顯示
      return (
        <TeslaDefaultErrorFallback
          error={this.state.error}
          errorInfo={this.state.errorInfo}
          onRetry={this.handleRetry}
          onReload={this.handleReload}
          onReport={this.handleReport}
          retryCount={this.state.retryCount}
          config={this.config}
          analysis={analysis}
        />
      );
    }

    return this.props.children;
  }
}

// 錯誤邊界 Hook
export function useTeslaErrorBoundary() {
  const [error, setError] = React.useState<Error | null>(null);

  const resetError = React.useCallback(() => {
    setError(null);
  }, []);

  const captureError = React.useCallback((error: Error) => {
    setError(error);
  }, []);

  React.useEffect(() => {
    if (error) {
      throw error;
    }
  }, [error]);

  return {
    captureError,
    resetError,
  };
}

// 高階組件
export function withTeslaErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  config?: Partial<TeslaErrorBoundaryConfig>
) {
  const WrappedComponent = (props: P) => (
    <TeslaErrorBoundary config={config}>
      <Component {...props} />
    </TeslaErrorBoundary>
  );

  WrappedComponent.displayName = `withTeslaErrorBoundary(${Component.displayName || Component.name})`;
  
  return WrappedComponent;
}

export default TeslaErrorBoundary;