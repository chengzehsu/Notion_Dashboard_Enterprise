/**
 * Tesla 動畫效能監控腳本
 * 
 * 互動設計師專用 - 自動化效能測試和 CI/CD 整合
 * 提供全面的動畫效能分析和優化建議
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const lighthouse = require('lighthouse');
const chromeLauncher = require('chrome-launcher');

class TeslaAnimationPerformanceMonitor {
  constructor() {
    this.config = {
      // Tesla 動畫效能基準
      benchmarks: {
        targetFPS: 60,
        minFPS: 30,
        maxFrameDrops: 5,
        maxGPUMemory: 100, // MB
        maxAnimationDuration: 2000, // ms
        maxRenderTime: 16.67, // ms for 60fps
        maxLayoutShifts: 3,
        targetAnimationScore: 80 // 0-100
      },
      
      // 測試配置
      testDuration: 30000, // 30 seconds
      sampleInterval: 100, // ms
      warmupTime: 5000, // 5 seconds
      
      // 輸出配置
      outputDir: path.join(process.cwd(), 'animation-performance-reports'),
      generateVideo: process.env.GENERATE_VIDEO === 'true',
      verbose: process.env.VERBOSE === 'true'
    };
    
    this.ensureOutputDirectory();
  }

  ensureOutputDirectory() {
    if (!fs.existsSync(this.config.outputDir)) {
      fs.mkdirSync(this.config.outputDir, { recursive: true });
    }
  }

  /**
   * 執行完整的動畫效能監控
   */
  async runFullMonitoring(url = 'http://localhost:3000') {
    console.log('🎭 Tesla 動畫效能監控開始...');
    
    const timestamp = Date.now();
    const reportId = `tesla-animation-${timestamp}`;
    
    try {
      // 1. 基本效能檢測
      console.log('📊 執行基本效能檢測...');
      const lighthouseResults = await this.runLighthouseAnimation(url);
      
      // 2. 深度動畫分析
      console.log('🎭 執行深度動畫分析...');
      const animationAnalysis = await this.runDeepAnimationAnalysis(url);
      
      // 3. GPU 效能測試
      console.log('🎮 執行 GPU 效能測試...');
      const gpuPerformance = await this.testGPUPerformance(url);
      
      // 4. 記憶體洩漏檢測
      console.log('💾 執行記憶體洩漏檢測...');
      const memoryAnalysis = await this.detectMemoryLeaks(url);
      
      // 5. 低性能設備模擬
      console.log('📱 模擬低性能設備...');
      const lowEndDeviceTest = await this.simulateLowEndDevice(url);
      
      // 6. 協助功能測試
      console.log('♿ 執行協助功能測試...');
      const accessibilityTest = await this.testAnimationAccessibility(url);
      
      // 7. 生成綜合報告
      const report = await this.generateComprehensiveReport({
        id: reportId,
        timestamp,
        url,
        lighthouse: lighthouseResults,
        animation: animationAnalysis,
        gpu: gpuPerformance,
        memory: memoryAnalysis,
        lowEndDevice: lowEndDeviceTest,
        accessibility: accessibilityTest
      });
      
      // 8. 輸出結果和建議
      await this.outputResults(report);
      
      console.log('✅ Tesla 動畫效能監控完成');
      return report;
      
    } catch (error) {
      console.error('❌ 動畫效能監控失敗:', error);
      throw error;
    }
  }

  /**
   * Lighthouse 動畫效能檢測
   */
  async runLighthouseAnimation(url) {
    const chrome = await chromeLauncher.launch({ 
      chromeFlags: ['--headless', '--no-sandbox', '--disable-dev-shm-usage'] 
    });
    
    try {
      const options = {
        logLevel: 'info',
        output: 'json',
        onlyCategories: ['performance'],
        port: chrome.port,
        settings: {
          throttlingMethod: 'simulate',
          throttling: {
            rttMs: 40,
            throughputKbps: 10240,
            cpuSlowdownMultiplier: 1
          }
        }
      };
      
      const runnerResult = await lighthouse(url, options);
      
      return {
        score: runnerResult.lhr.categories.performance.score * 100,
        fcp: runnerResult.lhr.audits['first-contentful-paint'].numericValue,
        lcp: runnerResult.lhr.audits['largest-contentful-paint'].numericValue,
        cls: runnerResult.lhr.audits['cumulative-layout-shift'].numericValue,
        tti: runnerResult.lhr.audits['interactive'].numericValue,
        tbt: runnerResult.lhr.audits['total-blocking-time'].numericValue
      };
      
    } finally {
      await chrome.kill();
    }
  }

  /**
   * 深度動畫分析
   */
  async runDeepAnimationAnalysis(url) {
    const browser = await puppeteer.launch({ 
      headless: true,
      args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-gpu-benchmarking']
    });
    
    try {
      const page = await browser.newPage();
      
      // 設置效能監控
      await page.evaluateOnNewDocument(() => {
        window.teslaAnimationMetrics = {
          frames: [],
          animations: [],
          startTime: performance.now(),
          rafCallbacks: 0,
          domMutations: 0,
          styleCalculations: 0
        };
        
        // 監控 RAF
        const originalRAF = window.requestAnimationFrame;
        window.requestAnimationFrame = function(callback) {
          window.teslaAnimationMetrics.rafCallbacks++;
          return originalRAF.call(this, function(timestamp) {
            window.teslaAnimationMetrics.frames.push({
              timestamp,
              delta: timestamp - (window.teslaAnimationMetrics.lastFrame || timestamp),
              memory: performance.memory ? performance.memory.usedJSHeapSize : null
            });
            window.teslaAnimationMetrics.lastFrame = timestamp;
            return callback(timestamp);
          });
        };
        
        // 監控 DOM 變化
        const observer = new MutationObserver((mutations) => {
          window.teslaAnimationMetrics.domMutations += mutations.length;
        });
        
        observer.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['style', 'class']
        });
        
        // 監控動畫事件
        document.addEventListener('animationstart', (e) => {
          window.teslaAnimationMetrics.animations.push({
            type: 'start',
            element: e.target.tagName + (e.target.className ? '.' + e.target.className.split(' ').join('.') : ''),
            animationName: e.animationName,
            timestamp: performance.now()
          });
        });
        
        document.addEventListener('animationend', (e) => {
          window.teslaAnimationMetrics.animations.push({
            type: 'end',
            element: e.target.tagName + (e.target.className ? '.' + e.target.className.split(' ').join('.') : ''),
            animationName: e.animationName,
            timestamp: performance.now()
          });
        });
      });
      
      await page.goto(url, { waitUntil: 'networkidle2' });
      
      // 等待暖機
      await page.waitForTimeout(this.config.warmupTime);
      
      // 觸發各種 Tesla 動畫
      await this.triggerTeslaAnimations(page);
      
      // 監控指定時間
      await page.waitForTimeout(this.config.testDuration);
      
      // 收集效能數據
      const metrics = await page.evaluate(() => {
        const data = window.teslaAnimationMetrics;
        const frames = data.frames.filter(f => f.delta > 0 && f.delta < 1000);
        
        const fps = frames.map(f => 1000 / f.delta);
        const avgFPS = fps.reduce((sum, f) => sum + f, 0) / fps.length;
        const minFPS = Math.min(...fps);
        const maxFPS = Math.max(...fps);
        const frameDrops = fps.filter(f => f < 30).length;
        
        const animationElements = document.querySelectorAll('[class*="tesla-"], [class*="animate-"]');
        const transformElements = document.querySelectorAll('[style*="transform"]');
        
        return {
          performance: {
            averageFPS: avgFPS || 0,
            minimumFPS: minFPS || 0,
            maximumFPS: maxFPS || 0,
            frameDrops,
            rafCallbacks: data.rafCallbacks,
            domMutations: data.domMutations,
            totalFrames: frames.length
          },
          animations: {
            total: data.animations.length,
            elements: animationElements.length,
            transforms: transformElements.length,
            events: data.animations
          },
          layout: {
            layoutShifts: this.calculateLayoutShifts?.() || 0,
            repaints: this.countRepaints?.() || 0
          }
        };
      });
      
      return metrics;
      
    } finally {
      await browser.close();
    }
  }

  /**
   * 觸發 Tesla 動畫測試
   */
  async triggerTeslaAnimations(page) {
    await page.evaluate(() => {
      // 尋找 Tesla 動畫元素
      const teslaElements = document.querySelectorAll('[class*="tesla-"]');
      
      teslaElements.forEach((element, index) => {
        setTimeout(() => {
          // 觸發入場動畫
          element.scrollIntoView({ behavior: 'smooth' });
          
          // 觸發 hover 效果
          element.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
          
          setTimeout(() => {
            element.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));
          }, 200);
          
          // 觸發點擊動畫
          setTimeout(() => {
            element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
          }, 400);
          
        }, index * 100);
      });
      
      // 觸發載入動畫
      const loadingElements = document.querySelectorAll('[class*="loading"], [class*="spinner"]');
      loadingElements.forEach(el => {
        el.style.display = 'block';
      });
    });
  }

  /**
   * GPU 效能測試
   */
  async testGPUPerformance(url) {
    const browser = await puppeteer.launch({ 
      headless: true,
      args: [
        '--no-sandbox', 
        '--disable-dev-shm-usage',
        '--enable-gpu-benchmarking',
        '--enable-gpu-rasterization'
      ]
    });
    
    try {
      const page = await browser.newPage();
      
      await page.evaluateOnNewDocument(() => {
        window.gpuMetrics = {
          webglSupport: false,
          webgl2Support: false,
          gpuVendor: 'unknown',
          gpuRenderer: 'unknown',
          maxTextureSize: 0,
          extensions: []
        };
        
        // 檢測 WebGL 支援
        try {
          const canvas = document.createElement('canvas');
          const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
          
          if (gl) {
            window.gpuMetrics.webglSupport = true;
            
            const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
            if (debugInfo) {
              window.gpuMetrics.gpuVendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
              window.gpuMetrics.gpuRenderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
            }
            
            window.gpuMetrics.maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
            window.gpuMetrics.extensions = gl.getSupportedExtensions() || [];
          }
          
          // 檢測 WebGL2
          const gl2 = canvas.getContext('webgl2');
          if (gl2) {
            window.gpuMetrics.webgl2Support = true;
          }
          
        } catch (error) {
          console.error('GPU detection failed:', error);
        }
      });
      
      await page.goto(url, { waitUntil: 'networkidle2' });
      
      // 執行 GPU 壓力測試
      const gpuStressTest = await page.evaluate(() => {
        return new Promise((resolve) => {
          const canvas = document.createElement('canvas');
          canvas.width = 1920;
          canvas.height = 1080;
          document.body.appendChild(canvas);
          
          const gl = canvas.getContext('webgl');
          if (!gl) {
            resolve({ error: 'WebGL not supported' });
            return;
          }
          
          const startTime = performance.now();
          let frameCount = 0;
          
          // 建立複雜的 GPU 任務
          function renderFrame() {
            gl.clearColor(Math.random(), Math.random(), Math.random(), 1.0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            
            frameCount++;
            
            if (performance.now() - startTime < 3000) {
              requestAnimationFrame(renderFrame);
            } else {
              const totalTime = performance.now() - startTime;
              const fps = frameCount / (totalTime / 1000);
              
              document.body.removeChild(canvas);
              resolve({
                gpuFPS: fps,
                frameCount,
                totalTime,
                gpuMetrics: window.gpuMetrics
              });
            }
          }
          
          renderFrame();
        });
      });
      
      return gpuStressTest;
      
    } finally {
      await browser.close();
    }
  }

  /**
   * 記憶體洩漏檢測
   */
  async detectMemoryLeaks(url) {
    const browser = await puppeteer.launch({ 
      headless: true,
      args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-precise-memory-info']
    });
    
    try {
      const page = await browser.newPage();
      
      await page.goto(url, { waitUntil: 'networkidle2' });
      
      // 記錄初始記憶體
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
      
      // 執行動畫循環
      for (let i = 0; i < 10; i++) {
        await this.triggerTeslaAnimations(page);
        await page.waitForTimeout(1000);
        
        // 強制垃圾回收
        await page.evaluate(() => {
          if (window.gc) {
            window.gc();
          }
        });
      }
      
      // 記錄最終記憶體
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
      
      let memoryAnalysis = { supported: false };
      
      if (initialMemory && finalMemory) {
        const growth = finalMemory.used - initialMemory.used;
        const growthPercentage = (growth / initialMemory.used) * 100;
        
        memoryAnalysis = {
          supported: true,
          initial: initialMemory,
          final: finalMemory,
          growth,
          growthPercentage,
          potentialLeak: growthPercentage > 20, // 超過 20% 增長視為潛在洩漏
          utilization: (finalMemory.used / finalMemory.limit) * 100
        };
      }
      
      return memoryAnalysis;
      
    } finally {
      await browser.close();
    }
  }

  /**
   * 模擬低性能設備
   */
  async simulateLowEndDevice(url) {
    const browser = await puppeteer.launch({ 
      headless: true,
      args: ['--no-sandbox', '--disable-dev-shm-usage']
    });
    
    try {
      const page = await browser.newPage();
      
      // 模擬低性能設備
      await page.emulate({
        viewport: { width: 360, height: 640 },
        userAgent: 'Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36'
      });
      
      // 限制 CPU 性能
      await page.setCPUThrottlingRate(6); // 6x slower
      
      // 模擬慢速網路
      await page.emulateNetworkConditions({
        offline: false,
        downloadThroughput: 1.5 * 1024 * 1024 / 8, // 1.5 Mbps
        uploadThroughput: 750 * 1024 / 8, // 750 Kbps
        latency: 40
      });
      
      await page.goto(url, { waitUntil: 'networkidle2' });
      
      // 測量載入效能
      const loadPerformance = await page.evaluate(() => {
        return {
          domContentLoaded: performance.timing.domContentLoadedEventEnd - performance.timing.navigationStart,
          loadComplete: performance.timing.loadEventEnd - performance.timing.navigationStart,
          firstPaint: performance.getEntriesByType('paint').find(p => p.name === 'first-paint')?.startTime || 0,
          firstContentfulPaint: performance.getEntriesByType('paint').find(p => p.name === 'first-contentful-paint')?.startTime || 0
        };
      });
      
      // 觸發動畫並測量效能
      await this.triggerTeslaAnimations(page);
      await page.waitForTimeout(5000);
      
      const animationPerformance = await page.evaluate(() => {
        const teslaElements = document.querySelectorAll('[class*="tesla-"]');
        const visibleAnimations = Array.from(teslaElements).filter(el => 
          el.offsetWidth > 0 && el.offsetHeight > 0
        );
        
        return {
          totalAnimations: teslaElements.length,
          visibleAnimations: visibleAnimations.length,
          animationLoadPercentage: (visibleAnimations.length / teslaElements.length) * 100
        };
      });
      
      return {
        device: 'low-end-simulation',
        load: loadPerformance,
        animation: animationPerformance,
        recommendations: this.generateLowEndRecommendations(loadPerformance, animationPerformance)
      };
      
    } finally {
      await browser.close();
    }
  }

  /**
   * 動畫協助功能測試
   */
  async testAnimationAccessibility(url) {
    const browser = await puppeteer.launch({ 
      headless: true,
      args: ['--no-sandbox', '--disable-dev-shm-usage']
    });
    
    try {
      const page = await browser.newPage();
      
      // 模擬偏好減少動畫
      await page.emulateMediaFeatures([
        { name: 'prefers-reduced-motion', value: 'reduce' }
      ]);
      
      await page.goto(url, { waitUntil: 'networkidle2' });
      
      const accessibilityCheck = await page.evaluate(() => {
        const teslaElements = document.querySelectorAll('[class*="tesla-"]');
        const results = {
          totalElements: teslaElements.length,
          respectsReducedMotion: 0,
          hasAriaLabels: 0,
          hasFocusIndicators: 0,
          missingAltText: 0
        };
        
        teslaElements.forEach(element => {
          // 檢查是否尊重 reduced motion
          const computedStyle = window.getComputedStyle(element);
          const hasReducedAnimation = 
            computedStyle.animationDuration === '0s' ||
            computedStyle.transitionDuration === '0s' ||
            element.classList.contains('tesla-static') ||
            element.classList.contains('reduced-motion');
            
          if (hasReducedAnimation) {
            results.respectsReducedMotion++;
          }
          
          // 檢查 ARIA 標籤
          if (element.getAttribute('aria-label') || element.getAttribute('aria-labelledby')) {
            results.hasAriaLabels++;
          }
          
          // 檢查焦點指示器
          element.focus();
          const focusStyle = window.getComputedStyle(element, ':focus');
          if (focusStyle.outline !== 'none' && focusStyle.outline !== '') {
            results.hasFocusIndicators++;
          }
          
          // 檢查圖片替代文字
          const images = element.querySelectorAll('img');
          images.forEach(img => {
            if (!img.alt) {
              results.missingAltText++;
            }
          });
        });
        
        return results;
      });
      
      return {
        ...accessibilityCheck,
        compliance: {
          reducedMotion: (accessibilityCheck.respectsReducedMotion / accessibilityCheck.totalElements) * 100,
          ariaLabels: (accessibilityCheck.hasAriaLabels / accessibilityCheck.totalElements) * 100,
          focusIndicators: (accessibilityCheck.hasFocusIndicators / accessibilityCheck.totalElements) * 100
        }
      };
      
    } finally {
      await browser.close();
    }
  }

  /**
   * 生成低性能設備建議
   */
  generateLowEndRecommendations(loadPerf, animPerf) {
    const recommendations = [];
    
    if (loadPerf.loadComplete > 5000) {
      recommendations.push('考慮延遲載入非關鍵動畫');
    }
    
    if (animPerf.animationLoadPercentage < 80) {
      recommendations.push('優化動畫載入優先級');
    }
    
    if (loadPerf.firstContentfulPaint > 3000) {
      recommendations.push('實施動畫降級策略');
    }
    
    return recommendations;
  }

  /**
   * 生成綜合報告
   */
  async generateComprehensiveReport(data) {
    const report = {
      ...data,
      analysis: {
        overallScore: this.calculateOverallAnimationScore(data),
        performance: this.analyzePerformance(data),
        recommendations: this.generateRecommendations(data),
        benchmarkComparison: this.compareToBenchmarks(data)
      },
      summary: {
        passed: 0,
        warnings: 0,
        failed: 0,
        critical: 0
      }
    };
    
    // 計算摘要統計
    this.calculateSummaryStats(report);
    
    // 儲存報告
    const reportPath = path.join(this.config.outputDir, `${data.id}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    return report;
  }

  /**
   * 計算總體動畫分數
   */
  calculateOverallAnimationScore(data) {
    let score = 0;
    let factors = 0;
    
    // FPS 分數 (30%)
    if (data.animation?.performance?.averageFPS) {
      const fpsScore = Math.min((data.animation.performance.averageFPS / this.config.benchmarks.targetFPS) * 100, 100);
      score += fpsScore * 0.3;
      factors += 0.3;
    }
    
    // GPU 效能 (25%)
    if (data.gpu?.gpuFPS) {
      const gpuScore = Math.min((data.gpu.gpuFPS / 60) * 100, 100);
      score += gpuScore * 0.25;
      factors += 0.25;
    }
    
    // 記憶體效能 (20%)
    if (data.memory?.supported && !data.memory.potentialLeak) {
      score += 100 * 0.2;
      factors += 0.2;
    } else if (data.memory?.supported) {
      const memoryScore = Math.max(100 - data.memory.growthPercentage, 0);
      score += memoryScore * 0.2;
      factors += 0.2;
    }
    
    // 協助功能 (15%)
    if (data.accessibility?.compliance) {
      const a11yScore = (data.accessibility.compliance.reducedMotion + 
                        data.accessibility.compliance.ariaLabels) / 2;
      score += a11yScore * 0.15;
      factors += 0.15;
    }
    
    // Lighthouse 分數 (10%)
    if (data.lighthouse?.score) {
      score += data.lighthouse.score * 0.1;
      factors += 0.1;
    }
    
    return factors > 0 ? score / factors : 0;
  }

  /**
   * 分析效能數據
   */
  analyzePerformance(data) {
    const analysis = {
      fps: { status: 'unknown', value: 0, benchmark: this.config.benchmarks.targetFPS },
      gpu: { status: 'unknown', supported: false },
      memory: { status: 'unknown', growth: 0, leak: false },
      accessibility: { status: 'unknown', compliance: 0 }
    };
    
    // FPS 分析
    if (data.animation?.performance?.averageFPS) {
      analysis.fps.value = data.animation.performance.averageFPS;
      analysis.fps.status = 
        analysis.fps.value >= this.config.benchmarks.targetFPS ? 'excellent' :
        analysis.fps.value >= this.config.benchmarks.minFPS ? 'good' : 'poor';
    }
    
    // GPU 分析
    if (data.gpu) {
      analysis.gpu.supported = data.gpu.gpuMetrics?.webglSupport || false;
      analysis.gpu.status = 
        data.gpu.gpuFPS >= 60 ? 'excellent' :
        data.gpu.gpuFPS >= 30 ? 'good' : 'poor';
    }
    
    // 記憶體分析
    if (data.memory?.supported) {
      analysis.memory.growth = data.memory.growthPercentage;
      analysis.memory.leak = data.memory.potentialLeak;
      analysis.memory.status = 
        !data.memory.potentialLeak && data.memory.growthPercentage < 10 ? 'excellent' :
        !data.memory.potentialLeak && data.memory.growthPercentage < 20 ? 'good' : 'poor';
    }
    
    // 協助功能分析
    if (data.accessibility?.compliance) {
      analysis.accessibility.compliance = data.accessibility.compliance.reducedMotion;
      analysis.accessibility.status = 
        analysis.accessibility.compliance >= 90 ? 'excellent' :
        analysis.accessibility.compliance >= 70 ? 'good' : 'poor';
    }
    
    return analysis;
  }

  /**
   * 生成優化建議
   */
  generateRecommendations(data) {
    const recommendations = [];
    
    // FPS 建議
    if (data.animation?.performance?.averageFPS < this.config.benchmarks.minFPS) {
      recommendations.push({
        priority: 'critical',
        category: 'performance',
        title: 'FPS 過低需要優化',
        actions: [
          '減少同時執行的動畫數量',
          '使用 CSS transforms 替代 top/left 屬性',
          '啟用 GPU 加速 (will-change: transform)',
          '簡化動畫效果複雜度'
        ]
      });
    }
    
    // GPU 建議
    if (data.gpu && (!data.gpu.gpuMetrics?.webglSupport || data.gpu.gpuFPS < 30)) {
      recommendations.push({
        priority: 'high',
        category: 'gpu',
        title: 'GPU 效能優化',
        actions: [
          '檢查 WebGL 支援狀態',
          '使用 transform3d 強制 GPU 加速',
          '避免複雜的 CSS 濾鏡',
          '優化紋理和材質使用'
        ]
      });
    }
    
    // 記憶體建議
    if (data.memory?.potentialLeak) {
      recommendations.push({
        priority: 'high',
        category: 'memory',
        title: '記憶體洩漏風險',
        actions: [
          '檢查動畫元素是否正確清理',
          '移除未使用的事件監聽器',
          '避免在動畫中建立過多物件',
          '實施記憶體監控和清理機制'
        ]
      });
    }
    
    // 協助功能建議
    if (data.accessibility?.compliance?.reducedMotion < 70) {
      recommendations.push({
        priority: 'medium',
        category: 'accessibility',
        title: '協助功能改善',
        actions: [
          '尊重 prefers-reduced-motion 設定',
          '提供動畫開關選項',
          '增加適當的 ARIA 標籤',
          '確保鍵盤導航焦點可見'
        ]
      });
    }
    
    return recommendations;
  }

  /**
   * 與基準比較
   */
  compareToBenchmarks(data) {
    const comparison = {};
    
    Object.keys(this.config.benchmarks).forEach(benchmark => {
      comparison[benchmark] = {
        target: this.config.benchmarks[benchmark],
        actual: null,
        status: 'unknown'
      };
    });
    
    // FPS 比較
    if (data.animation?.performance?.averageFPS) {
      comparison.targetFPS.actual = data.animation.performance.averageFPS;
      comparison.targetFPS.status = 
        comparison.targetFPS.actual >= comparison.targetFPS.target ? 'pass' : 'fail';
    }
    
    // 記憶體比較
    if (data.memory?.final?.used) {
      const memoryMB = data.memory.final.used / 1024 / 1024;
      comparison.maxGPUMemory.actual = memoryMB;
      comparison.maxGPUMemory.status = 
        memoryMB <= comparison.maxGPUMemory.target ? 'pass' : 'fail';
    }
    
    return comparison;
  }

  /**
   * 計算摘要統計
   */
  calculateSummaryStats(report) {
    const benchmarks = report.analysis.benchmarkComparison;
    
    Object.values(benchmarks).forEach(benchmark => {
      switch (benchmark.status) {
        case 'pass':
          report.summary.passed++;
          break;
        case 'fail':
          report.summary.failed++;
          break;
        default:
          report.summary.warnings++;
      }
    });
    
    // 檢查關鍵問題
    if (report.analysis.performance.fps.status === 'poor') {
      report.summary.critical++;
    }
    if (report.analysis.performance.memory.leak) {
      report.summary.critical++;
    }
  }

  /**
   * 輸出結果
   */
  async outputResults(report) {
    console.log('\n🎭 Tesla 動畫效能監控結果:');
    console.log(`總體動畫分數: ${report.analysis.overallScore.toFixed(1)}/100`);
    
    // 摘要統計
    console.log('\n📊 測試摘要:');
    console.log(`✅ 通過: ${report.summary.passed}`);
    console.log(`⚠️  警告: ${report.summary.warnings}`);
    console.log(`❌ 失敗: ${report.summary.failed}`);
    console.log(`🚨 關鍵: ${report.summary.critical}`);
    
    // 效能指標
    console.log('\n🎯 關鍵效能指標:');
    if (report.analysis.performance.fps.value) {
      const fpsIcon = report.analysis.performance.fps.status === 'excellent' ? '🟢' : 
                     report.analysis.performance.fps.status === 'good' ? '🟡' : '🔴';
      console.log(`${fpsIcon} FPS: ${report.analysis.performance.fps.value.toFixed(1)} (目標: ${report.analysis.performance.fps.benchmark})`);
    }
    
    if (report.gpu?.gpuFPS) {
      const gpuIcon = report.gpu.gpuFPS >= 60 ? '🟢' : report.gpu.gpuFPS >= 30 ? '🟡' : '🔴';
      console.log(`${gpuIcon} GPU FPS: ${report.gpu.gpuFPS.toFixed(1)}`);
    }
    
    if (report.memory?.supported) {
      const memIcon = !report.memory.potentialLeak ? '🟢' : '🔴';
      console.log(`${memIcon} 記憶體增長: ${report.memory.growthPercentage.toFixed(1)}%`);
    }
    
    // 建議
    if (report.analysis.recommendations.length > 0) {
      console.log('\n💡 優化建議:');
      report.analysis.recommendations.forEach(rec => {
        const priorityIcon = rec.priority === 'critical' ? '🚨' : 
                           rec.priority === 'high' ? '🔴' : 
                           rec.priority === 'medium' ? '🟡' : '🟢';
        console.log(`${priorityIcon} ${rec.title}`);
        if (this.config.verbose) {
          rec.actions.forEach(action => console.log(`   • ${action}`));
        }
      });
    }
    
    console.log(`\n📄 詳細報告: ${path.join(this.config.outputDir, report.id + '.json')}`);
  }
}

// CLI 介面
if (require.main === module) {
  const monitor = new TeslaAnimationPerformanceMonitor();
  
  const command = process.argv[2] || 'full';
  const url = process.argv[3] || 'http://localhost:3000';
  
  async function runCommand() {
    try {
      switch (command) {
        case 'full':
          await monitor.runFullMonitoring(url);
          break;
        case 'animation':
          await monitor.runDeepAnimationAnalysis(url);
          break;
        case 'gpu':
          await monitor.testGPUPerformance(url);
          break;
        case 'memory':
          await monitor.detectMemoryLeaks(url);
          break;
        case 'accessibility':
          await monitor.testAnimationAccessibility(url);
          break;
        default:
          console.log('使用方式: node animation-performance-monitor.js [full|animation|gpu|memory|accessibility] [url]');
          process.exit(1);
      }
    } catch (error) {
      console.error('執行失敗:', error);
      process.exit(1);
    }
  }
  
  runCommand();
}

module.exports = TeslaAnimationPerformanceMonitor;