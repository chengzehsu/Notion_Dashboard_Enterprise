# 🧪 QA 測試工程師 - PR 審查範本

## 審查重點

### 測試覆蓋率與品質
- [ ] **單元測試**: 新功能是否有對應的單元測試
- [ ] **整合測試**: 跨組件整合是否經過測試
- [ ] **E2E 測試**: 關鍵用戶流程是否有端到端測試
- [ ] **測試覆蓋率**: 測試覆蓋率是否達到專案標準 (> 80%)

### Tesla UI 視覺一致性
- [ ] **視覺回歸**: Tesla 設計元素是否保持一致
- [ ] **響應式測試**: 不同設備上的顯示是否正確
- [ ] **瀏覽器相容性**: 主要瀏覽器支援狀況
- [ ] **動畫測試**: Tesla 動畫在不同條件下的表現

### 測試金字塔實施
- [ ] **70% 單元測試**: 函數和組件層級測試
- [ ] **20% 整合測試**: API 和資料層整合測試
- [ ] **10% E2E 測試**: 完整用戶流程測試
- [ ] **測試維護**: 現有測試是否需要更新

### 品質保證檢查
- [ ] **邊界條件**: 極端情況和錯誤情況處理
- [ ] **資料驗證**: 輸入資料驗證和清理
- [ ] **效能測試**: 載入時間和回應速度
- [ ] **無障礙測試**: WCAG 2.1 AA 標準合規

## 具體檢查項目

### 單元測試範例
```typescript
// ✅ 完整的組件測試
import { render, screen, fireEvent } from '@testing-library/react';
import { TeslaButton } from '@/components/ui/TeslaButton';

describe('TeslaButton', () => {
  it('renders with correct Tesla styling', () => {
    render(<TeslaButton variant="primary">Test</TeslaButton>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('tesla-button', 'tesla-glow');
  });

  it('handles click events correctly', () => {
    const mockClick = jest.fn();
    render(<TeslaButton onClick={mockClick}>Test</TeslaButton>);
    fireEvent.click(screen.getByRole('button'));
    expect(mockClick).toHaveBeenCalledTimes(1);
  });

  it('shows loading state correctly', () => {
    render(<TeslaButton loading>Test</TeslaButton>);
    expect(screen.getByTestId('tesla-loading')).toBeInTheDocument();
  });
});
```

### 整合測試範例
```typescript
// ✅ API 整合測試
import { BusinessNotionService } from '@/lib/business-notion-service';

describe('BusinessNotionService Integration', () => {
  let service: BusinessNotionService;

  beforeEach(() => {
    service = new BusinessNotionService();
  });

  it('fetches projects data correctly', async () => {
    const projects = await service.fetchProjects({ pageSize: 10 });
    expect(projects).toHaveProperty('results');
    expect(projects.results).toBeInstanceOf(Array);
  });

  it('handles API errors gracefully', async () => {
    // 模擬 API 錯誤
    jest.spyOn(service, 'makeRequest').mockRejectedValue(new Error('API Error'));
    
    await expect(service.fetchProjects()).rejects.toThrow('API Error');
  });
});
```

### E2E 測試範例 (Playwright)
```typescript
// ✅ Tesla Dashboard E2E 測試
import { test, expect } from '@playwright/test';

test.describe('Tesla Dashboard E2E', () => {
  test('完整的業務分析流程', async ({ page }) => {
    // 1. 導航到儀表板
    await page.goto('/');
    await expect(page.locator('[data-testid="tesla-dashboard"]')).toBeVisible();

    // 2. 檢查 KPI 卡片載入
    await expect(page.locator('[data-testid="kpi-card"]')).toHaveCount(5);

    // 3. 測試圖表互動
    await page.locator('[data-testid="business-chart"]').hover();
    await expect(page.locator('[data-testid="chart-tooltip"]')).toBeVisible();

    // 4. 測試篩選功能
    await page.selectOption('[data-testid="date-filter"]', '30days');
    await page.waitForResponse('/api/notion-proxy*');

    // 5. 驗證資料更新
    await expect(page.locator('[data-testid="kpi-value"]')).not.toHaveText('載入中...');
  });

  test('Tesla 動畫性能測試', async ({ page }) => {
    await page.goto('/');
    
    // 測試動畫載入時間
    const animationStart = Date.now();
    await page.locator('.tesla-motion').first().waitFor();
    const animationTime = Date.now() - animationStart;
    
    expect(animationTime).toBeLessThan(1000); // 動畫應在 1 秒內完成
  });
});
```

### 視覺回歸測試
```typescript
// ✅ Tesla UI 視覺測試
test.describe('Tesla Visual Regression', () => {
  test('Tesla 卡片視覺一致性', async ({ page }) => {
    await page.goto('/');
    
    // 測試不同狀態的卡片外觀
    const teslaCard = page.locator('[data-testid="tesla-card"]').first();
    await expect(teslaCard).toHaveScreenshot('tesla-card-default.png');
    
    // 測試 hover 狀態
    await teslaCard.hover();
    await expect(teslaCard).toHaveScreenshot('tesla-card-hover.png');
  });

  test('響應式設計測試', async ({ page }) => {
    // 桌面版
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');
    await expect(page).toHaveScreenshot('dashboard-desktop.png');

    // 平板版
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page).toHaveScreenshot('dashboard-tablet.png');

    // 手機版
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page).toHaveScreenshot('dashboard-mobile.png');
  });
});
```

## 測試策略檢查

### 測試金字塔驗證
```bash
# 檢查測試覆蓋率
npm run test:coverage

# 預期結果：
# Statements   : 80% ( 400/500 )
# Branches     : 75% ( 150/200 )
# Functions    : 85% ( 170/200 )
# Lines        : 80% ( 400/500 )
```

### 關鍵測試場景
- [ ] **用戶認證流程**: 登入、登出、權限檢查
- [ ] **業務資料載入**: Notion API 資料獲取和處理
- [ ] **KPI 計算**: 業務指標計算的準確性
- [ ] **錯誤處理**: 網路錯誤、API 錯誤、資料錯誤
- [ ] **效能邊界**: 大量資料載入、網路延遲

### 無障礙測試檢查
```typescript
// ✅ 無障礙測試範例
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

test('Tesla Dashboard 無障礙合規', async () => {
  const { container } = render(<TeslaDashboard />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});

// 鍵盤導航測試
test('鍵盤導航功能', async ({ page }) => {
  await page.goto('/');
  
  // Tab 鍵導航
  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).toHaveAttribute('data-testid', 'first-focusable');
  
  // Enter 鍵互動
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-testid="action-result"]')).toBeVisible();
});
```

## 品質標準檢查

### 效能測試基準
- [ ] **首屏載入時間**: < 3 秒
- [ ] **互動響應時間**: < 100ms
- [ ] **Tesla 動畫幀率**: > 30fps
- [ ] **記憶體使用**: 無記憶體洩漏

### 錯誤處理測試
```typescript
// ✅ 錯誤情況測試
describe('錯誤處理測試', () => {
  test('API 錯誤處理', async () => {
    // 模擬網路錯誤
    server.use(
      rest.get('/api/notion-proxy', (req, res, ctx) => {
        return res(ctx.status(500), ctx.json({ error: 'Server Error' }));
      })
    );

    render(<Dashboard />);
    
    await waitFor(() => {
      expect(screen.getByTestId('error-message')).toBeInTheDocument();
      expect(screen.getByText('重試')).toBeInTheDocument();
    });
  });

  test('資料格式錯誤處理', async () => {
    // 模擬格式錯誤的 API 回應
    server.use(
      rest.get('/api/notion-proxy', (req, res, ctx) => {
        return res(ctx.json({ invalidFormat: true }));
      })
    );

    render(<Dashboard />);
    
    await waitFor(() => {
      expect(screen.getByTestId('data-error')).toBeInTheDocument();
    });
  });
});
```

## 測試改善建議範本

### 測試覆蓋率建議
```markdown
📊 **測試覆蓋率建議**:
- 目前覆蓋率: 65%，建議提升至 80% 以上
- 缺少測試的關鍵功能: KPI 計算模組、錯誤邊界組件
- 建議新增整合測試覆蓋 Notion API 互動
```

### 測試品質建議
```markdown
🔧 **測試品質建議**:
- 建議使用 Mock Service Worker 替代 jest.mock 以獲得更真實的測試
- 考慮添加視覺回歸測試確保 Tesla UI 一致性
- 建議實施測試資料工廠模式以提高測試維護性
```

## 審查問題範本

### 測試相關問題
- "新功能的測試策略是什麼？包含哪些測試層級？"
- "現有測試是否需要更新以配合程式碼變更？"
- "這個變更是否會影響現有測試的穩定性？"

### 品質保證問題
- "邊界條件和錯誤情況是否都有適當測試？"
- "Tesla UI 變更是否需要更新視覺回歸測試？"
- "效能變更是否會影響現有的效能基準？"

### 維護性問題
- "測試程式碼的可讀性和維護性如何？"
- "是否有重複的測試邏輯可以重構？"
- "測試執行時間是否在可接受範圍內？"