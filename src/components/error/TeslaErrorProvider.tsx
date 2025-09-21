/**
 * TeslaErrorProvider - Tesla 全局錯誤處理提供者
 * 
 * 統一管理整個應用的錯誤處理邏輯
 * 提供錯誤報告、錯誤恢復、錯誤統計等功能
 */

'use client';

import React, { 
  createContext, 
  useContext, 
  useCallback, 
  useEffect, 
  useState, 
  ReactNode 
} from 'react';
import { TeslaErrorBoundary, TeslaErrorBoundaryConfig } from './TeslaErrorBoundary';

// 錯誤類型
export interface TeslaError {
  id: string;
  type: 'javascript' | 'promise' | 'network' | 'custom';
  message: string;
  stack?: string;
  timestamp: number;
  url: string;
  userAgent: string;
  userId?: string;
  sessionId?: string;
  context?: Record<string, any>;
  severity: 'low' | 'medium' | 'high' | 'critical';
  resolved?: boolean;
  reportedToServer?: boolean;
}

// 錯誤統計
export interface TeslaErrorStats {
  totalErrors: number;
  resolvedErrors: number;
  unresolvedErrors: number;
  errorsByType: Record<string, number>;
  errorsBySeverity: Record<string, number>;
  recentErrors: TeslaError[];
  errorRate: number; // 每分鐘錯誤數
}

// 錯誤提供者配置
export interface TeslaErrorProviderConfig {
  // 基本配置
  enableGlobalHandler?: boolean;
  enablePromiseRejectionHandler?: boolean;
  enableNetworkErrorHandler?: boolean;
  enableConsoleCapture?: boolean;

  // 報告配置
  enableErrorReporting?: boolean;
  reportEndpoint?: string;
  reportBatchSize?: number;
  reportInterval?: number;

  // 儲存配置
  enableLocalStorage?: boolean;
  maxStoredErrors?: number;
  storagePrefix?: string;

  // 統計配置
  enableStats?: boolean;
  statsInterval?: number;

  // 開發配置
  developmentMode?: boolean;
  enableDebugLogging?: boolean;

  // 回調函數
  onError?: (error: TeslaError) => void;
  onErrorResolved?: (error: TeslaError) => void;
  onStatsUpdate?: (stats: TeslaErrorStats) => void;
}

// Context 類型
interface TeslaErrorContextType {
  // 錯誤管理
  reportError: (error: Error | string, context?: Record<string, any>, severity?: TeslaError['severity']) => string;
  resolveError: (errorId: string) => void;
  clearErrors: () => void;
  getError: (errorId: string) => TeslaError | undefined;
  getErrors: () => TeslaError[];

  // 錯誤統計
  getStats: () => TeslaErrorStats;
  resetStats: () => void;

  // 配置管理
  updateConfig: (config: Partial<TeslaErrorProviderConfig>) => void;
  getConfig: () => TeslaErrorProviderConfig;

  // 實用功能
  isErrorOccurring: () => boolean;
  getLastError: () => TeslaError | undefined;
  exportErrorLog: () => string;
  importErrorLog: (log: string) => void;
}

const TeslaErrorContext = createContext<TeslaErrorContextType | null>(null);

// 錯誤管理器類
class TeslaErrorManager {
  private errors: Map<string, TeslaError> = new Map();
  private config: TeslaErrorProviderConfig;
  private statsTimer?: NodeJS.Timeout;
  private reportQueue: TeslaError[] = [];
  private reportTimer?: NodeJS.Timeout;

  constructor(config: TeslaErrorProviderConfig) {
    this.config = config;
    this.setupGlobalHandlers();
    this.setupStatsTimer();
    this.setupReportTimer();
    this.loadFromStorage();
  }

  private setupGlobalHandlers(): void {
    if (typeof window === 'undefined') return;

    // JavaScript 錯誤處理
    if (this.config.enableGlobalHandler) {
      window.addEventListener('error', (event) => {
        this.handleError({
          type: 'javascript',
          message: event.message,
          stack: event.error?.stack,
          url: event.filename || window.location.href,
          lineno: event.lineno,
          colno: event.colno,
        });
      });
    }

    // Promise rejection 處理
    if (this.config.enablePromiseRejectionHandler) {
      window.addEventListener('unhandledrejection', (event) => {
        this.handleError({
          type: 'promise',
          message: event.reason?.message || String(event.reason),
          stack: event.reason?.stack,
          url: window.location.href,
        });
      });
    }

    // 網路錯誤處理
    if (this.config.enableNetworkErrorHandler) {
      this.interceptFetch();
      this.interceptXHR();
    }

    // Console 錯誤捕獲
    if (this.config.enableConsoleCapture) {
      this.interceptConsole();
    }
  }

  private handleError(errorData: {
    type: TeslaError['type'];
    message: string;
    stack?: string;
    url: string;
    lineno?: number;
    colno?: number;
  }): string {
    const error: TeslaError = {
      id: this.generateErrorId(),
      type: errorData.type,
      message: errorData.message,
      stack: errorData.stack,
      timestamp: Date.now(),
      url: errorData.url,
      userAgent: navigator.userAgent,
      userId: this.getUserId(),
      sessionId: this.getSessionId(),
      severity: this.determineSeverity(errorData.message, errorData.type),
      resolved: false,
      reportedToServer: false,
    };

    this.addError(error);
    return error.id;
  }

  private interceptFetch(): void {
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      try {
        const response = await originalFetch(...args);
        if (!response.ok) {
          this.handleError({
            type: 'network',
            message: `HTTP ${response.status}: ${response.statusText}`,
            url: args[0] as string,
          });
        }
        return response;
      } catch (error) {
        this.handleError({
          type: 'network',
          message: (error as Error).message,
          stack: (error as Error).stack,
          url: args[0] as string,
        });
        throw error;
      }
    };
  }

  private interceptXHR(): void {
    const originalXHR = window.XMLHttpRequest;
    const self = this;

    (window as any).XMLHttpRequest = function() {
      const xhr = new originalXHR();
      
      xhr.addEventListener('error', function() {
        self.handleError({
          type: 'network',
          message: 'XMLHttpRequest error',
          url: this.responseURL || 'unknown',
        });
      });

      xhr.addEventListener('load', function() {
        if (this.status >= 400) {
          self.handleError({
            type: 'network',
            message: `HTTP ${this.status}: ${this.statusText}`,
            url: this.responseURL || 'unknown',
          });
        }
      });

      return xhr;
    };
  }

  private interceptConsole(): void {
    const originalConsoleError = console.error;
    console.error = (...args) => {
      const message = args.map(arg => 
        typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
      ).join(' ');

      this.handleError({
        type: 'javascript',
        message: `Console Error: ${message}`,
        url: window.location.href,
      });

      originalConsoleError.apply(console, args);
    };
  }

  private determineSeverity(message: string, type: TeslaError['type']): TeslaError['severity'] {
    const lowerMessage = message.toLowerCase();

    // Critical errors
    if (
      lowerMessage.includes('chunk') ||
      lowerMessage.includes('fatal') ||
      lowerMessage.includes('critical') ||
      type === 'promise' && lowerMessage.includes('unhandled')
    ) {
      return 'critical';
    }

    // High severity
    if (
      lowerMessage.includes('error') ||
      lowerMessage.includes('failed') ||
      type === 'network' && lowerMessage.includes('500')
    ) {
      return 'high';
    }

    // Medium severity
    if (
      lowerMessage.includes('warning') ||
      type === 'network' && lowerMessage.includes('4')
    ) {
      return 'medium';
    }

    return 'low';
  }

  private generateErrorId(): string {
    return `tesla_error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private getUserId(): string | undefined {
    try {
      return localStorage.getItem('tesla_user_id') || undefined;
    } catch {
      return undefined;
    }
  }

  private getSessionId(): string | undefined {
    try {
      return sessionStorage.getItem('tesla_session_id') || this.generateSessionId();
    } catch {
      return undefined;
    }
  }

  private generateSessionId(): string {
    const sessionId = `tesla_session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    try {
      sessionStorage.setItem('tesla_session_id', sessionId);
    } catch {
      // 忽略儲存錯誤
    }
    return sessionId;
  }

  private setupStatsTimer(): void {
    if (!this.config.enableStats) return;

    this.statsTimer = setInterval(() => {
      const stats = this.calculateStats();
      if (this.config.onStatsUpdate) {
        this.config.onStatsUpdate(stats);
      }
    }, this.config.statsInterval || 60000);
  }

  private setupReportTimer(): void {
    if (!this.config.enableErrorReporting) return;

    this.reportTimer = setInterval(() => {
      this.flushReportQueue();
    }, this.config.reportInterval || 30000);
  }

  private async flushReportQueue(): Promise<void> {
    if (this.reportQueue.length === 0 || !this.config.reportEndpoint) return;

    const batch = this.reportQueue.splice(0, this.config.reportBatchSize || 10);
    
    try {
      await fetch(this.config.reportEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ errors: batch }),
      });

      // 標記為已報告
      batch.forEach(error => {
        const storedError = this.errors.get(error.id);
        if (storedError) {
          storedError.reportedToServer = true;
        }
      });

      this.saveToStorage();
    } catch (error) {
      // 報告失敗，重新加入佇列
      this.reportQueue.unshift(...batch);
      
      if (this.config.enableDebugLogging) {
        console.warn('Tesla Error Reporting failed:', error);
      }
    }
  }

  private loadFromStorage(): void {
    if (!this.config.enableLocalStorage) return;

    try {
      const stored = localStorage.getItem(`${this.config.storagePrefix || 'tesla'}_errors`);
      if (stored) {
        const errors: TeslaError[] = JSON.parse(stored);
        errors.forEach(error => {
          this.errors.set(error.id, error);
        });
      }
    } catch (error) {
      if (this.config.enableDebugLogging) {
        console.warn('Failed to load errors from storage:', error);
      }
    }
  }

  private saveToStorage(): void {
    if (!this.config.enableLocalStorage) return;

    try {
      const errorsArray = Array.from(this.errors.values())
        .slice(0, this.config.maxStoredErrors || 100);
      
      localStorage.setItem(
        `${this.config.storagePrefix || 'tesla'}_errors`,
        JSON.stringify(errorsArray)
      );
    } catch (error) {
      if (this.config.enableDebugLogging) {
        console.warn('Failed to save errors to storage:', error);
      }
    }
  }

  private calculateStats(): TeslaErrorStats {
    const errors = Array.from(this.errors.values());
    const now = Date.now();
    const oneMinuteAgo = now - 60000;

    const recentErrors = errors.filter(error => error.timestamp > oneMinuteAgo);
    const resolvedCount = errors.filter(error => error.resolved).length;

    const errorsByType: Record<string, number> = {};
    const errorsBySeverity: Record<string, number> = {};

    errors.forEach(error => {
      errorsByType[error.type] = (errorsByType[error.type] || 0) + 1;
      errorsBySeverity[error.severity] = (errorsBySeverity[error.severity] || 0) + 1;
    });

    return {
      totalErrors: errors.length,
      resolvedErrors: resolvedCount,
      unresolvedErrors: errors.length - resolvedCount,
      errorsByType,
      errorsBySeverity,
      recentErrors: recentErrors.slice(0, 10),
      errorRate: recentErrors.length,
    };
  }

  // 公開方法
  addError(error: TeslaError): void {
    this.errors.set(error.id, error);

    // 添加到報告佇列
    if (this.config.enableErrorReporting) {
      this.reportQueue.push(error);
    }

    // 回調處理
    if (this.config.onError) {
      this.config.onError(error);
    }

    // 開發模式日誌
    if (this.config.enableDebugLogging) {
      console.group('🚨 Tesla Error Captured');
      console.error(error);
      console.groupEnd();
    }

    this.saveToStorage();
  }

  reportCustomError(
    error: Error | string,
    context?: Record<string, any>,
    severity: TeslaError['severity'] = 'medium'
  ): string {
    const message = typeof error === 'string' ? error : error.message;
    const stack = typeof error === 'string' ? undefined : error.stack;

    const teslaError: TeslaError = {
      id: this.generateErrorId(),
      type: 'custom',
      message,
      stack,
      timestamp: Date.now(),
      url: window.location.href,
      userAgent: navigator.userAgent,
      userId: this.getUserId(),
      sessionId: this.getSessionId(),
      context,
      severity,
      resolved: false,
      reportedToServer: false,
    };

    this.addError(teslaError);
    return teslaError.id;
  }

  resolveError(errorId: string): void {
    const error = this.errors.get(errorId);
    if (error) {
      error.resolved = true;
      
      if (this.config.onErrorResolved) {
        this.config.onErrorResolved(error);
      }
      
      this.saveToStorage();
    }
  }

  clearErrors(): void {
    this.errors.clear();
    this.reportQueue = [];
    this.saveToStorage();
  }

  getError(errorId: string): TeslaError | undefined {
    return this.errors.get(errorId);
  }

  getErrors(): TeslaError[] {
    return Array.from(this.errors.values());
  }

  getStats(): TeslaErrorStats {
    return this.calculateStats();
  }

  updateConfig(newConfig: Partial<TeslaErrorProviderConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  getConfig(): TeslaErrorProviderConfig {
    return { ...this.config };
  }

  isErrorOccurring(): boolean {
    const oneMinuteAgo = Date.now() - 60000;
    return Array.from(this.errors.values()).some(
      error => error.timestamp > oneMinuteAgo && !error.resolved
    );
  }

  getLastError(): TeslaError | undefined {
    const errors = Array.from(this.errors.values());
    return errors.sort((a, b) => b.timestamp - a.timestamp)[0];
  }

  exportErrorLog(): string {
    return JSON.stringify(Array.from(this.errors.values()), null, 2);
  }

  importErrorLog(log: string): void {
    try {
      const errors: TeslaError[] = JSON.parse(log);
      errors.forEach(error => {
        this.errors.set(error.id, error);
      });
      this.saveToStorage();
    } catch (error) {
      throw new Error('Invalid error log format');
    }
  }

  destroy(): void {
    if (this.statsTimer) {
      clearInterval(this.statsTimer);
    }
    if (this.reportTimer) {
      clearInterval(this.reportTimer);
    }
    this.flushReportQueue();
  }
}

// Provider 組件
interface TeslaErrorProviderProps {
  children: ReactNode;
  config?: Partial<TeslaErrorProviderConfig>;
  errorBoundaryConfig?: Partial<TeslaErrorBoundaryConfig>;
}

export const TeslaErrorProvider: React.FC<TeslaErrorProviderProps> = ({
  children,
  config = {},
  errorBoundaryConfig = {},
}) => {
  const [manager] = useState(() => {
    const defaultConfig: TeslaErrorProviderConfig = {
      enableGlobalHandler: true,
      enablePromiseRejectionHandler: true,
      enableNetworkErrorHandler: true,
      enableConsoleCapture: false,
      enableErrorReporting: false,
      reportBatchSize: 10,
      reportInterval: 30000,
      enableLocalStorage: true,
      maxStoredErrors: 100,
      storagePrefix: 'tesla',
      enableStats: true,
      statsInterval: 60000,
      developmentMode: process.env.NODE_ENV === 'development',
      enableDebugLogging: process.env.NODE_ENV === 'development',
      ...config,
    };

    return new TeslaErrorManager(defaultConfig);
  });

  useEffect(() => {
    return () => {
      manager.destroy();
    };
  }, [manager]);

  const contextValue: TeslaErrorContextType = {
    reportError: (error, context, severity) => 
      manager.reportCustomError(error, context, severity),
    resolveError: (errorId) => manager.resolveError(errorId),
    clearErrors: () => manager.clearErrors(),
    getError: (errorId) => manager.getError(errorId),
    getErrors: () => manager.getErrors(),
    getStats: () => manager.getStats(),
    resetStats: () => manager.clearErrors(),
    updateConfig: (newConfig) => manager.updateConfig(newConfig),
    getConfig: () => manager.getConfig(),
    isErrorOccurring: () => manager.isErrorOccurring(),
    getLastError: () => manager.getLastError(),
    exportErrorLog: () => manager.exportErrorLog(),
    importErrorLog: (log) => manager.importErrorLog(log),
  };

  return (
    <TeslaErrorContext.Provider value={contextValue}>
      <TeslaErrorBoundary config={errorBoundaryConfig}>
        {children}
      </TeslaErrorBoundary>
    </TeslaErrorContext.Provider>
  );
};

// Hook
export const useTeslaError = () => {
  const context = useContext(TeslaErrorContext);
  if (!context) {
    throw new Error('useTeslaError must be used within a TeslaErrorProvider');
  }
  return context;
};

export default TeslaErrorProvider;