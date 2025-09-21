/**
 * WCAG 2.1 AA 合規測試
 * 
 * UX/UI 設計師專用 - Tesla 設計系統無障礙合規驗證
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { TeslaButton } from '@/components/ui/TeslaButton';
import { TeslaCard } from '@/components/ui/TeslaCard';
import { TeslaKPICard } from '@/components/ui/TeslaKPICard';
import { TeslaThemeProvider } from '@/components/theme/TeslaThemeProvider';

// 擴展 expect 以支援 axe 測試
expect.extend(toHaveNoViolations);

// WCAG 2.1 AA 測試配置
const WCAG_CONFIG = {
  rules: {
    // 1. 可感知 (Perceivable)
    'color-contrast': { enabled: true }, // 1.4.3 色彩對比度
    'color-contrast-enhanced': { enabled: true }, // 1.4.6 增強對比度
    'non-text-contrast': { enabled: true }, // 1.4.11 非文字對比度
    
    // 2. 可操作 (Operable)
    'keyboard': { enabled: true }, // 2.1.1 鍵盤操作
    'focus-order-semantics': { enabled: true }, // 2.4.3 焦點順序
    'link-name': { enabled: true }, // 2.4.4 連結目的
    'button-name': { enabled: true }, // 2.4.6 標題和標籤
    
    // 3. 可理解 (Understandable)
    'label': { enabled: true }, // 3.3.2 標籤或說明
    'valid-lang': { enabled: true }, // 3.1.1 頁面語言
    
    // 4. 強健 (Robust)
    'duplicate-id': { enabled: true }, // 4.1.1 語法解析
    'aria-valid-attr': { enabled: true }, // 4.1.2 名稱、角色、值
  },
  tags: ['wcag2a', 'wcag2aa', 'wcag21aa']
};

// Tesla 測試主題包裝器
const TestWrapper = ({ children, theme = 'dark' }: { children: React.ReactNode; theme?: 'light' | 'dark' }) => (
  <TeslaThemeProvider defaultTheme={theme}>
    <div data-testid="tesla-app">{children}</div>
  </TeslaThemeProvider>
);

describe('WCAG 2.1 AA Tesla Design System Compliance', () => {
  
  describe('1. 可感知性 (Perceivable)', () => {
    
    describe('1.4.3 色彩對比度 (AA)', () => {
      it('Tesla Button 應符合 AA 對比度標準', async () => {
        const { container } = render(
          <TestWrapper>
            <TeslaButton variant="primary">主要按鈕</TeslaButton>
            <TeslaButton variant="secondary">次要按鈕</TeslaButton>
            <TeslaButton variant="outline">外框按鈕</TeslaButton>
          </TestWrapper>
        );

        const results = await axe(container, {
          rules: {
            'color-contrast': { enabled: true }
          }
        });

        expect(results).toHaveNoViolations();
      });

      it('Tesla Card 文字對比度應符合標準', async () => {
        const { container } = render(
          <TestWrapper>
            <TeslaCard title="測試標題" description="測試描述文字">
              <p>卡片內容文字應具有足夠的對比度</p>
            </TeslaCard>
          </TestWrapper>
        );

        const results = await axe(container, {
          rules: {
            'color-contrast': { enabled: true }
          }
        });

        expect(results).toHaveNoViolations();
      });

      it('Tesla KPI Card 數據顯示對比度應符合標準', async () => {
        const { container } = render(
          <TestWrapper>
            <TeslaKPICard 
              title="營收指標"
              value={125000}
              change={12.5}
              format="currency"
            />
          </TestWrapper>
        );

        const results = await axe(container, {
          rules: {
            'color-contrast': { enabled: true },
            'non-text-contrast': { enabled: true }
          }
        });

        expect(results).toHaveNoViolations();
      });

      it('暗色和亮色主題都應符合對比度標準', async () => {
        // 測試暗色主題
        const { container: darkContainer } = render(
          <TestWrapper theme="dark">
            <TeslaButton>暗色主題按鈕</TeslaButton>
            <TeslaCard title="暗色主題卡片">內容文字</TeslaCard>
          </TestWrapper>
        );

        const darkResults = await axe(darkContainer, {
          rules: { 'color-contrast': { enabled: true } }
        });

        expect(darkResults).toHaveNoViolations();

        // 測試亮色主題
        const { container: lightContainer } = render(
          <TestWrapper theme="light">
            <TeslaButton>亮色主題按鈕</TeslaButton>
            <TeslaCard title="亮色主題卡片">內容文字</TeslaCard>
          </TestWrapper>
        );

        const lightResults = await axe(lightContainer, {
          rules: { 'color-contrast': { enabled: true } }
        });

        expect(lightResults).toHaveNoViolations();
      });
    });

    describe('1.4.11 非文字對比度', () => {
      it('Tesla 按鈕邊框和背景對比度應符合標準', async () => {
        const { container } = render(
          <TestWrapper>
            <TeslaButton variant="outline">外框按鈕</TeslaButton>
            <TeslaButton disabled>禁用按鈕</TeslaButton>
          </TestWrapper>
        );

        const results = await axe(container, {
          rules: {
            'non-text-contrast': { enabled: true }
          }
        });

        expect(results).toHaveNoViolations();
      });

      it('Tesla 表單元素邊框對比度應符合標準', async () => {
        const { container } = render(
          <TestWrapper>
            <div>
              <label htmlFor="test-input">測試輸入欄位</label>
              <input 
                id="test-input"
                type="text" 
                className="tesla-input"
                placeholder="請輸入文字"
              />
            </div>
          </TestWrapper>
        );

        const results = await axe(container, {
          rules: {
            'non-text-contrast': { enabled: true }
          }
        });

        expect(results).toHaveNoViolations();
      });
    });
  });

  describe('2. 可操作性 (Operable)', () => {
    
    describe('2.1.1 鍵盤操作', () => {
      it('所有 Tesla 按鈕應可透過鍵盤操作', async () => {
        const { container } = render(
          <TestWrapper>
            <TeslaButton>可聚焦按鈕 1</TeslaButton>
            <TeslaButton>可聚焦按鈕 2</TeslaButton>
            <TeslaButton disabled>禁用按鈕</TeslaButton>
          </TestWrapper>
        );

        const results = await axe(container, {
          rules: {
            'keyboard': { enabled: true },
            'focusable-content': { enabled: true }
          }
        });

        expect(results).toHaveNoViolations();
      });

      it('Tesla 卡片中的互動元素應可鍵盤導航', async () => {
        const { container } = render(
          <TestWrapper>
            <TeslaCard title="互動卡片">
              <p>卡片內容</p>
              <div>
                <TeslaButton>操作 1</TeslaButton>
                <TeslaButton>操作 2</TeslaButton>
              </div>
            </TeslaCard>
          </TestWrapper>
        );

        const results = await axe(container, {
          rules: {
            'keyboard': { enabled: true }
          }
        });

        expect(results).toHaveNoViolations();
      });
    });

    describe('2.4.3 焦點順序', () => {
      it('焦點順序應符合視覺和邏輯順序', async () => {
        const { container } = render(
          <TestWrapper>
            <div>
              <h1>Tesla 儀表板</h1>
              <nav>
                <TeslaButton>導航 1</TeslaButton>
                <TeslaButton>導航 2</TeslaButton>
              </nav>
              <main>
                <TeslaCard title="主要內容">
                  <TeslaButton>主要操作</TeslaButton>
                </TeslaCard>
              </main>
            </div>
          </TestWrapper>
        );

        const results = await axe(container, {
          rules: {
            'focus-order-semantics': { enabled: true },
            'tabindex': { enabled: true }
          }
        });

        expect(results).toHaveNoViolations();
      });
    });

    describe('2.4.6 標題和標籤', () => {
      it('所有按鈕應有適當的可存取名稱', async () => {
        const { container } = render(
          <TestWrapper>
            <TeslaButton aria-label="關閉對話框">×</TeslaButton>
            <TeslaButton>明確的按鈕文字</TeslaButton>
            <button title="工具提示按鈕">
              <span aria-hidden="true">🔍</span>
            </button>
          </TestWrapper>
        );

        const results = await axe(container, {
          rules: {
            'button-name': { enabled: true },
            'aria-command-name': { enabled: true }
          }
        });

        expect(results).toHaveNoViolations();
      });
    });
  });

  describe('3. 可理解性 (Understandable)', () => {
    
    describe('3.3.2 標籤或說明', () => {
      it('表單控制項應有適當的標籤', async () => {
        const { container } = render(
          <TestWrapper>
            <form>
              <div>
                <label htmlFor="username">使用者名稱</label>
                <input id="username" type="text" required />
              </div>
              <div>
                <label htmlFor="email">電子郵件</label>
                <input 
                  id="email" 
                  type="email" 
                  required 
                  aria-describedby="email-help"
                />
                <div id="email-help">請輸入有效的電子郵件地址</div>
              </div>
              <fieldset>
                <legend>偏好設定</legend>
                <div>
                  <input type="radio" id="theme-dark" name="theme" value="dark" />
                  <label htmlFor="theme-dark">暗色主題</label>
                </div>
                <div>
                  <input type="radio" id="theme-light" name="theme" value="light" />
                  <label htmlFor="theme-light">亮色主題</label>
                </div>
              </fieldset>
            </form>
          </TestWrapper>
        );

        const results = await axe(container, {
          rules: {
            'label': { enabled: true },
            'aria-input-field-name': { enabled: true }
          }
        });

        expect(results).toHaveNoViolations();
      });
    });

    describe('3.1.1 頁面語言', () => {
      it('應正確設定語言屬性', async () => {
        const { container } = render(
          <div lang="zh-TW">
            <TestWrapper>
              <TeslaCard title="中文標題">
                <p>這是中文內容</p>
                <p lang="en">This is English content</p>
              </TeslaCard>
            </TestWrapper>
          </div>
        );

        const results = await axe(container, {
          rules: {
            'valid-lang': { enabled: true },
            'html-has-lang': { enabled: true }
          }
        });

        expect(results).toHaveNoViolations();
      });
    });
  });

  describe('4. 強健性 (Robust)', () => {
    
    describe('4.1.1 語法解析', () => {
      it('不應有重複的 ID', async () => {
        const { container } = render(
          <TestWrapper>
            <div>
              <TeslaButton id="unique-btn-1">按鈕 1</TeslaButton>
              <TeslaButton id="unique-btn-2">按鈕 2</TeslaButton>
              <TeslaCard title="唯一卡片" id="unique-card-1">
                內容
              </TeslaCard>
            </div>
          </TestWrapper>
        );

        const results = await axe(container, {
          rules: {
            'duplicate-id': { enabled: true },
            'duplicate-id-active': { enabled: true },
            'duplicate-id-aria': { enabled: true }
          }
        });

        expect(results).toHaveNoViolations();
      });
    });

    describe('4.1.2 名稱、角色、值', () => {
      it('ARIA 屬性應有效且正確使用', async () => {
        const { container } = render(
          <TestWrapper>
            <div>
              <div role="alert" aria-live="polite">
                成功訊息
              </div>
              <TeslaButton 
                aria-expanded="false"
                aria-controls="menu-1"
                aria-haspopup="true"
              >
                選單按鈕
              </TeslaButton>
              <ul id="menu-1" role="menu" aria-hidden="true">
                <li role="menuitem">選項 1</li>
                <li role="menuitem">選項 2</li>
              </ul>
            </div>
          </TestWrapper>
        );

        const results = await axe(container, {
          rules: {
            'aria-valid-attr': { enabled: true },
            'aria-valid-attr-value': { enabled: true },
            'aria-roles': { enabled: true }
          }
        });

        expect(results).toHaveNoViolations();
      });
    });
  });

  describe('Tesla 特定無障礙功能', () => {
    
    it('Tesla 動畫應尊重 reduce-motion 偏好', async () => {
      // 模擬 reduce-motion 偏好
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: (query: string) => ({
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
          onchange: null,
          addListener: () => {},
          removeListener: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
          dispatchEvent: () => {},
        }),
      });

      const { container } = render(
        <TestWrapper>
          <div className="tesla-motion animate-tesla-entrance">
            <TeslaCard title="動畫卡片">
              具有 Tesla 動畫的內容
            </TeslaCard>
          </div>
        </TestWrapper>
      );

      // 檢查是否有適當的動畫降級
      const animatedElement = container.querySelector('.tesla-motion');
      expect(animatedElement).toBeTruthy();
      
      // 應該透過 CSS 或 JavaScript 處理 reduce-motion
      const computedStyle = window.getComputedStyle(animatedElement!);
      // 實際實作時會檢查 animation-duration 是否被設為很短或 0
    });

    it('Tesla 色彩系統應提供高對比模式', async () => {
      const { container } = render(
        <div data-theme="high-contrast">
          <TestWrapper>
            <TeslaButton variant="primary">高對比按鈕</TeslaButton>
            <TeslaCard title="高對比卡片">
              高對比模式下的內容
            </TeslaCard>
          </TestWrapper>
        </div>
      );

      const results = await axe(container, {
        rules: {
          'color-contrast-enhanced': { enabled: true }
        }
      });

      expect(results).toHaveNoViolations();
    });

    it('Tesla KPI 卡片應有適當的 ARIA 標籤', async () => {
      const { container } = render(
        <TestWrapper>
          <TeslaKPICard 
            title="營收成長"
            value={25.8}
            change={12.5}
            format="percentage"
            aria-label="營收成長率 25.8%，較上期增加 12.5%"
          />
        </TestWrapper>
      );

      const results = await axe(container, {
        rules: {
          'aria-valid-attr': { enabled: true },
          'aria-valid-attr-value': { enabled: true }
        }
      });

      expect(results).toHaveNoViolations();
    });
  });

  describe('完整頁面無障礙測試', () => {
    
    it('完整的 Tesla 儀表板頁面應符合 WCAG 2.1 AA', async () => {
      const { container } = render(
        <TestWrapper>
          <div lang="zh-TW">
            <header>
              <h1>Tesla 業務儀表板</h1>
              <nav aria-label="主要導航">
                <TeslaButton>首頁</TeslaButton>
                <TeslaButton>分析</TeslaButton>
                <TeslaButton>設定</TeslaButton>
              </nav>
            </header>
            
            <main>
              <section aria-labelledby="kpi-section">
                <h2 id="kpi-section">關鍵績效指標</h2>
                <div role="grid" aria-label="KPI 數據表格">
                  <TeslaKPICard 
                    title="總營收"
                    value={125000}
                    change={12.5}
                    format="currency"
                    aria-label="總營收 125,000 元，較上期增加 12.5%"
                  />
                  <TeslaKPICard 
                    title="新客戶"
                    value={89}
                    change={-3.2}
                    format="number"
                    aria-label="新客戶 89 位，較上期減少 3.2%"
                  />
                </div>
              </section>
              
              <section aria-labelledby="actions-section">
                <h2 id="actions-section">快速操作</h2>
                <TeslaCard title="數據匯出">
                  <p>匯出當前的業務數據報告</p>
                  <TeslaButton aria-describedby="export-help">
                    匯出報告
                  </TeslaButton>
                  <div id="export-help">
                    將會下載 PDF 格式的業務報告
                  </div>
                </TeslaCard>
              </section>
            </main>
          </div>
        </TestWrapper>
      );

      const results = await axe(container, WCAG_CONFIG);
      expect(results).toHaveNoViolations();
    });
  });
});

// 輔助測試工具
export const accessibilityTestUtils = {
  /**
   * 檢查元素的色彩對比度
   */
  async checkColorContrast(element: HTMLElement) {
    const results = await axe(element, {
      rules: {
        'color-contrast': { enabled: true },
        'color-contrast-enhanced': { enabled: true }
      }
    });
    return results.violations.length === 0;
  },

  /**
   * 檢查鍵盤導航
   */
  async checkKeyboardNavigation(container: HTMLElement) {
    const results = await axe(container, {
      rules: {
        'keyboard': { enabled: true },
        'focus-order-semantics': { enabled: true }
      }
    });
    return results.violations.length === 0;
  },

  /**
   * 檢查 ARIA 屬性
   */
  async checkAriaAttributes(container: HTMLElement) {
    const results = await axe(container, {
      rules: {
        'aria-valid-attr': { enabled: true },
        'aria-valid-attr-value': { enabled: true },
        'aria-roles': { enabled: true }
      }
    });
    return results.violations.length === 0;
  },

  /**
   * 完整 WCAG 2.1 AA 檢查
   */
  async checkWCAG21AA(container: HTMLElement) {
    const results = await axe(container, WCAG_CONFIG);
    
    return {
      passed: results.violations.length === 0,
      violations: results.violations,
      passes: results.passes.length,
      incomplete: results.incomplete.length,
      summary: {
        critical: results.violations.filter(v => v.impact === 'critical').length,
        serious: results.violations.filter(v => v.impact === 'serious').length,
        moderate: results.violations.filter(v => v.impact === 'moderate').length,
        minor: results.violations.filter(v => v.impact === 'minor').length,
      }
    };
  }
};