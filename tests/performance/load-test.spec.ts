/**
 * Tesla Dashboard - 效能壓力測試
 * QA Test Engineer Implementation
 */

import { test, expect } from '@playwright/test';

test.describe('Tesla Dashboard 效能測試', () => {
  
  test('頁面載入效能基準測試', async ({ page }) => {
    const startTime = Date.now();
    
    // 開始效能追蹤
    await page.coverage.startJSCoverage();
    await page.coverage.startCSSCoverage();
    
    await page.goto('/');
    
    // 等待關鍵內容載入
    await page.waitForSelector('[data-testid="metric-card"]', { timeout: 10000 });
    await page.waitForSelector('.recharts-wrapper', { timeout: 15000 });
    
    const loadTime = Date.now() - startTime;
    
    // 停止效能追蹤
    const jsCoverage = await page.coverage.stopJSCoverage();
    const cssCoverage = await page.coverage.stopCSSCoverage();
    
    // 計算代碼覆蓋率
    const jsUsedBytes = jsCoverage.reduce((used, entry) => {
      return used + entry.ranges.reduce((entryUsed, range) => {
        return entryUsed + (range.end - range.start);
      }, 0);
    }, 0);
    
    const jsTotalBytes = jsCoverage.reduce((total, entry) => total + entry.text.length, 0);
    const jsUsagePercent = jsTotalBytes > 0 ? (jsUsedBytes / jsTotalBytes) * 100 : 0;
    
    console.log(`載入時間: ${loadTime}ms`);
    console.log(`JavaScript 使用率: ${jsUsagePercent.toFixed(2)}%`);
    
    // 效能斷言
    expect(loadTime).toBeLessThan(8000); // 8秒內載入完成
    expect(jsUsagePercent).toBeGreaterThan(30); // JS 使用率 > 30%
  });

  test('Core Web Vitals 測試', async ({ page }) => {
    await page.goto('/');
    
    // 收集 Core Web Vitals
    const webVitals = await page.evaluate(() => {
      return new Promise((resolve) => {
        const vitals: any = {};
        
        // First Contentful Paint
        const fcpEntry = performance.getEntriesByName('first-contentful-paint')[0];
        if (fcpEntry) {
          vitals.fcp = fcpEntry.startTime;
        }
        
        // Largest Contentful Paint
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          vitals.lcp = lastEntry.startTime;
        });
        
        observer.observe({ entryTypes: ['largest-contentful-paint'] });
        
        // First Input Delay (模擬)
        vitals.fid = 0; // 在自動化測試中難以準確測量
        
        // Cumulative Layout Shift
        let clsValue = 0;
        const clsObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!(entry as any).hadRecentInput) {
              clsValue += (entry as any).value;
            }
          }
          vitals.cls = clsValue;
        });
        
        clsObserver.observe({ entryTypes: ['layout-shift'] });
        
        // 等待一段時間收集指標
        setTimeout(() => {
          resolve(vitals);
        }, 5000);
      });
    });
    
    console.log('Core Web Vitals:', webVitals);
    
    // Core Web Vitals 斷言
    if (webVitals.fcp) {
      expect(webVitals.fcp).toBeLessThan(2000); // FCP < 2s
    }
    if (webVitals.lcp) {
      expect(webVitals.lcp).toBeLessThan(2500); // LCP < 2.5s
    }
    if (webVitals.cls !== undefined) {
      expect(webVitals.cls).toBeLessThan(0.1); // CLS < 0.1
    }
  });

  test('大量資料渲染效能', async ({ page }) => {
    // 模擬大量資料的 API 回應
    await page.route('/api/notion-proxy**', route => {
      const url = new URL(route.request().url());
      const type = url.searchParams.get('type');
      
      let mockData;
      if (type === 'projects') {
        // 生成 1000 個專案
        mockData = {
          results: Array.from({ length: 1000 }, (_, i) => ({
            id: `project-${i}`,
            properties: {
              '專案名稱': { title: [{ plain_text: `專案 ${i}` }] },
              '預期金額': { number: Math.floor(Math.random() * 1000000) },
              '實際收入(未稅)': { number: Math.floor(Math.random() * 800000) },
              '專案狀態': { select: { name: Math.random() > 0.5 ? '進行中' : '已完成' } },
              '營收規模': { select: { name: ['小型', '中型', '大型'][Math.floor(Math.random() * 3)] } }
            }
          }))
        };
      } else {
        mockData = { results: [] };
      }
      
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockData)
      });
    });
    
    const startTime = Date.now();
    await page.goto('/');
    
    // 等待圖表渲染完成
    await page.waitForSelector('.recharts-wrapper', { timeout: 30000 });
    
    const renderTime = Date.now() - startTime;
    console.log(`大量資料渲染時間: ${renderTime}ms`);
    
    // 檢查是否成功渲染
    const chartCount = await page.locator('.recharts-wrapper').count();
    expect(chartCount).toBeGreaterThan(0);
    
    // 渲染時間應該在合理範圍內
    expect(renderTime).toBeLessThan(15000); // 15秒內完成
  });

  test('記憶體洩漏測試', async ({ page }) => {
    // 測試多次導航是否會造成記憶體洩漏
    const initialMemory = await page.evaluate(() => {
      return (performance as any).memory?.usedJSHeapSize || 0;
    });
    
    // 多次重新載入頁面
    for (let i = 0; i < 5; i++) {
      await page.reload();
      await page.waitForSelector('[data-testid="metric-card"]', { timeout: 10000 });
      await page.waitForTimeout(1000);
    }
    
    const finalMemory = await page.evaluate(() => {
      return (performance as any).memory?.usedJSHeapSize || 0;
    });
    
    console.log(`初始記憶體: ${initialMemory}`);
    console.log(`最終記憶體: ${finalMemory}`);
    
    // 記憶體增長不應超過 50MB
    const memoryGrowth = finalMemory - initialMemory;
    expect(memoryGrowth).toBeLessThan(50 * 1024 * 1024);
  });

  test('並發用戶模擬', async ({ browser }) => {
    // 創建多個頁面模擬並發用戶
    const contexts = await Promise.all([
      browser.newContext(),
      browser.newContext(),
      browser.newContext(),
      browser.newContext(),
      browser.newContext()
    ]);
    
    const pages = await Promise.all(
      contexts.map(context => context.newPage())
    );
    
    const startTime = Date.now();
    
    // 所有頁面同時載入
    const loadPromises = pages.map(page => 
      page.goto('/').then(() => 
        page.waitForSelector('.recharts-wrapper', { timeout: 20000 })
      )
    );
    
    await Promise.all(loadPromises);
    
    const totalTime = Date.now() - startTime;
    console.log(`5個並發用戶載入時間: ${totalTime}ms`);
    
    // 清理
    await Promise.all(contexts.map(context => context.close()));
    
    // 並發載入時間不應超過單用戶的 3 倍
    expect(totalTime).toBeLessThan(24000); // 24秒
  });

  test('網路節流條件下的效能', async ({ page }) => {
    // 模擬慢速網路
    await page.route('**/*', route => {
      setTimeout(() => route.continue(), 100); // 增加 100ms 延遲
    });
    
    const startTime = Date.now();
    await page.goto('/');
    await page.waitForSelector('[data-testid="metric-card"]', { timeout: 15000 });
    
    const loadTimeWithThrottling = Date.now() - startTime;
    console.log(`網路節流下載入時間: ${loadTimeWithThrottling}ms`);
    
    // 即使在慢速網路下也應該在合理時間內載入
    expect(loadTimeWithThrottling).toBeLessThan(12000); // 12秒
    
    // 檢查關鍵功能是否正常
    const metricCards = page.locator('[data-testid="metric-card"]');
    await expect(metricCards).toHaveCount(4, { timeout: 5000 });
  });

  test('圖表交互效能', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.recharts-wrapper', { timeout: 15000 });
    
    // 測試圖表 hover 效能
    const chart = page.locator('.recharts-wrapper').first();
    
    const startTime = Date.now();
    
    // 在圖表上執行多次 hover
    for (let i = 0; i < 10; i++) {
      await chart.hover();
      await page.waitForTimeout(50);
      await page.mouse.move(100 + i * 10, 100 + i * 10);
    }
    
    const interactionTime = Date.now() - startTime;
    console.log(`圖表交互時間: ${interactionTime}ms`);
    
    // 交互應該流暢
    expect(interactionTime).toBeLessThan(2000); // 2秒內完成
  });

  test('API 回應時間監控', async ({ page }) => {
    const apiTimes: number[] = [];
    
    // 監控所有 API 請求
    page.on('response', response => {
      if (response.url().includes('/api/notion-proxy')) {
        const timing = response.timing();
        const totalTime = timing.responseEnd - timing.requestStart;
        apiTimes.push(totalTime);
        console.log(`API 回應時間: ${totalTime}ms - ${response.url()}`);
      }
    });
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // 計算平均 API 回應時間
    if (apiTimes.length > 0) {
      const avgTime = apiTimes.reduce((a, b) => a + b, 0) / apiTimes.length;
      const maxTime = Math.max(...apiTimes);
      
      console.log(`平均 API 回應時間: ${avgTime.toFixed(2)}ms`);
      console.log(`最長 API 回應時間: ${maxTime}ms`);
      
      // API 回應時間斷言
      expect(avgTime).toBeLessThan(3000); // 平均 < 3秒
      expect(maxTime).toBeLessThan(5000); // 最長 < 5秒
    }
  });

  test('快取效率測試', async ({ page }) => {
    // 首次載入
    const firstLoadStart = Date.now();
    await page.goto('/');
    await page.waitForSelector('.recharts-wrapper', { timeout: 15000 });
    const firstLoadTime = Date.now() - firstLoadStart;
    
    // 第二次載入（應該使用快取）
    const secondLoadStart = Date.now();
    await page.reload();
    await page.waitForSelector('.recharts-wrapper', { timeout: 15000 });
    const secondLoadTime = Date.now() - secondLoadStart;
    
    console.log(`首次載入: ${firstLoadTime}ms`);
    console.log(`快取載入: ${secondLoadTime}ms`);
    
    // 快取載入應該明顯更快
    expect(secondLoadTime).toBeLessThan(firstLoadTime * 0.8); // 快取載入應該快 20% 以上
  });
});