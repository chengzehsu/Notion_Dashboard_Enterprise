/**
 * Tesla Dashboard - 整合測試套件
 * QA Test Engineer Implementation
 */

import { test, expect } from '@playwright/test';

test.describe('Tesla Dashboard 整合測試', () => {
  
  test.beforeEach(async ({ page }) => {
    // 設置環境變數檢查
    await page.goto('/');
    
    // 等待頁面載入完成
    await page.waitForLoadState('networkidle');
  });

  test('主儀表板載入和渲染', async ({ page }) => {
    // 檢查頁面標題
    await expect(page).toHaveTitle(/Tesla.*Dashboard/);
    
    // 檢查主要導航元素
    await expect(page.locator('nav')).toBeVisible();
    
    // 檢查 Tesla 標誌
    await expect(page.locator('[data-testid="tesla-logo"]')).toBeVisible();
    
    // 檢查主要內容區域
    await expect(page.locator('main')).toBeVisible();
  });

  test('Notion API 連接狀態檢查', async ({ page }) => {
    // 檢查連接狀態指示器
    const connectionStatus = page.locator('[data-testid="connection-status"]');
    await expect(connectionStatus).toBeVisible();
    
    // 等待 API 回應
    await page.waitForResponse(response => 
      response.url().includes('/api/notion-proxy') && response.status() === 200
    );
    
    // 檢查是否顯示成功狀態
    await expect(connectionStatus).toHaveClass(/connected|success/);
  });

  test('KPI 指標卡片載入', async ({ page }) => {
    // 等待指標卡片載入
    const metricCards = page.locator('[data-testid="metric-card"]');
    await expect(metricCards).toHaveCount(4, { timeout: 10000 });
    
    // 檢查每個指標卡片是否有標題和數值
    for (let i = 0; i < 4; i++) {
      const card = metricCards.nth(i);
      await expect(card.locator('.metric-title')).toBeVisible();
      await expect(card.locator('.metric-value')).toBeVisible();
    }
  });

  test('圖表組件渲染驗證', async ({ page }) => {
    // 檢查銷售漏斗圖表
    const salesFunnel = page.locator('[data-testid="sales-funnel-chart"]');
    await expect(salesFunnel).toBeVisible({ timeout: 15000 });
    
    // 檢查收入趨勢圖表
    const revenueTrend = page.locator('[data-testid="revenue-trend-chart"]');
    await expect(revenueTrend).toBeVisible({ timeout: 15000 });
    
    // 檢查團隊績效圖表
    const teamPerformance = page.locator('[data-testid="team-performance-chart"]');
    await expect(teamPerformance).toBeVisible({ timeout: 15000 });
    
    // 檢查客戶價值矩陣
    const customerValue = page.locator('[data-testid="customer-value-matrix"]');
    await expect(customerValue).toBeVisible({ timeout: 15000 });
    
    // 驗證 Recharts SVG 元素存在
    await expect(page.locator('.recharts-wrapper')).toHaveCount(4, { timeout: 20000 });
  });

  test('Tesla 動畫系統測試', async ({ page }) => {
    // 檢查載入動畫
    const loadingSystem = page.locator('[data-testid="tesla-loading-system"]');
    
    // 在初始載入時應該可見
    if (await loadingSystem.isVisible()) {
      // 等待載入動畫完成
      await expect(loadingSystem).toBeHidden({ timeout: 10000 });
    }
    
    // 檢查指標卡片的動畫效果
    const metricCard = page.locator('[data-testid="metric-card"]').first();
    await expect(metricCard).toHaveClass(/tesla-metric-card/);
    
    // 檢查 hover 效果
    await metricCard.hover();
    await expect(metricCard).toHaveClass(/animate/);
  });

  test('響應式設計測試', async ({ page }) => {
    // 測試桌面視窗
    await page.setViewportSize({ width: 1920, height: 1080 });
    await expect(page.locator('.dashboard-grid')).toBeVisible();
    
    // 測試平板視窗
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.locator('.dashboard-grid')).toBeVisible();
    
    // 測試手機視窗
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator('.dashboard-grid')).toBeVisible();
    
    // 檢查導航是否適應小螢幕
    const nav = page.locator('nav');
    await expect(nav).toBeVisible();
  });

  test('錯誤處理和載入狀態', async ({ page }) => {
    // 模擬網路錯誤
    await page.route('/api/notion-proxy**', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' })
      });
    });
    
    await page.reload();
    
    // 檢查錯誤狀態顯示
    const errorState = page.locator('[data-testid="error-state"]');
    await expect(errorState).toBeVisible({ timeout: 10000 });
    
    // 檢查錯誤訊息
    await expect(errorState).toContainText(/錯誤|error/i);
    
    // 檢查重試按鈕
    const retryButton = page.locator('[data-testid="retry-button"]');
    await expect(retryButton).toBeVisible();
  });

  test('效能基準測試', async ({ page }) => {
    const startTime = Date.now();
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const loadTime = Date.now() - startTime;
    
    // 檢查載入時間 < 5 秒
    expect(loadTime).toBeLessThan(5000);
    
    // 檢查 Core Web Vitals
    const metrics = await page.evaluate(() => {
      return new Promise((resolve) => {
        if ('web-vitals' in window) {
          // 如果有 web-vitals library
          resolve({
            fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0,
            lcp: performance.getEntriesByType('largest-contentful-paint')[0]?.startTime || 0
          });
        } else {
          resolve({ fcp: 0, lcp: 0 });
        }
      });
    });
    
    console.log('Performance metrics:', metrics);
  });

  test('無障礙性 (Accessibility) 測試', async ({ page }) => {
    // 檢查頁面是否有適當的語義標籤
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('nav')).toBeVisible();
    
    // 檢查所有按鈕都有適當的標籤
    const buttons = page.locator('button');
    const buttonCount = await buttons.count();
    
    for (let i = 0; i < buttonCount; i++) {
      const button = buttons.nth(i);
      const hasAriaLabel = await button.getAttribute('aria-label');
      const hasText = await button.textContent();
      
      expect(hasAriaLabel || hasText).toBeTruthy();
    }
    
    // 檢查顏色對比度（透過樣式檢查）
    const primaryText = page.locator('body');
    const computedStyle = await primaryText.evaluate(el => {
      const style = window.getComputedStyle(el);
      return {
        color: style.color,
        backgroundColor: style.backgroundColor
      };
    });
    
    expect(computedStyle.color).toBeTruthy();
    expect(computedStyle.backgroundColor).toBeTruthy();
  });

  test('資料完整性驗證', async ({ page }) => {
    // 等待資料載入
    await page.waitForResponse(response => 
      response.url().includes('/api/notion-proxy') && response.status() === 200
    );
    
    // 檢查指標數值是否為數字
    const metricValues = page.locator('[data-testid="metric-value"]');
    const valueCount = await metricValues.count();
    
    for (let i = 0; i < valueCount; i++) {
      const value = await metricValues.nth(i).textContent();
      const numericValue = parseFloat(value?.replace(/[^\d.-]/g, '') || '0');
      expect(numericValue).toBeGreaterThanOrEqual(0);
    }
    
    // 檢查圖表是否有資料點
    const chartData = await page.locator('.recharts-wrapper').first().evaluate(el => {
      const dataElements = el.querySelectorAll('[data-payload]');
      return dataElements.length;
    });
    
    expect(chartData).toBeGreaterThan(0);
  });

  test('瀏覽器兼容性測試', async ({ page, browserName }) => {
    // 記錄瀏覽器資訊
    console.log(`Testing on: ${browserName}`);
    
    // 檢查基本功能在所有瀏覽器都能正常工作
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('[data-testid="metric-card"]')).toHaveCount(4, { timeout: 10000 });
    
    // 檢查 CSS 功能支援
    const supportsCSSGrid = await page.evaluate(() => {
      return CSS.supports('display', 'grid');
    });
    
    if (supportsCSSGrid) {
      await expect(page.locator('.dashboard-grid')).toHaveCSS('display', 'grid');
    }
  });
});