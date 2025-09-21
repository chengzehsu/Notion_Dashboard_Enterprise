/**
 * Tesla Dashboard - 視覺回歸測試
 * QA Test Engineer Implementation
 */

import { test, expect } from '@playwright/test';

test.describe('Tesla Dashboard 視覺回歸測試', () => {
  
  test.beforeEach(async ({ page }) => {
    // 設置一致的視窗大小
    await page.setViewportSize({ width: 1920, height: 1080 });
    
    // 前往主頁面
    await page.goto('/');
    
    // 等待所有內容載入
    await page.waitForLoadState('networkidle');
    
    // 等待動畫完成
    await page.waitForTimeout(2000);
    
    // 隱藏動態元素（如時間戳）
    await page.addStyleTag({
      content: `
        .real-time-indicator,
        .timestamp,
        [data-testid="current-time"] {
          display: none !important;
        }
      `
    });
  });

  test('Tesla Dashboard 主頁面完整截圖', async ({ page }) => {
    // 等待所有圖表載入
    await page.waitForSelector('.recharts-wrapper', { timeout: 20000 });
    
    // 確保所有圖表都已渲染
    const chartCount = await page.locator('.recharts-wrapper').count();
    expect(chartCount).toBeGreaterThan(0);
    
    // 完整頁面截圖
    await expect(page).toHaveScreenshot('tesla-dashboard-full-page.png', {
      fullPage: true,
      threshold: 0.3,
      maxDiffPixels: 5000
    });
  });

  test('Tesla 品牌標誌和導航', async ({ page }) => {
    const header = page.locator('header, nav').first();
    await expect(header).toBeVisible();
    
    await expect(header).toHaveScreenshot('tesla-header-navigation.png', {
      threshold: 0.2
    });
  });

  test('KPI 指標卡片網格', async ({ page }) => {
    const metricsGrid = page.locator('[data-testid="metrics-grid"], .metrics-grid').first();
    
    // 如果找不到特定的網格，使用指標卡片的父容器
    if (await metricsGrid.count() === 0) {
      const metricCards = page.locator('[data-testid="metric-card"]');
      await expect(metricCards.first()).toBeVisible();
      
      // 截圖所有指標卡片
      await expect(metricCards.first().locator('xpath=ancestor::*[4]')).toHaveScreenshot('tesla-kpi-metrics-grid.png', {
        threshold: 0.2
      });
    } else {
      await expect(metricsGrid).toHaveScreenshot('tesla-kpi-metrics-grid.png', {
        threshold: 0.2
      });
    }
  });

  test('Tesla 風格指標卡片樣式', async ({ page }) => {
    const metricCard = page.locator('[data-testid="metric-card"]').first();
    await expect(metricCard).toBeVisible();
    
    // 正常狀態
    await expect(metricCard).toHaveScreenshot('tesla-metric-card-normal.png', {
      threshold: 0.1
    });
    
    // Hover 狀態
    await metricCard.hover();
    await page.waitForTimeout(500); // 等待動畫
    await expect(metricCard).toHaveScreenshot('tesla-metric-card-hover.png', {
      threshold: 0.2
    });
  });

  test('銷售漏斗圖表視覺效果', async ({ page }) => {
    const salesFunnel = page.locator('[data-testid="sales-funnel-chart"]');
    await expect(salesFunnel).toBeVisible({ timeout: 15000 });
    
    await expect(salesFunnel).toHaveScreenshot('tesla-sales-funnel-chart.png', {
      threshold: 0.3
    });
  });

  test('收入趨勢圖表樣式', async ({ page }) => {
    const revenueTrend = page.locator('[data-testid="revenue-trend-chart"]');
    await expect(revenueTrend).toBeVisible({ timeout: 15000 });
    
    await expect(revenueTrend).toHaveScreenshot('tesla-revenue-trend-chart.png', {
      threshold: 0.3
    });
  });

  test('團隊績效圖表設計', async ({ page }) => {
    const teamPerformance = page.locator('[data-testid="team-performance-chart"]');
    await expect(teamPerformance).toBeVisible({ timeout: 15000 });
    
    await expect(teamPerformance).toHaveScreenshot('tesla-team-performance-chart.png', {
      threshold: 0.3
    });
  });

  test('客戶價值矩陣視覺化', async ({ page }) => {
    const customerMatrix = page.locator('[data-testid="customer-value-matrix"]');
    await expect(customerMatrix).toBeVisible({ timeout: 15000 });
    
    await expect(customerMatrix).toHaveScreenshot('tesla-customer-value-matrix.png', {
      threshold: 0.3
    });
  });

  test('Tesla 載入動畫效果', async ({ page }) => {
    // 清除快取以觸發載入狀態
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    
    // 檢查載入動畫
    const loadingElement = page.locator('[data-testid="tesla-loading-system"]');
    
    if (await loadingElement.isVisible()) {
      await expect(loadingElement).toHaveScreenshot('tesla-loading-animation.png', {
        threshold: 0.4,
        maxDiffPixels: 10000
      });
    }
  });

  test('響應式設計 - 平板視圖', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.reload();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    await expect(page).toHaveScreenshot('tesla-dashboard-tablet.png', {
      fullPage: true,
      threshold: 0.3,
      maxDiffPixels: 8000
    });
  });

  test('響應式設計 - 手機視圖', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.reload();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    await expect(page).toHaveScreenshot('tesla-dashboard-mobile.png', {
      fullPage: true,
      threshold: 0.3,
      maxDiffPixels: 5000
    });
  });

  test('錯誤狀態視覺設計', async ({ page }) => {
    // 模擬 API 錯誤
    await page.route('/api/notion-proxy**', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Server Error' })
      });
    });
    
    await page.reload();
    
    // 等待錯誤狀態顯示
    const errorState = page.locator('[data-testid="error-state"]');
    await expect(errorState).toBeVisible({ timeout: 10000 });
    
    await expect(errorState).toHaveScreenshot('tesla-error-state.png', {
      threshold: 0.2
    });
  });

  test('深色主題一致性', async ({ page }) => {
    // 檢查深色主題元素
    const body = page.locator('body');
    const isDarkTheme = await body.evaluate(el => {
      const style = window.getComputedStyle(el);
      const bgColor = style.backgroundColor;
      // 檢查背景是否為深色
      return bgColor.includes('rgb(') && bgColor.split(',')[0].split('(')[1] < 50;
    });
    
    if (isDarkTheme) {
      await expect(page).toHaveScreenshot('tesla-dark-theme-full.png', {
        fullPage: true,
        threshold: 0.3
      });
    }
  });

  test('Tesla 品牌色彩一致性', async ({ page }) => {
    // 檢查主要品牌色彩
    const brandElements = await page.locator('.tesla-brand, .tesla-primary, [class*="tesla"]').all();
    
    if (brandElements.length > 0) {
      for (let i = 0; i < Math.min(brandElements.length, 3); i++) {
        const element = brandElements[i];
        if (await element.isVisible()) {
          await expect(element).toHaveScreenshot(`tesla-brand-element-${i}.png`, {
            threshold: 0.1
          });
        }
      }
    }
  });

  test('動畫過渡效果一致性', async ({ page }) => {
    // 測試 hover 動畫
    const interactiveElements = page.locator('button, .tesla-card, [data-testid="metric-card"]');
    const firstElement = interactiveElements.first();
    
    if (await firstElement.isVisible()) {
      // 正常狀態
      await expect(firstElement).toHaveScreenshot('animation-state-normal.png');
      
      // Hover 狀態
      await firstElement.hover();
      await page.waitForTimeout(300);
      await expect(firstElement).toHaveScreenshot('animation-state-hover.png');
      
      // 恢復正常狀態
      await page.mouse.move(0, 0);
      await page.waitForTimeout(300);
      await expect(firstElement).toHaveScreenshot('animation-state-restored.png');
    }
  });

  test('圖表圖例和標籤一致性', async ({ page }) => {
    // 檢查所有圖表的圖例樣式
    const charts = page.locator('.recharts-wrapper');
    const chartCount = await charts.count();
    
    for (let i = 0; i < Math.min(chartCount, 4); i++) {
      const chart = charts.nth(i);
      const legend = chart.locator('.recharts-legend-wrapper');
      
      if (await legend.isVisible()) {
        await expect(legend).toHaveScreenshot(`chart-legend-${i}.png`, {
          threshold: 0.1
        });
      }
    }
  });
});

// 配置測試環境
test.use({
  // 使用穩定的字體
  ...(process.platform === 'darwin' && {
    fontFamily: 'system-ui, -apple-system, sans-serif'
  }),
  
  // 減少動畫以提高一致性
  reducedMotion: 'reduce'
});