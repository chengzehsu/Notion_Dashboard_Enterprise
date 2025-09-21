/**
 * Tesla 效能監控系統
 * 
 * DevOps/基礎設施工程師專用 - 持續效能監控和告警
 */

const fs = require('fs');
const path = require('path');
const lighthouse = require('lighthouse');
const chromeLauncher = require('chrome-launcher');

class TeslaPerformanceMonitor {
  constructor() {
    this.metrics = {
      // Tesla 效能基準
      benchmarks: {
        fcp: 1.2,      // First Contentful Paint < 1.2s
        lcp: 2.5,      // Largest Contentful Paint < 2.5s
        fid: 100,      // First Input Delay < 100ms
        cls: 0.1,      // Cumulative Layout Shift < 0.1
        ttfb: 600,     // Time to First Byte < 600ms
        bundleSize: 500, // Bundle Size < 500KB
        teslaAnimationFPS: 60 // Tesla 動畫 FPS > 60
      },
      
      // 告警閾值
      alerts: {
        critical: {
          fcp: 3.0,
          lcp: 4.0,
          bundleSize: 1000
        },
        warning: {
          fcp: 2.0,
          lcp: 3.0,
          bundleSize: 750
        }
      }
    };
    
    this.reportPath = path.join(process.cwd(), 'performance-reports');
    this.ensureReportDirectory();
  }

  ensureReportDirectory() {
    if (!fs.existsSync(this.reportPath)) {
      fs.mkdirSync(this.reportPath, { recursive: true });
    }
  }

  /**
   * 執行完整效能監控
   */
  async runFullMonitoring(url = 'http://localhost:3000') {
    console.log('🚀 Tesla 效能監控開始...');
    
    try {
      // 1. Lighthouse 效能測試
      const lighthouseResults = await this.runLighthouseAudit(url);
      
      // 2. Bundle 大小監控
      const bundleAnalysis = await this.monitorBundleSize();
      
      // 3. Tesla 動畫效能測試
      const animationPerformance = await this.testTeslaAnimations(url);
      
      // 4. 載入時間監控
      const loadTimeResults = await this.monitorLoadTimes(url);
      
      // 5. 記憶體使用監控
      const memoryUsage = await this.monitorMemoryUsage(url);
      
      // 6. 生成效能報告
      const report = await this.generatePerformanceReport({
        lighthouse: lighthouseResults,
        bundle: bundleAnalysis,
        animations: animationPerformance,
        loadTimes: loadTimeResults,
        memory: memoryUsage
      });
      
      // 7. 檢查告警條件
      const alerts = this.checkAlertConditions(report);
      
      // 8. 輸出結果
      this.outputResults(report, alerts);
      
      console.log('✅ Tesla 效能監控完成');
      return { report, alerts };
      
    } catch (error) {
      console.error('❌ 效能監控失敗:', error);
      throw error;
    }
  }

  /**
   * 執行 Lighthouse 效能審計
   */
  async runLighthouseAudit(url) {
    console.log('🔍 執行 Lighthouse 效能審計...');
    
    const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless'] });
    
    try {
      const options = {
        logLevel: 'info',
        output: 'json',
        onlyCategories: ['performance'],
        port: chrome.port,
        settings: {
          // Tesla 特定設定
          throttlingMethod: 'simulate',
          throttling: {
            rttMs: 40,
            throughputKbps: 10240,
            cpuSlowdownMultiplier: 1
          },
          screenEmulation: {
            mobile: false,
            width: 1920,
            height: 1080,
            deviceScaleFactor: 1,
            disabled: false
          }
        }
      };
      
      const runnerResult = await lighthouse(url, options);
      
      const metrics = {
        score: runnerResult.lhr.categories.performance.score * 100,
        fcp: runnerResult.lhr.audits['first-contentful-paint'].numericValue,
        lcp: runnerResult.lhr.audits['largest-contentful-paint'].numericValue,
        fid: runnerResult.lhr.audits['max-potential-fid']?.numericValue || 0,
        cls: runnerResult.lhr.audits['cumulative-layout-shift'].numericValue,
        ttfb: runnerResult.lhr.audits['server-response-time']?.numericValue || 0,
        speedIndex: runnerResult.lhr.audits['speed-index'].numericValue,
        tti: runnerResult.lhr.audits['interactive'].numericValue
      };
      
      // 儲存完整報告
      const reportPath = path.join(this.reportPath, `lighthouse-${Date.now()}.json`);
      fs.writeFileSync(reportPath, JSON.stringify(runnerResult.lhr, null, 2));
      
      console.log(`✅ Lighthouse 審計完成，效能分數: ${metrics.score.toFixed(1)}`);
      return metrics;
      
    } finally {
      await chrome.kill();
    }
  }

  /**
   * 監控 Bundle 大小
   */
  async monitorBundleSize() {
    console.log('📦 監控 Bundle 大小...');
    
    const buildPath = path.join(process.cwd(), '.next');
    
    if (!fs.existsSync(buildPath)) {
      console.log('⚠️ 找不到 build 資料夾，跳過 Bundle 監控');
      return { size: 0, warning: 'No build found' };
    }
    
    // 計算主要 Bundle 檔案大小
    const staticPath = path.join(buildPath, 'static');
    let totalSize = 0;
    const files = [];
    
    const calculateSize = (dir) => {
      if (!fs.existsSync(dir)) return;
      
      const items = fs.readdirSync(dir);
      items.forEach(item => {
        const itemPath = path.join(dir, item);
        const stats = fs.statSync(itemPath);
        
        if (stats.isDirectory()) {
          calculateSize(itemPath);
        } else if (item.endsWith('.js') || item.endsWith('.css')) {
          totalSize += stats.size;
          files.push({
            name: item,
            size: stats.size,
            path: itemPath
          });
        }
      });
    };
    
    calculateSize(staticPath);
    
    const sizeInKB = totalSize / 1024;
    const status = sizeInKB > this.metrics.benchmarks.bundleSize ? 'warning' : 'good';
    
    console.log(`📦 Bundle 總大小: ${sizeInKB.toFixed(1)}KB (${status})`);
    
    return {
      totalSize: totalSize,
      sizeInKB: sizeInKB,
      files: files.sort((a, b) => b.size - a.size).slice(0, 10), // 前 10 大檔案
      status: status
    };
  }

  /**
   * 測試 Tesla 動畫效能
   */
  async testTeslaAnimations(url) {
    console.log('🎭 測試 Tesla 動畫效能...');
    
    const puppeteer = require('puppeteer');
    const browser = await puppeteer.launch({ headless: true });
    
    try {
      const page = await browser.newPage();
      
      // 監控 FPS
      await page.evaluateOnNewDocument(() => {
        window.teslaAnimationMetrics = {
          frames: [],
          startTime: performance.now()
        };
        
        let lastTime = performance.now();
        
        function measureFPS() {
          const currentTime = performance.now();
          const delta = currentTime - lastTime;
          
          window.teslaAnimationMetrics.frames.push({
            timestamp: currentTime,
            delta: delta,
            fps: 1000 / delta
          });
          
          lastTime = currentTime;
          requestAnimationFrame(measureFPS);
        }
        
        requestAnimationFrame(measureFPS);
      });
      
      await page.goto(url, { waitUntil: 'networkidle2' });
      
      // 觸發 Tesla 動畫
      await page.evaluate(() => {
        // 尋找並觸發 Tesla 動畫元素
        const animatedElements = document.querySelectorAll('[class*="tesla-"], [class*="animate-"]');
        
        animatedElements.forEach(element => {
          // 觸發懸停和點擊事件
          element.dispatchEvent(new MouseEvent('mouseenter'));
          setTimeout(() => {
            element.dispatchEvent(new MouseEvent('mouseleave'));
          }, 500);
        });
      });
      
      // 等待動畫完成
      await page.waitForTimeout(3000);
      
      // 收集效能數據
      const metrics = await page.evaluate(() => {
        const data = window.teslaAnimationMetrics;
        const frames = data.frames.slice(10); // 跳過初始化階段
        
        const fps = frames.map(f => f.fps).filter(f => f < 1000); // 過濾異常值
        const avgFPS = fps.reduce((sum, f) => sum + f, 0) / fps.length;
        const minFPS = Math.min(...fps);
        const maxFPS = Math.max(...fps);
        
        return {
          averageFPS: avgFPS,
          minimumFPS: minFPS,
          maximumFPS: maxFPS,
          totalFrames: frames.length,
          frameDrops: fps.filter(f => f < 30).length
        };
      });
      
      const performance = metrics.averageFPS >= this.metrics.benchmarks.teslaAnimationFPS ? 'excellent' : 
                         metrics.averageFPS >= 30 ? 'good' : 'poor';
      
      console.log(`🎭 Tesla 動畫效能: 平均 ${metrics.averageFPS.toFixed(1)} FPS (${performance})`);
      
      return { ...metrics, performance };
      
    } finally {
      await browser.close();
    }
  }

  /**
   * 監控載入時間
   */
  async monitorLoadTimes(url) {
    console.log('⏱️ 監控載入時間...');
    
    const puppeteer = require('puppeteer');
    const browser = await puppeteer.launch({ headless: true });
    
    try {
      const page = await browser.newPage();
      
      // 開始效能監控
      await page.tracing.start({ 
        path: path.join(this.reportPath, `trace-${Date.now()}.json`),
        screenshots: true 
      });
      
      const startTime = Date.now();
      
      // 載入頁面並測量關鍵時間點
      const response = await page.goto(url, { waitUntil: 'networkidle2' });
      
      const loadTime = Date.now() - startTime;
      
      // 測量 Tesla 組件載入時間
      const teslaLoadTimes = await page.evaluate(() => {
        const teslaElements = document.querySelectorAll('[class*="tesla-"]');
        const loadedElements = Array.from(teslaElements).filter(el => 
          el.offsetHeight > 0 && el.offsetWidth > 0
        );
        
        return {
          totalTeslaElements: teslaElements.length,
          loadedTeslaElements: loadedElements.length,
          loadPercentage: (loadedElements.length / teslaElements.length) * 100
        };
      });
      
      await page.tracing.stop();
      
      const metrics = {
        totalLoadTime: loadTime,
        responseStatus: response.status(),
        teslaComponents: teslaLoadTimes,
        performance: loadTime < 3000 ? 'good' : loadTime < 5000 ? 'fair' : 'poor'
      };
      
      console.log(`⏱️ 總載入時間: ${loadTime}ms (${metrics.performance})`);
      
      return metrics;
      
    } finally {
      await browser.close();
    }
  }

  /**
   * 監控記憶體使用
   */
  async monitorMemoryUsage(url) {
    console.log('💾 監控記憶體使用...');
    
    const puppeteer = require('puppeteer');
    const browser = await puppeteer.launch({ 
      headless: true,
      args: ['--enable-precise-memory-info']
    });
    
    try {
      const page = await browser.newPage();
      await page.goto(url, { waitUntil: 'networkidle2' });
      
      // 測量初始記憶體
      const initialMemory = await page.evaluate(() => {
        if (performance.memory) {
          return {
            used: performance.memory.usedJSHeapSize,
            total: performance.memory.totalJSHeapSize,
            limit: performance.memory.jsHeapSizeLimit
          };
        }
        return null;
      });
      
      // 觸發互動以測量記憶體變化
      await page.evaluate(() => {
        // 模擬使用者互動
        document.body.click();
        
        // 強制垃圾回收（如果支援）
        if (window.gc) {
          window.gc();
        }
      });
      
      await page.waitForTimeout(2000);
      
      const finalMemory = await page.evaluate(() => {
        if (performance.memory) {
          return {
            used: performance.memory.usedJSHeapSize,
            total: performance.memory.totalJSHeapSize,
            limit: performance.memory.jsHeapSizeLimit
          };
        }
        return null;
      });
      
      let metrics = { supported: false };
      
      if (initialMemory && finalMemory) {
        metrics = {
          supported: true,
          initial: initialMemory,
          final: finalMemory,
          growth: finalMemory.used - initialMemory.used,
          growthPercentage: ((finalMemory.used - initialMemory.used) / initialMemory.used) * 100,
          utilization: (finalMemory.used / finalMemory.limit) * 100
        };
        
        console.log(`💾 記憶體使用: ${(finalMemory.used / 1024 / 1024).toFixed(1)}MB`);
      }
      
      return metrics;
      
    } finally {
      await browser.close();
    }
  }

  /**
   * 生成效能報告
   */
  async generatePerformanceReport(data) {
    const report = {
      timestamp: new Date().toISOString(),
      tesla: {
        version: '1.0.0',
        environment: process.env.NODE_ENV || 'development'
      },
      summary: {
        overallScore: this.calculateOverallScore(data),
        status: 'analyzed'
      },
      metrics: data,
      benchmarks: this.metrics.benchmarks,
      recommendations: this.generateRecommendations(data)
    };
    
    // 儲存報告
    const reportPath = path.join(this.reportPath, `tesla-performance-${Date.now()}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    return report;
  }

  /**
   * 計算總體效能分數
   */
  calculateOverallScore(data) {
    let score = 0;
    let factors = 0;
    
    // Lighthouse 分數 (40%)
    if (data.lighthouse?.score) {
      score += data.lighthouse.score * 0.4;
      factors += 0.4;
    }
    
    // Bundle 大小 (20%)
    if (data.bundle?.status === 'good') {
      score += 100 * 0.2;
      factors += 0.2;
    }
    
    // 動畫效能 (25%)
    if (data.animations?.performance === 'excellent') {
      score += 100 * 0.25;
      factors += 0.25;
    } else if (data.animations?.performance === 'good') {
      score += 80 * 0.25;
      factors += 0.25;
    }
    
    // 載入時間 (15%)
    if (data.loadTimes?.performance === 'good') {
      score += 100 * 0.15;
      factors += 0.15;
    } else if (data.loadTimes?.performance === 'fair') {
      score += 70 * 0.15;
      factors += 0.15;
    }
    
    return factors > 0 ? score / factors : 0;
  }

  /**
   * 生成效能優化建議
   */
  generateRecommendations(data) {
    const recommendations = [];
    
    // Lighthouse 建議
    if (data.lighthouse?.score < 80) {
      recommendations.push({
        priority: 'high',
        category: 'core-vitals',
        title: '核心網頁指標優化',
        actions: [
          '優化 Largest Contentful Paint (LCP)',
          '減少 Cumulative Layout Shift (CLS)',
          '改善 First Input Delay (FID)'
        ]
      });
    }
    
    // Bundle 優化建議
    if (data.bundle?.status !== 'good') {
      recommendations.push({
        priority: 'high',
        category: 'bundle-optimization',
        title: 'Bundle 大小優化',
        actions: [
          '實施代碼分割',
          '移除未使用的依賴',
          '優化 Tree Shaking',
          '壓縮靜態資源'
        ]
      });
    }
    
    // 動畫效能建議
    if (data.animations?.performance !== 'excellent') {
      recommendations.push({
        priority: 'medium',
        category: 'animation-performance',
        title: 'Tesla 動畫效能優化',
        actions: [
          '使用 GPU 加速動畫',
          '減少複雜的 CSS 轉場',
          '實施動畫降級策略',
          '優化動畫時序'
        ]
      });
    }
    
    return recommendations;
  }

  /**
   * 檢查告警條件
   */
  checkAlertConditions(report) {
    const alerts = [];
    
    // 檢查關鍵效能指標
    if (report.metrics.lighthouse) {
      const metrics = report.metrics.lighthouse;
      
      if (metrics.fcp > this.metrics.alerts.critical.fcp * 1000) {
        alerts.push({
          level: 'critical',
          metric: 'First Contentful Paint',
          value: `${(metrics.fcp / 1000).toFixed(2)}s`,
          threshold: `${this.metrics.alerts.critical.fcp}s`
        });
      }
      
      if (metrics.lcp > this.metrics.alerts.critical.lcp * 1000) {
        alerts.push({
          level: 'critical',
          metric: 'Largest Contentful Paint',
          value: `${(metrics.lcp / 1000).toFixed(2)}s`,
          threshold: `${this.metrics.alerts.critical.lcp}s`
        });
      }
    }
    
    // 檢查 Bundle 大小
    if (report.metrics.bundle?.sizeInKB > this.metrics.alerts.critical.bundleSize) {
      alerts.push({
        level: 'critical',
        metric: 'Bundle Size',
        value: `${report.metrics.bundle.sizeInKB.toFixed(1)}KB`,
        threshold: `${this.metrics.alerts.critical.bundleSize}KB`
      });
    }
    
    return alerts;
  }

  /**
   * 輸出監控結果
   */
  outputResults(report, alerts) {
    console.log('\n🚀 Tesla 效能監控結果:');
    console.log(`總體效能分數: ${report.summary.overallScore.toFixed(1)}/100`);
    
    if (alerts.length > 0) {
      console.log('\n🚨 效能告警:');
      alerts.forEach(alert => {
        const icon = alert.level === 'critical' ? '🔴' : '🟡';
        console.log(`${icon} ${alert.metric}: ${alert.value} (閾值: ${alert.threshold})`);
      });
    } else {
      console.log('\n✅ 所有效能指標正常');
    }
    
    if (report.recommendations.length > 0) {
      console.log('\n💡 優化建議:');
      report.recommendations.forEach(rec => {
        console.log(`${rec.priority === 'high' ? '🔴' : '🟡'} ${rec.title}`);
      });
    }
  }
}

// CLI 介面
if (require.main === module) {
  const monitor = new TeslaPerformanceMonitor();
  
  const command = process.argv[2] || 'full';
  const url = process.argv[3] || 'http://localhost:3000';
  
  switch (command) {
    case 'full':
      monitor.runFullMonitoring(url);
      break;
    case 'lighthouse':
      monitor.runLighthouseAudit(url);
      break;
    case 'bundle':
      monitor.monitorBundleSize();
      break;
    case 'animations':
      monitor.testTeslaAnimations(url);
      break;
    default:
      console.log('使用方式: node performance-monitor.js [full|lighthouse|bundle|animations] [url]');
  }
}

module.exports = TeslaPerformanceMonitor;