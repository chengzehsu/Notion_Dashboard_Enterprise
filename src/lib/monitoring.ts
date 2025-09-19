/**
 * Tesla Dashboard Advanced Performance Monitoring (APM)
 * Real-time performance tracking and alerting system
 */

export interface PerformanceMetrics {
  // Core Web Vitals
  firstContentfulPaint?: number;
  largestContentfulPaint?: number;
  cumulativeLayoutShift?: number;
  firstInputDelay?: number;
  
  // Business Metrics
  dashboardLoadTime: number;
  notionApiResponseTime: number;
  chartRenderTime: number;
  
  // Resource Metrics
  memoryUsage: number;
  cacheHitRate: number;
  errorRate: number;
  
  // User Experience Metrics
  sessionDuration: number;
  interactionCount: number;
  bounceRate: number;
}

export interface AlertThresholds {
  dashboardLoadTime: number; // max 2000ms
  apiResponseTime: number;   // max 1500ms
  errorRate: number;         // max 0.05 (5%)
  cacheHitRate: number;      // min 0.8 (80%)
  memoryUsage: number;       // max 100MB
}

class TeslaMonitoringService {
  private static instance: TeslaMonitoringService;
  private metrics: PerformanceMetrics[] = [];
  private thresholds: AlertThresholds;
  private alertCallbacks: ((metric: string, value: number, threshold: number) => void)[] = [];

  constructor() {
    this.thresholds = {
      dashboardLoadTime: 2000,
      apiResponseTime: 1500,
      errorRate: 0.05,
      cacheHitRate: 0.8,
      memoryUsage: 100 * 1024 * 1024, // 100MB
    };

    if (typeof window !== 'undefined') {
      this.initializeBrowserMetrics();
    }
  }

  static getInstance(): TeslaMonitoringService {
    if (!TeslaMonitoringService.instance) {
      TeslaMonitoringService.instance = new TeslaMonitoringService();
    }
    return TeslaMonitoringService.instance;
  }

  /**
   * Initialize browser-based performance monitoring
   */
  private initializeBrowserMetrics(): void {
    // Core Web Vitals monitoring
    this.observeWebVitals();
    
    // Custom Tesla Dashboard metrics
    this.observeDashboardMetrics();
    
    // Error tracking
    this.setupErrorTracking();
    
    // Memory monitoring
    this.startMemoryMonitoring();
  }

  /**
   * Observe Core Web Vitals using Performance Observer API
   */
  private observeWebVitals(): void {
    // First Contentful Paint
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.name === 'first-contentful-paint') {
          this.recordMetric('firstContentfulPaint', entry.startTime);
        }
      }
    }).observe({ entryTypes: ['paint'] });

    // Largest Contentful Paint
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1];
      this.recordMetric('largestContentfulPaint', lastEntry.startTime);
    }).observe({ entryTypes: ['largest-contentful-paint'] });

    // Cumulative Layout Shift
    new PerformanceObserver((list) => {
      let cumulativeScore = 0;
      for (const entry of list.getEntries()) {
        if (!(entry as any).hadRecentInput) {
          cumulativeScore += (entry as any).value;
        }
      }
      this.recordMetric('cumulativeLayoutShift', cumulativeScore);
    }).observe({ entryTypes: ['layout-shift'] });

    // First Input Delay
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        this.recordMetric('firstInputDelay', (entry as any).processingStart - entry.startTime);
      }
    }).observe({ entryTypes: ['first-input'] });
  }

  /**
   * Monitor Tesla Dashboard specific metrics
   */
  private observeDashboardMetrics(): void {
    // Track dashboard load time
    const dashboardLoadStart = performance.now();
    
    // Wait for dashboard to be fully loaded
    const checkDashboardReady = () => {
      const kpiCards = document.querySelectorAll('[data-testid="kpi-card"]');
      const charts = document.querySelectorAll('[data-testid="chart-container"]');
      
      if (kpiCards.length >= 4 && charts.length >= 3) {
        const loadTime = performance.now() - dashboardLoadStart;
        this.recordMetric('dashboardLoadTime', loadTime);
        this.checkAlert('dashboardLoadTime', loadTime);
      } else {
        setTimeout(checkDashboardReady, 100);
      }
    };
    
    setTimeout(checkDashboardReady, 100);
  }

  /**
   * Setup comprehensive error tracking
   */
  private setupErrorTracking(): void {
    let errorCount = 0;
    let totalInteractions = 0;

    window.addEventListener('error', (event) => {
      errorCount++;
      this.recordError(event.error?.message || 'Unknown error', event.filename, event.lineno);
      
      const errorRate = errorCount / Math.max(totalInteractions, 1);
      this.recordMetric('errorRate', errorRate);
      this.checkAlert('errorRate', errorRate);
    });

    window.addEventListener('unhandledrejection', (event) => {
      errorCount++;
      this.recordError(`Promise rejection: ${event.reason}`, 'unknown', 0);
      
      const errorRate = errorCount / Math.max(totalInteractions, 1);
      this.recordMetric('errorRate', errorRate);
      this.checkAlert('errorRate', errorRate);
    });

    // Track user interactions
    ['click', 'keydown', 'scroll'].forEach(event => {
      document.addEventListener(event, () => {
        totalInteractions++;
      });
    });
  }

  /**
   * Monitor memory usage
   */
  private startMemoryMonitoring(): void {
    setInterval(() => {
      if ('memory' in performance) {
        const memory = (performance as any).memory;
        this.recordMetric('memoryUsage', memory.usedJSHeapSize);
        this.checkAlert('memoryUsage', memory.usedJSHeapSize);
      }
    }, 10000); // Check every 10 seconds
  }

  /**
   * Record performance metric
   */
  recordMetric(name: keyof PerformanceMetrics, value: number): void {
    const timestamp = Date.now();
    
    // Store in local metrics array
    this.metrics.push({
      [name]: value,
      dashboardLoadTime: 0,
      notionApiResponseTime: 0,
      chartRenderTime: 0,
      memoryUsage: 0,
      cacheHitRate: 0,
      errorRate: 0,
      sessionDuration: 0,
      interactionCount: 0,
      bounceRate: 0,
    });

    // Send to analytics endpoint
    this.sendMetricToAnalytics(name, value, timestamp);
  }

  /**
   * Record API performance
   */
  recordApiCall(endpoint: string, duration: number, success: boolean): void {
    this.recordMetric('notionApiResponseTime', duration);
    this.checkAlert('apiResponseTime', duration);
    
    // Track API success rate
    const errorRate = success ? 0 : 1;
    this.recordMetric('errorRate', errorRate);
  }

  /**
   * Record chart render performance
   */
  recordChartRender(chartType: string, duration: number): void {
    this.recordMetric('chartRenderTime', duration);
    
    // Track Tesla animation performance
    if (duration > 100) {
      console.warn(`Tesla ${chartType} chart render exceeded 100ms: ${duration}ms`);
    }
  }

  /**
   * Record cache performance
   */
  recordCacheHit(isHit: boolean): void {
    // Simple moving average for cache hit rate
    const hitRate = isHit ? 1 : 0;
    this.recordMetric('cacheHitRate', hitRate);
    this.checkAlert('cacheHitRate', hitRate);
  }

  /**
   * Check if metric exceeds threshold and trigger alert
   */
  private checkAlert(metric: keyof AlertThresholds, value: number): void {
    const threshold = this.thresholds[metric];
    
    let shouldAlert = false;
    
    switch (metric) {
      case 'cacheHitRate':
        shouldAlert = value < threshold;
        break;
      default:
        shouldAlert = value > threshold;
    }
    
    if (shouldAlert) {
      this.alertCallbacks.forEach(callback => {
        callback(metric, value, threshold);
      });
    }
  }

  /**
   * Record error with context
   */
  private recordError(message: string, source: string, line: number): void {
    const errorData = {
      message,
      source,
      line,
      timestamp: Date.now(),
      userAgent: navigator.userAgent,
      url: window.location.href,
    };
    
    // Send to error tracking service
    this.sendErrorToTracking(errorData);
  }

  /**
   * Send metric to analytics endpoint
   */
  private async sendMetricToAnalytics(name: string, value: number, timestamp: number): Promise<void> {
    try {
      await fetch('/api/analytics/metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metric: name,
          value,
          timestamp,
          session: this.getSessionId(),
        }),
      });
    } catch (error) {
      console.warn('Failed to send metric to analytics:', error);
    }
  }

  /**
   * Send error to tracking service
   */
  private async sendErrorToTracking(errorData: any): Promise<void> {
    try {
      await fetch('/api/analytics/errors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(errorData),
      });
    } catch (error) {
      console.warn('Failed to send error to tracking:', error);
    }
  }

  /**
   * Get or create session ID
   */
  private getSessionId(): string {
    let sessionId = sessionStorage.getItem('tesla-dashboard-session');
    if (!sessionId) {
      sessionId = `tesla-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem('tesla-dashboard-session', sessionId);
    }
    return sessionId;
  }

  /**
   * Register alert callback
   */
  onAlert(callback: (metric: string, value: number, threshold: number) => void): void {
    this.alertCallbacks.push(callback);
  }

  /**
   * Get current performance summary
   */
  getPerformanceSummary(): PerformanceMetrics {
    if (this.metrics.length === 0) {
      return {
        dashboardLoadTime: 0,
        notionApiResponseTime: 0,
        chartRenderTime: 0,
        memoryUsage: 0,
        cacheHitRate: 0,
        errorRate: 0,
        sessionDuration: 0,
        interactionCount: 0,
        bounceRate: 0,
      };
    }

    // Calculate averages from recent metrics
    const recentMetrics = this.metrics.slice(-10);
    const summary: PerformanceMetrics = {
      dashboardLoadTime: 0,
      notionApiResponseTime: 0,
      chartRenderTime: 0,
      memoryUsage: 0,
      cacheHitRate: 0,
      errorRate: 0,
      sessionDuration: 0,
      interactionCount: 0,
      bounceRate: 0,
    };

    Object.keys(summary).forEach(key => {
      const values = recentMetrics
        .map(m => m[key as keyof PerformanceMetrics])
        .filter((v): v is number => v !== undefined && typeof v === 'number' && v > 0);
      
      if (values.length > 0) {
        (summary as any)[key] = values.reduce((sum, val) => sum + val, 0) / values.length;
      }
    });

    return summary;
  }

  /**
   * Get performance health score (0-100)
   */
  getHealthScore(): number {
    const summary = this.getPerformanceSummary();
    let score = 100;

    // Deduct points for poor metrics
    if (summary.dashboardLoadTime > 2000) score -= 20;
    if (summary.notionApiResponseTime > 1500) score -= 15;
    if (summary.errorRate > 0.05) score -= 25;
    if (summary.cacheHitRate < 0.8) score -= 10;
    if (summary.memoryUsage > 100 * 1024 * 1024) score -= 10;
    if (summary.chartRenderTime > 100) score -= 10;

    return Math.max(0, score);
  }
}

// Export singleton instance
export const teslaMonitoring = TeslaMonitoringService.getInstance();

// Hook for React components
export function usePerformanceMonitoring() {
  return {
    recordMetric: (name: keyof PerformanceMetrics, value: number) => 
      teslaMonitoring.recordMetric(name, value),
    recordApiCall: (endpoint: string, duration: number, success: boolean) =>
      teslaMonitoring.recordApiCall(endpoint, duration, success),
    recordChartRender: (chartType: string, duration: number) =>
      teslaMonitoring.recordChartRender(chartType, duration),
    recordCacheHit: (isHit: boolean) =>
      teslaMonitoring.recordCacheHit(isHit),
    getHealthScore: () => teslaMonitoring.getHealthScore(),
    getPerformanceSummary: () => teslaMonitoring.getPerformanceSummary(),
    onAlert: (callback: (metric: string, value: number, threshold: number) => void) =>
      teslaMonitoring.onAlert(callback),
  };
}