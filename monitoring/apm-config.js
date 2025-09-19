/**
 * Tesla Dashboard - 應用效能監控 (APM) 配置
 * DevOps Engineer Implementation
 */

const performanceConfig = {
  // 核心效能指標閾值
  thresholds: {
    // Core Web Vitals (Tesla 標準)
    LCP: 2500, // Largest Contentful Paint < 2.5s
    FID: 100,  // First Input Delay < 100ms
    CLS: 0.1,  // Cumulative Layout Shift < 0.1
    
    // 自定義業務指標
    apiResponseTime: 2000,     // API 回應時間 < 2s
    notionApiLatency: 1500,    // Notion API 延遲 < 1.5s
    chartRenderTime: 1000,     // 圖表渲染時間 < 1s
    dashboardLoadTime: 3000,   // 儀表板載入時間 < 3s
  },

  // 監控端點配置
  endpoints: {
    health: '/api/health',
    metrics: '/api/metrics',
    notion: '/api/notion-proxy',
    performance: '/api/performance'
  },

  // 告警配置
  alerts: {
    // 錯誤率告警 (> 5%)
    errorRate: {
      threshold: 0.05,
      window: '5m',
      severity: 'critical'
    },
    
    // 回應時間告警
    responseTime: {
      threshold: 3000, // 3秒
      window: '1m',
      severity: 'warning'
    },
    
    // Notion API 可用性
    notionApiHealth: {
      threshold: 0.95, // 95% 可用性
      window: '5m',
      severity: 'critical'
    }
  },

  // 效能採樣配置
  sampling: {
    // 生產環境 10% 採樣
    production: 0.1,
    // 開發環境 100% 採樣
    development: 1.0,
    // 暫存環境 50% 採樣
    staging: 0.5
  }
};

// Web Vitals 收集器
export class WebVitalsCollector {
  constructor() {
    this.metrics = new Map();
    this.startTime = Date.now();
    this.isProduction = process.env.NODE_ENV === 'production';
  }

  // 收集 Core Web Vitals
  collectWebVitals() {
    if (typeof window === 'undefined') return;

    // 動態導入 web-vitals (避免 SSR 問題)
    import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
      getCLS(this.onVital.bind(this));
      getFID(this.onVital.bind(this));
      getFCP(this.onVital.bind(this));
      getLCP(this.onVital.bind(this));
      getTTFB(this.onVital.bind(this));
    }).catch(console.warn);
  }

  // 處理效能指標
  onVital(metric) {
    this.metrics.set(metric.name, metric);
    
    // 檢查閾值並發送告警
    const threshold = performanceConfig.thresholds[metric.name];
    if (threshold && metric.value > threshold) {
      this.sendAlert(metric, threshold);
    }

    // 發送到監控服務
    this.sendMetric(metric);
  }

  // 自定義業務指標
  recordCustomMetric(name, value, labels = {}) {
    const metric = {
      name,
      value,
      labels,
      timestamp: Date.now(),
      id: `${name}-${Date.now()}`
    };

    this.metrics.set(name, metric);
    this.sendMetric(metric);
  }

  // Tesla Dashboard 特定指標
  recordTeslaMetrics() {
    // 記錄 Notion API 效能
    const notionLatency = this.measureNotionLatency();
    this.recordCustomMetric('notion_api_latency', notionLatency, { 
      endpoint: 'projects' 
    });

    // 記錄圖表渲染效能
    const chartRenderTime = this.measureChartRenderTime();
    this.recordCustomMetric('chart_render_time', chartRenderTime, { 
      type: 'tesla_dashboard' 
    });
  }

  // 測量 Notion API 延遲
  measureNotionLatency() {
    const start = performance.now();
    return fetch('/api/notion-proxy?type=projects&limit=1')
      .then(() => performance.now() - start)
      .catch(() => -1);
  }

  // 測量圖表渲染時間
  measureChartRenderTime() {
    const startTime = performance.now();
    
    // 使用 MutationObserver 監控圖表 DOM 變化
    return new Promise((resolve) => {
      const observer = new MutationObserver((mutations) => {
        const hasChartElements = mutations.some(mutation => 
          Array.from(mutation.addedNodes).some(node => 
            node.nodeType === 1 && 
            (node.classList?.contains('recharts-wrapper') || 
             node.querySelector?.('.recharts-wrapper'))
          )
        );

        if (hasChartElements) {
          observer.disconnect();
          resolve(performance.now() - startTime);
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true
      });

      // 10秒超時
      setTimeout(() => {
        observer.disconnect();
        resolve(-1);
      }, 10000);
    });
  }

  // 發送指標到監控服務
  sendMetric(metric) {
    if (!this.isProduction && !this.shouldSample()) return;

    // 發送到 APM 服務 (例如 Datadog, New Relic, 或自建服務)
    fetch('/api/metrics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...metric,
        userAgent: navigator.userAgent,
        url: window.location.href,
        timestamp: Date.now()
      })
    }).catch(console.warn);
  }

  // 發送告警
  sendAlert(metric, threshold) {
    fetch('/api/alerts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'performance_threshold_exceeded',
        metric: metric.name,
        value: metric.value,
        threshold,
        severity: this.getSeverity(metric.name, metric.value, threshold),
        timestamp: Date.now(),
        url: window.location.href
      })
    }).catch(console.warn);
  }

  // 判斷告警嚴重程度
  getSeverity(metricName, value, threshold) {
    const ratio = value / threshold;
    if (ratio > 2) return 'critical';
    if (ratio > 1.5) return 'high';
    if (ratio > 1.2) return 'medium';
    return 'low';
  }

  // 採樣決策
  shouldSample() {
    const env = process.env.NODE_ENV || 'development';
    const samplingRate = performanceConfig.sampling[env] || 1.0;
    return Math.random() < samplingRate;
  }

  // 獲取所有收集的指標
  getAllMetrics() {
    return Object.fromEntries(this.metrics);
  }

  // 重置指標
  reset() {
    this.metrics.clear();
    this.startTime = Date.now();
  }
}

// 導出單例
export const webVitalsCollector = new WebVitalsCollector();

// 自動初始化
if (typeof window !== 'undefined') {
  webVitalsCollector.collectWebVitals();
  
  // 每 30 秒收集自定義指標
  setInterval(() => {
    webVitalsCollector.recordTeslaMetrics();
  }, 30000);
}

export default performanceConfig;