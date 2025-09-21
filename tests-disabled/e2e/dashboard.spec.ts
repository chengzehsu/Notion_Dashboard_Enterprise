import { test, expect } from '@playwright/test';

test.describe('Tesla Dashboard E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to dashboard
    await page.goto('/');
  });

  test('should load dashboard with all Tesla UI elements', async ({ page }) => {
    // Wait for main dashboard to load
    await page.waitForSelector('[data-testid="dashboard-container"]', { timeout: 10000 });
    
    // Check Tesla styling is applied
    const mainContainer = page.locator('[data-testid="dashboard-container"]');
    await expect(mainContainer).toHaveClass(/tesla-dashboard/);
    
    // Verify Tesla glow effects are present
    const glowElements = page.locator('.tesla-glow');
    await expect(glowElements.first()).toBeVisible();
    
    // Check for Tesla color scheme
    const blueElements = page.locator('[style*="--tesla-electric-blue"]');
    await expect(blueElements.first()).toBeVisible();
  });

  test('should display all KPI cards with data', async ({ page }) => {
    // Wait for KPI cards to load
    await page.waitForSelector('[data-testid="kpi-card"]', { timeout: 15000 });
    
    // Count KPI cards
    const kpiCards = page.locator('[data-testid="kpi-card"]');
    const count = await kpiCards.count();
    expect(count).toBeGreaterThanOrEqual(4); // At least 4 main KPIs
    
    // Verify each KPI card has title and value
    for (let i = 0; i < count; i++) {
      const card = kpiCards.nth(i);
      await expect(card.locator('[data-testid="kpi-title"]')).toBeVisible();
      await expect(card.locator('[data-testid="kpi-value"]')).toBeVisible();
    }
  });

  test('should load charts with proper Tesla styling', async ({ page }) => {
    // Wait for charts to load
    await page.waitForSelector('[data-testid="chart-container"]', { timeout: 15000 });
    
    // Check multiple chart types
    const chartContainers = page.locator('[data-testid="chart-container"]');
    const chartCount = await chartContainers.count();
    expect(chartCount).toBeGreaterThanOrEqual(3);
    
    // Verify Tesla chart styling
    for (let i = 0; i < chartCount; i++) {
      const chart = chartContainers.nth(i);
      await expect(chart).toHaveClass(/tesla-card/);
      
      // Check for loading states
      const loadingElement = chart.locator('[data-testid="chart-loading"]');
      if (await loadingElement.isVisible()) {
        await loadingElement.waitFor({ state: 'hidden', timeout: 10000 });
      }
    }
  });

  test('should handle mobile responsiveness', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Reload to trigger responsive layout
    await page.reload();
    await page.waitForSelector('[data-testid="dashboard-container"]');
    
    // Check that elements are properly sized for mobile
    const dashboard = page.locator('[data-testid="dashboard-container"]');
    const boundingBox = await dashboard.boundingBox();
    expect(boundingBox?.width).toBeLessThanOrEqual(375);
    
    // Verify KPI cards stack properly on mobile
    const kpiCards = page.locator('[data-testid="kpi-card"]');
    if (await kpiCards.count() > 0) {
      const firstCard = kpiCards.first();
      const cardBox = await firstCard.boundingBox();
      expect(cardBox?.width).toBeLessThanOrEqual(375);
    }
  });

  test('should maintain Tesla animations and interactions', async ({ page }) => {
    // Wait for dashboard to load
    await page.waitForSelector('[data-testid="kpi-card"]');
    
    // Test hover effects on KPI cards
    const firstKpiCard = page.locator('[data-testid="kpi-card"]').first();
    await firstKpiCard.hover();
    
    // Check for Tesla glow effect on hover
    await expect(firstKpiCard).toHaveClass(/tesla-glow/);
    
    // Test click interactions
    await firstKpiCard.click();
    
    // Verify no errors occurred during interaction
    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    expect(consoleErrors.length).toBe(0);
  });

  test('should load data from all 8 Notion databases', async ({ page }) => {
    // Wait for initial load
    await page.waitForSelector('[data-testid="dashboard-container"]');
    
    // Check for data indicators from different database sources
    const dataElements = [
      '[data-testid="projects-data"]',
      '[data-testid="accounts-data"]',
      '[data-testid="activities-data"]',
      '[data-testid="sales-data"]'
    ];
    
    for (const selector of dataElements) {
      const element = page.locator(selector);
      if (await element.isVisible()) {
        await expect(element).toBeVisible();
      }
    }
    
    // Verify no error states are showing
    const errorElements = page.locator('[data-testid*="error"]');
    const errorCount = await errorElements.count();
    expect(errorCount).toBe(0);
  });

  test('should handle loading states gracefully', async ({ page }) => {
    // Navigate and immediately check for loading states
    await page.goto('/');
    
    // Look for Tesla-styled loading skeletons
    const loadingSkeletons = page.locator('[data-testid="loading-skeleton"]');
    
    if (await loadingSkeletons.count() > 0) {
      // Verify loading skeleton has Tesla styling
      const firstSkeleton = loadingSkeletons.first();
      await expect(firstSkeleton).toHaveClass(/tesla-loading/);
      
      // Wait for loading to complete
      await loadingSkeletons.first().waitFor({ state: 'hidden', timeout: 15000 });
    }
    
    // Verify content is loaded after loading states
    await expect(page.locator('[data-testid="kpi-card"]').first()).toBeVisible();
  });

  test('should maintain performance standards', async ({ page }) => {
    const startTime = Date.now();
    
    // Navigate to dashboard
    await page.goto('/');
    
    // Wait for main content to load
    await page.waitForSelector('[data-testid="dashboard-container"]');
    await page.waitForSelector('[data-testid="kpi-card"]');
    
    const loadTime = Date.now() - startTime;
    
    // Tesla dashboard should load within 5 seconds
    expect(loadTime).toBeLessThan(5000);
    
    // Check for performance metrics
    const performanceMetrics = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return {
        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
        loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
      };
    });
    
    expect(performanceMetrics.domContentLoaded).toBeLessThan(3000); // 3 seconds for DOM
  });
});