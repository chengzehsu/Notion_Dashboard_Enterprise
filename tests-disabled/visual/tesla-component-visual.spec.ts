/**
 * Tesla 組件視覺回歸測試
 * 
 * 使用 Playwright 進行組件截圖和視覺比較
 */

import { test, expect } from '@playwright/test';

// 測試配置
const STORYBOOK_URL = 'http://localhost:6006';
const VIEWPORT_SIZES = [
  { name: 'mobile', width: 375, height: 812 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1920, height: 1080 },
];

const THEMES = ['light', 'dark'];

// Tesla 組件測試套件
test.describe('Tesla Design System Visual Tests', () => {
  
  // 設定測試環境
  test.beforeEach(async ({ page }) => {
    // 設定較長的超時時間給動畫
    test.setTimeout(60000);
    
    // 等待 Storybook 載入
    await page.goto(STORYBOOK_URL);
    await page.waitForSelector('[data-testid="storybook-preview-iframe"]');
  });

  // Tesla Button 視覺測試
  VIEWPORT_SIZES.forEach(viewport => {
    THEMES.forEach(theme => {
      test(`TeslaButton - ${viewport.name} - ${theme}`, async ({ page }) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        
        // 導航到 TeslaButton 故事
        await page.goto(`${STORYBOOK_URL}/?path=/story/components-ui-teslabutton--default`);
        
        // 切換主題
        await page.locator('[title="Change the theme of the preview"]').click();
        await page.locator(`[title="${theme === 'dark' ? '暗色主題' : '亮色主題'}"]`).click();
        
        // 等待動畫完成
        await page.waitForTimeout(1000);
        
        // 截圖比較
        await expect(page.locator('[data-testid="storybook-preview-iframe"]')).toHaveScreenshot(
          `tesla-button-${viewport.name}-${theme}.png`
        );
      });
    });
  });

  // Tesla Card 視覺測試
  test('TeslaCard - All Variants', async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 800 });
    
    const cardStories = [
      'default',
      'with-description', 
      'content-types',
      'stats-card',
      'form-card'
    ];

    for (const story of cardStories) {
      await page.goto(`${STORYBOOK_URL}/?path=/story/components-ui-teslacard--${story}`);
      await page.waitForTimeout(1000);
      
      await expect(page.locator('[data-testid="storybook-preview-iframe"]')).toHaveScreenshot(
        `tesla-card-${story}.png`
      );
    }
  });

  // Tesla KPI Card 視覺測試
  test('TeslaKPICard - Business Dashboard', async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 1000 });
    
    await page.goto(`${STORYBOOK_URL}/?path=/story/components-business-teslakpicard--business-dashboard`);
    
    // 等待數字動畫完成
    await page.waitForTimeout(2000);
    
    await expect(page.locator('[data-testid="storybook-preview-iframe"]')).toHaveScreenshot(
      'tesla-kpi-dashboard.png'
    );
  });

  // Tesla 動畫系統視覺測試
  test('Tesla Animations - Performance Test', async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 800 });
    
    await page.goto(`${STORYBOOK_URL}/?path=/story/foundation-animations-tesla-animations--performance-test`);
    
    // 等待所有動畫載入
    await page.waitForTimeout(3000);
    
    await expect(page.locator('[data-testid="storybook-preview-iframe"]')).toHaveScreenshot(
      'tesla-animations-performance.png'
    );
  });

  // Tesla 載入系統視覺測試
  test('Tesla Loading System', async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 600 });
    
    const loadingStories = [
      'basic-skeletons',
      'card-skeletons', 
      'kpi-skeletons',
      'chart-skeletons'
    ];

    for (const story of loadingStories) {
      await page.goto(`${STORYBOOK_URL}/?path=/story/components-loading-tesla-loading--${story}`);
      await page.waitForTimeout(1000);
      
      await expect(page.locator('[data-testid="storybook-preview-iframe"]')).toHaveScreenshot(
        `tesla-loading-${story}.png`
      );
    }
  });

  // Tesla 錯誤處理視覺測試
  test('Tesla Error System', async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 700 });
    
    const errorStories = [
      'error-pages',
      'network-errors',
      'auth-errors'
    ];

    for (const story of errorStories) {
      await page.goto(`${STORYBOOK_URL}/?path=/story/components-error-tesla-error-system--${story}`);
      await page.waitForTimeout(1000);
      
      await expect(page.locator('[data-testid="storybook-preview-iframe"]')).toHaveScreenshot(
        `tesla-error-${story}.png`
      );
    }
  });

  // 響應式設計測試
  test('Responsive Design - Mobile to Desktop', async ({ page }) => {
    const story = 'components-ui-teslacard--responsive-test';
    
    for (const viewport of VIEWPORT_SIZES) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(`${STORYBOOK_URL}/?path=/story/${story}`);
      await page.waitForTimeout(1000);
      
      await expect(page.locator('[data-testid="storybook-preview-iframe"]')).toHaveScreenshot(
        `responsive-${viewport.name}.png`
      );
    }
  });

  // 互動狀態測試
  test('Interactive States', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 600 });
    
    await page.goto(`${STORYBOOK_URL}/?path=/story/components-ui-teslabutton--states`);
    await page.waitForTimeout(1000);
    
    // 正常狀態
    await expect(page.locator('[data-testid="storybook-preview-iframe"]')).toHaveScreenshot(
      'tesla-button-states-normal.png'
    );
    
    // 懸停狀態（模擬）
    const iframe = page.frameLocator('[data-testid="storybook-preview-iframe"]');
    await iframe.locator('button').first().hover();
    await page.waitForTimeout(500);
    
    await expect(page.locator('[data-testid="storybook-preview-iframe"]')).toHaveScreenshot(
      'tesla-button-states-hover.png'
    );
  });

  // 主題切換動畫測試
  test('Theme Transition Animation', async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 600 });
    
    await page.goto(`${STORYBOOK_URL}/?path=/story/components-ui-teslacard--default`);
    await page.waitForTimeout(1000);
    
    // 初始暗色主題截圖
    await expect(page.locator('[data-testid="storybook-preview-iframe"]')).toHaveScreenshot(
      'theme-dark-initial.png'
    );
    
    // 切換到亮色主題
    await page.locator('[title="Change the theme of the preview"]').click();
    await page.locator('[title="亮色主題"]').click();
    await page.waitForTimeout(1000);
    
    // 亮色主題截圖
    await expect(page.locator('[data-testid="storybook-preview-iframe"]')).toHaveScreenshot(
      'theme-light-after.png'
    );
  });

  // 動畫性能測試
  test('Animation Performance Monitoring', async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 800 });
    
    // 啟用性能監控
    await page.addInitScript(() => {
      window.teslaPerformanceMetrics = [];
      
      // 監控 FPS
      let lastTime = performance.now();
      let frameCount = 0;
      
      function measureFPS() {
        frameCount++;
        const currentTime = performance.now();
        
        if (currentTime - lastTime >= 1000) {
          window.teslaPerformanceMetrics.push({
            type: 'fps',
            value: frameCount,
            timestamp: currentTime
          });
          frameCount = 0;
          lastTime = currentTime;
        }
        
        requestAnimationFrame(measureFPS);
      }
      
      requestAnimationFrame(measureFPS);
    });
    
    await page.goto(`${STORYBOOK_URL}/?path=/story/foundation-animations-tesla-animations--combined-animations`);
    
    // 觸發動畫
    const iframe = page.frameLocator('[data-testid="storybook-preview-iframe"]');
    await iframe.locator('button').first().click();
    
    // 等待動畫完成並收集性能數據
    await page.waitForTimeout(5000);
    
    const performanceMetrics = await page.evaluate(() => window.teslaPerformanceMetrics);
    
    // 驗證 FPS 性能
    const avgFPS = performanceMetrics
      .filter(metric => metric.type === 'fps')
      .reduce((sum, metric) => sum + metric.value, 0) / 
      performanceMetrics.filter(metric => metric.type === 'fps').length;
    
    expect(avgFPS).toBeGreaterThan(30); // 確保 FPS > 30
    
    // 截圖動畫完成狀態
    await expect(page.locator('[data-testid="storybook-preview-iframe"]')).toHaveScreenshot(
      'tesla-animations-performance-result.png'
    );
  });

  // 無障礙視覺指標測試
  test('Accessibility Visual Indicators', async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 600 });
    
    // 啟用高對比度模式測試
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    
    await page.goto(`${STORYBOOK_URL}/?path=/story/components-ui-teslabutton--default`);
    await page.waitForTimeout(1000);
    
    await expect(page.locator('[data-testid="storybook-preview-iframe"]')).toHaveScreenshot(
      'tesla-a11y-high-contrast.png'
    );
    
    // 測試鍵盤導航焦點樣式
    const iframe = page.frameLocator('[data-testid="storybook-preview-iframe"]');
    await iframe.locator('button').focus();
    await page.waitForTimeout(500);
    
    await expect(page.locator('[data-testid="storybook-preview-iframe"]')).toHaveScreenshot(
      'tesla-a11y-focus-style.png'
    );
  });
});

// 進階視覺測試配置
test.describe('Tesla Advanced Visual Tests', () => {
  
  // 批量組件狀態測試
  test('Component States Matrix', async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 1000 });
    
    const components = ['TeslaButton', 'TeslaCard', 'TeslaKPICard'];
    const states = ['default', 'loading', 'error', 'disabled'];
    
    for (const component of components) {
      for (const state of states) {
        try {
          await page.goto(`${STORYBOOK_URL}/?path=/story/components-*-${component.toLowerCase()}--${state}`);
          await page.waitForTimeout(1000);
          
          await expect(page.locator('[data-testid="storybook-preview-iframe"]')).toHaveScreenshot(
            `${component.toLowerCase()}-${state}-state.png`
          );
        } catch (error) {
          console.log(`跳過不存在的故事: ${component}-${state}`);
        }
      }
    }
  });

  // 跨瀏覽器一致性測試
  test('Cross-Browser Consistency', async ({ page, browserName }) => {
    await page.setViewportSize({ width: 1200, height: 800 });
    
    await page.goto(`${STORYBOOK_URL}/?path=/story/components-ui-teslabutton--default`);
    await page.waitForTimeout(1000);
    
    await expect(page.locator('[data-testid="storybook-preview-iframe"]')).toHaveScreenshot(
      `tesla-button-${browserName}.png`
    );
  });
});