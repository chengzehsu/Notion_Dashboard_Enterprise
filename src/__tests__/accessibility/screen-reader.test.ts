/**
 * Tesla 螢幕閱讀器相容性測試
 * 
 * UX/UI 設計師專用 - ARIA 屬性和螢幕閱讀器支援驗證
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TeslaButton } from '@/components/ui/TeslaButton';
import { TeslaCard } from '@/components/ui/TeslaCard';
import { TeslaKPICard } from '@/components/ui/TeslaKPICard';
import { TeslaThemeProvider } from '@/components/theme/TeslaThemeProvider';

// 螢幕閱讀器相容性分析工具
class ScreenReaderAnalyzer {
  // 檢查 ARIA 標籤完整性
  static analyzeAriaLabels(container: HTMLElement): {
    totalInteractiveElements: number;
    elementsWithAriaLabel: number;
    elementsWithAriaLabelledBy: number;
    elementsWithAriaDescribedBy: number;
    elementsWithoutAccessibleName: number;
    coverage: number;
  } {
    const interactiveSelectors = [
      'button', 'a[href]', 'input', 'select', 'textarea',
      '[role="button"]', '[role="link"]', '[role="menuitem"]',
      '[role="tab"]', '[role="checkbox"]', '[role="radio"]',
      '[tabindex]:not([tabindex="-1"])'
    ];

    let totalInteractive = 0;
    let withAriaLabel = 0;
    let withAriaLabelledBy = 0;
    let withAriaDescribedBy = 0;
    let withoutAccessibleName = 0;

    interactiveSelectors.forEach(selector => {
      const elements = container.querySelectorAll(selector) as NodeListOf<HTMLElement>;
      
      elements.forEach(element => {
        totalInteractive++;
        
        if (element.getAttribute('aria-label')) {
          withAriaLabel++;
        }
        
        if (element.getAttribute('aria-labelledby')) {
          withAriaLabelledBy++;
        }
        
        if (element.getAttribute('aria-describedby')) {
          withAriaDescribedBy++;
        }
        
        // 檢查是否有可存取名稱
        const hasAccessibleName = !!(
          element.getAttribute('aria-label') ||
          element.getAttribute('aria-labelledby') ||
          element.textContent?.trim() ||
          element.getAttribute('title') ||
          (element as HTMLInputElement).placeholder
        );
        
        if (!hasAccessibleName) {
          withoutAccessibleName++;
        }
      });
    });

    const coverage = totalInteractive > 0 
      ? ((totalInteractive - withoutAccessibleName) / totalInteractive) * 100 
      : 100;

    return {
      totalInteractiveElements: totalInteractive,
      elementsWithAriaLabel: withAriaLabel,
      elementsWithAriaLabelledBy: withAriaLabelledBy,
      elementsWithAriaDescribedBy: withAriaDescribedBy,
      elementsWithoutAccessibleName: withoutAccessibleName,
      coverage
    };
  }

  // 分析標題結構
  static analyzeHeadingStructure(container: HTMLElement): {
    headings: Array<{ level: number; text: string; hasId: boolean }>;
    isProperHierarchy: boolean;
    missingLevels: number[];
  } {
    const headingTags = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];
    const headings: Array<{ level: number; text: string; hasId: boolean }> = [];
    
    headingTags.forEach((tag, index) => {
      const elements = container.querySelectorAll(tag);
      elements.forEach(element => {
        headings.push({
          level: index + 1,
          text: element.textContent?.trim() || '',
          hasId: !!element.id
        });
      });
    });

    // 檢查階層是否正確
    let isProperHierarchy = true;
    const usedLevels = [...new Set(headings.map(h => h.level))].sort();
    const missingLevels: number[] = [];

    for (let i = 1; i < usedLevels.length; i++) {
      const currentLevel = usedLevels[i];
      const previousLevel = usedLevels[i - 1];
      
      if (currentLevel - previousLevel > 1) {
        isProperHierarchy = false;
        for (let j = previousLevel + 1; j < currentLevel; j++) {
          missingLevels.push(j);
        }
      }
    }

    return {
      headings,
      isProperHierarchy,
      missingLevels
    };
  }

  // 檢查地標 (Landmarks)
  static analyzeLandmarks(container: HTMLElement): {
    landmarks: Array<{ type: string; label: string; count: number }>;
    hasMainLandmark: boolean;
    hasNavigationLandmark: boolean;
    duplicatedLandmarks: string[];
  } {
    const landmarkSelectors = [
      { selector: 'main, [role="main"]', type: 'main' },
      { selector: 'nav, [role="navigation"]', type: 'navigation' },
      { selector: 'header, [role="banner"]', type: 'banner' },
      { selector: 'footer, [role="contentinfo"]', type: 'contentinfo' },
      { selector: 'aside, [role="complementary"]', type: 'complementary' },
      { selector: '[role="search"]', type: 'search' },
      { selector: '[role="form"]', type: 'form' },
      { selector: '[role="region"]', type: 'region' }
    ];

    const landmarks: Array<{ type: string; label: string; count: number }> = [];
    const duplicatedLandmarks: string[] = [];

    landmarkSelectors.forEach(({ selector, type }) => {
      const elements = container.querySelectorAll(selector);
      const count = elements.length;
      
      if (count > 0) {
        const label = elements[0].getAttribute('aria-label') || 
                     elements[0].getAttribute('aria-labelledby') || 
                     type;
        
        landmarks.push({ type, label, count });
        
        if (count > 1 && ['main', 'banner', 'contentinfo'].includes(type)) {
          duplicatedLandmarks.push(type);
        }
      }
    });

    return {
      landmarks,
      hasMainLandmark: landmarks.some(l => l.type === 'main'),
      hasNavigationLandmark: landmarks.some(l => l.type === 'navigation'),
      duplicatedLandmarks
    };
  }

  // 檢查圖片替代文字
  static analyzeImageAltText(container: HTMLElement): {
    totalImages: number;
    imagesWithAlt: number;
    imagesWithEmptyAlt: number;
    imagesWithoutAlt: number;
    decorativeImages: number;
    coverage: number;
  } {
    const images = container.querySelectorAll('img') as NodeListOf<HTMLImageElement>;
    let imagesWithAlt = 0;
    let imagesWithEmptyAlt = 0;
    let imagesWithoutAlt = 0;
    let decorativeImages = 0;

    images.forEach(img => {
      const alt = img.getAttribute('alt');
      const ariaLabel = img.getAttribute('aria-label');
      const role = img.getAttribute('role');
      
      if (role === 'presentation' || role === 'none') {
        decorativeImages++;
      } else if (alt !== null) {
        if (alt.trim() === '') {
          imagesWithEmptyAlt++;
        } else {
          imagesWithAlt++;
        }
      } else if (ariaLabel) {
        imagesWithAlt++;
      } else {
        imagesWithoutAlt++;
      }
    });

    const coverage = images.length > 0 
      ? ((imagesWithAlt + imagesWithEmptyAlt + decorativeImages) / images.length) * 100 
      : 100;

    return {
      totalImages: images.length,
      imagesWithAlt,
      imagesWithEmptyAlt,
      imagesWithoutAlt,
      decorativeImages,
      coverage
    };
  }

  // 檢查即時區域 (Live Regions)
  static analyzeLiveRegions(container: HTMLElement): {
    politeRegions: number;
    assertiveRegions: number;
    atomicRegions: number;
    relevantRegions: number;
  } {
    const politeRegions = container.querySelectorAll('[aria-live="polite"]').length;
    const assertiveRegions = container.querySelectorAll('[aria-live="assertive"]').length;
    const atomicRegions = container.querySelectorAll('[aria-atomic="true"]').length;
    const relevantRegions = container.querySelectorAll('[aria-relevant]').length;

    return {
      politeRegions,
      assertiveRegions,
      atomicRegions,
      relevantRegions
    };
  }
}

const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <TeslaThemeProvider defaultTheme="dark">
    {children}
  </TeslaThemeProvider>
);

describe('Tesla 螢幕閱讀器相容性測試', () => {
  
  describe('ARIA 標籤和可存取名稱', () => {
    
    it('所有 Tesla Button 應有適當的可存取名稱', () => {
      const { container } = render(
        <TestWrapper>
          <div>
            <TeslaButton>明確文字按鈕</TeslaButton>
            <TeslaButton aria-label="關閉對話框">×</TeslaButton>
            <TeslaButton aria-labelledby="btn-label">
              <span id="btn-label">圖示按鈕</span>
            </TeslaButton>
            <TeslaButton title="工具提示按鈕">
              <span aria-hidden="true">🔍</span>
            </TeslaButton>
          </div>
        </TestWrapper>
      );

      const analysis = ScreenReaderAnalyzer.analyzeAriaLabels(container);
      
      expect(analysis.totalInteractiveElements).toBe(4);
      expect(analysis.elementsWithoutAccessibleName).toBe(0);
      expect(analysis.coverage).toBe(100);
      
      // 檢查特定按鈕
      expect(screen.getByRole('button', { name: '明確文字按鈕' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '關閉對話框' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '圖示按鈕' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '工具提示按鈕' })).toBeInTheDocument();
    });

    it('Tesla Card 應提供適當的結構化資訊', () => {
      const { container } = render(
        <TestWrapper>
          <TeslaCard 
            title="分析報告" 
            description="本季度業務分析結果"
            aria-label="第三季分析報告卡片"
          >
            <p>卡片內容詳細說明</p>
            <TeslaButton aria-describedby="help-text">
              查看詳情
            </TeslaButton>
            <div id="help-text">點擊查看完整的分析報告</div>
          </TeslaCard>
        </TestWrapper>
      );

      // 檢查卡片標題
      expect(screen.getByText('分析報告')).toBeInTheDocument();
      expect(screen.getByText('本季度業務分析結果')).toBeInTheDocument();
      
      // 檢查 aria-describedby 關聯
      const button = screen.getByRole('button', { name: '查看詳情' });
      expect(button.getAttribute('aria-describedby')).toBe('help-text');
      
      const analysis = ScreenReaderAnalyzer.analyzeAriaLabels(container);
      expect(analysis.coverage).toBeGreaterThanOrEqual(90);
    });

    it('Tesla KPI Card 應提供豐富的語義資訊', () => {
      const { container } = render(
        <TestWrapper>
          <TeslaKPICard
            title="營收成長"
            value={125000}
            change={12.5}
            format="currency"
            aria-label="營收成長 125,000 元，較上期增加 12.5%"
            role="region"
            aria-labelledby="kpi-title"
          />
        </TestWrapper>
      );

      // 檢查語義角色
      const kpiRegion = container.querySelector('[role="region"]');
      expect(kpiRegion).toBeInTheDocument();
      
      // 檢查 ARIA 標籤
      expect(kpiRegion?.getAttribute('aria-label')).toContain('營收成長');
      expect(kpiRegion?.getAttribute('aria-label')).toContain('125,000');
      expect(kpiRegion?.getAttribute('aria-label')).toContain('12.5%');
    });
  });

  describe('標題結構和文檔大綱', () => {
    
    it('應有正確的標題階層結構', () => {
      const { container } = render(
        <TestWrapper>
          <div>
            <h1>Tesla 業務儀表板</h1>
            <section>
              <h2>關鍵績效指標</h2>
              <TeslaCard title="營收概況">
                <h3>本季表現</h3>
                <p>詳細分析內容</p>
              </TeslaCard>
              <TeslaCard title="客戶分析">
                <h3>客戶成長</h3>
                <p>客戶趨勢分析</p>
              </TeslaCard>
            </section>
            <section>
              <h2>業務分析</h2>
              <h3>銷售渠道</h3>
              <h3>市場趨勢</h3>
            </section>
          </div>
        </TestWrapper>
      );

      const analysis = ScreenReaderAnalyzer.analyzeHeadingStructure(container);
      
      expect(analysis.headings.length).toBeGreaterThan(0);
      expect(analysis.isProperHierarchy).toBe(true);
      expect(analysis.missingLevels).toHaveLength(0);
      
      // 檢查 h1 存在且唯一
      const h1Headings = analysis.headings.filter(h => h.level === 1);
      expect(h1Headings).toHaveLength(1);
      expect(h1Headings[0].text).toBe('Tesla 業務儀表板');
    });

    it('標題應有適當的層級關係', () => {
      const { container } = render(
        <TestWrapper>
          <div>
            <h1>主標題</h1>
            {/* 跳過 h2，直接使用 h3 - 這應該被標記為錯誤 */}
            <h3>子標題</h3>
          </div>
        </TestWrapper>
      );

      const analysis = ScreenReaderAnalyzer.analyzeHeadingStructure(container);
      
      expect(analysis.isProperHierarchy).toBe(false);
      expect(analysis.missingLevels).toContain(2);
    });
  });

  describe('地標 (Landmarks) 導航', () => {
    
    it('應有完整的頁面地標結構', () => {
      const { container } = render(
        <TestWrapper>
          <div>
            <header role="banner">
              <h1>Tesla 儀表板</h1>
              <nav role="navigation" aria-label="主要導航">
                <TeslaButton>首頁</TeslaButton>
                <TeslaButton>分析</TeslaButton>
              </nav>
            </header>
            
            <main role="main" aria-label="主要內容">
              <section aria-labelledby="kpi-heading">
                <h2 id="kpi-heading">關鍵指標</h2>
                <TeslaKPICard title="營收" value={100000} change={5.5} format="currency" />
              </section>
            </main>
            
            <aside role="complementary" aria-label="附加資訊">
              <h2>相關連結</h2>
              <p>補充內容</p>
            </aside>
            
            <footer role="contentinfo">
              <p>© 2024 Tesla Dashboard</p>
            </footer>
          </div>
        </TestWrapper>
      );

      const analysis = ScreenReaderAnalyzer.analyzeLandmarks(container);
      
      expect(analysis.hasMainLandmark).toBe(true);
      expect(analysis.hasNavigationLandmark).toBe(true);
      expect(analysis.duplicatedLandmarks).toHaveLength(0);
      
      // 檢查具體地標
      const landmarkTypes = analysis.landmarks.map(l => l.type);
      expect(landmarkTypes).toContain('banner');
      expect(landmarkTypes).toContain('navigation');
      expect(landmarkTypes).toContain('main');
      expect(landmarkTypes).toContain('complementary');
      expect(landmarkTypes).toContain('contentinfo');
    });

    it('不應有重複的唯一地標', () => {
      const { container } = render(
        <TestWrapper>
          <div>
            <header role="banner">第一個 banner</header>
            <header role="banner">第二個 banner</header>
            <main role="main">第一個 main</main>
            <main role="main">第二個 main</main>
          </div>
        </TestWrapper>
      );

      const analysis = ScreenReaderAnalyzer.analyzeLandmarks(container);
      
      expect(analysis.duplicatedLandmarks).toContain('banner');
      expect(analysis.duplicatedLandmarks).toContain('main');
    });
  });

  describe('圖片無障礙支援', () => {
    
    it('所有內容圖片應有替代文字', () => {
      const { container } = render(
        <TestWrapper>
          <div>
            <img src="/chart.png" alt="營收趨勢圖表顯示本季成長 15%" />
            <img src="/logo.png" alt="Tesla 公司標誌" />
            <img src="/decoration.png" alt="" role="presentation" />
            <img src="/background.png" role="none" />
          </div>
        </TestWrapper>
      );

      const analysis = ScreenReaderAnalyzer.analyzeImageAltText(container);
      
      expect(analysis.totalImages).toBe(4);
      expect(analysis.imagesWithAlt).toBe(2); // 有意義的 alt 文字
      expect(analysis.imagesWithEmptyAlt).toBe(1); // 裝飾性圖片
      expect(analysis.decorativeImages).toBe(2); // role="presentation" 或 "none"
      expect(analysis.imagesWithoutAlt).toBe(0); // 沒有 alt 屬性
      expect(analysis.coverage).toBe(100);
    });

    it('裝飾性圖片應正確標記', () => {
      const { container } = render(
        <TestWrapper>
          <TeslaCard title="業務報告">
            <img src="/icon.png" alt="" aria-hidden="true" />
            <p>報告內容</p>
            <img src="/chart.png" alt="業務成長圖表" />
          </TeslaCard>
        </TestWrapper>
      );

      const decorativeImg = container.querySelector('img[alt=""]');
      const contentImg = container.querySelector('img[alt="業務成長圖表"]');
      
      expect(decorativeImg?.getAttribute('aria-hidden')).toBe('true');
      expect(contentImg?.getAttribute('alt')).toBe('業務成長圖表');
    });
  });

  describe('即時更新和動態內容', () => {
    
    it('動態內容更新應有適當的即時區域', () => {
      const { container } = render(
        <TestWrapper>
          <div>
            <div 
              aria-live="polite" 
              aria-atomic="true"
              aria-label="系統通知"
              id="notification-area"
            >
              資料載入完成
            </div>
            
            <div 
              aria-live="assertive" 
              aria-atomic="false"
              aria-relevant="additions text"
              id="alert-area"
            >
              緊急：系統維護通知
            </div>
          </div>
        </TestWrapper>
      );

      const analysis = ScreenReaderAnalyzer.analyzeLiveRegions(container);
      
      expect(analysis.politeRegions).toBe(1);
      expect(analysis.assertiveRegions).toBe(1);
      expect(analysis.atomicRegions).toBe(1);
      expect(analysis.relevantRegions).toBe(1);
      
      // 檢查特定屬性
      const politeRegion = container.querySelector('[aria-live="polite"]');
      const assertiveRegion = container.querySelector('[aria-live="assertive"]');
      
      expect(politeRegion?.getAttribute('aria-atomic')).toBe('true');
      expect(assertiveRegion?.getAttribute('aria-relevant')).toBe('additions text');
    });

    it('載入狀態應有適當的 ARIA 通知', () => {
      const { container } = render(
        <TestWrapper>
          <TeslaCard title="資料載入中...">
            <div 
              role="status" 
              aria-live="polite"
              aria-label="正在載入業務數據"
            >
              <div className="tesla-loader" aria-hidden="true"></div>
              <span className="sr-only">資料載入中，請稍候</span>
            </div>
          </TeslaCard>
        </TestWrapper>
      );

      const statusElement = container.querySelector('[role="status"]');
      expect(statusElement).toBeInTheDocument();
      expect(statusElement?.getAttribute('aria-live')).toBe('polite');
      expect(statusElement?.getAttribute('aria-label')).toBe('正在載入業務數據');
      
      // 檢查螢幕閱讀器專用文字
      const srOnlyText = container.querySelector('.sr-only');
      expect(srOnlyText?.textContent).toBe('資料載入中，請稍候');
    });
  });

  describe('表單無障礙支援', () => {
    
    it('表單控制項應有適當的標籤關聯', () => {
      const { container } = render(
        <TestWrapper>
          <form>
            <fieldset>
              <legend>登入資訊</legend>
              
              <div>
                <label htmlFor="username">使用者名稱</label>
                <input 
                  id="username" 
                  type="text" 
                  required
                  aria-describedby="username-help"
                />
                <div id="username-help">請輸入您的使用者名稱</div>
              </div>
              
              <div>
                <label htmlFor="password">密碼</label>
                <input 
                  id="password" 
                  type="password" 
                  required
                  aria-describedby="password-help"
                  aria-invalid="false"
                />
                <div id="password-help">密碼長度至少 8 位字元</div>
              </div>
            </fieldset>
            
            <TeslaButton type="submit">登入</TeslaButton>
          </form>
        </TestWrapper>
      );

      // 檢查標籤關聯
      const usernameInput = screen.getByLabelText('使用者名稱');
      const passwordInput = screen.getByLabelText('密碼');
      
      expect(usernameInput).toBeInTheDocument();
      expect(passwordInput).toBeInTheDocument();
      
      // 檢查 aria-describedby
      expect(usernameInput.getAttribute('aria-describedby')).toBe('username-help');
      expect(passwordInput.getAttribute('aria-describedby')).toBe('password-help');
      
      // 檢查 fieldset 和 legend
      expect(screen.getByRole('group', { name: '登入資訊' })).toBeInTheDocument();
    });

    it('錯誤訊息應正確關聯到表單控制項', () => {
      const { container } = render(
        <TestWrapper>
          <div>
            <label htmlFor="email">電子郵件</label>
            <input 
              id="email" 
              type="email" 
              aria-invalid="true"
              aria-describedby="email-error"
            />
            <div id="email-error" role="alert">
              請輸入有效的電子郵件地址
            </div>
          </div>
        </TestWrapper>
      );

      const emailInput = container.querySelector('#email');
      const errorMessage = container.querySelector('#email-error');
      
      expect(emailInput?.getAttribute('aria-invalid')).toBe('true');
      expect(emailInput?.getAttribute('aria-describedby')).toBe('email-error');
      expect(errorMessage?.getAttribute('role')).toBe('alert');
      expect(errorMessage?.textContent).toBe('請輸入有效的電子郵件地址');
    });
  });

  describe('複雜組件螢幕閱讀器支援', () => {
    
    it('選單組件應有完整的 ARIA 支援', () => {
      const { container } = render(
        <TestWrapper>
          <div>
            <TeslaButton 
              aria-haspopup="true"
              aria-expanded="false"
              aria-controls="dropdown-menu"
              id="menu-trigger"
            >
              選單觸發器
            </TeslaButton>
            
            <ul 
              id="dropdown-menu"
              role="menu"
              aria-labelledby="menu-trigger"
              aria-hidden="true"
            >
              <li role="menuitem">
                <TeslaButton>選項 1</TeslaButton>
              </li>
              <li role="menuitem">
                <TeslaButton>選項 2</TeslaButton>
              </li>
              <li role="separator"></li>
              <li role="menuitem">
                <TeslaButton>選項 3</TeslaButton>
              </li>
            </ul>
          </div>
        </TestWrapper>
      );

      const menuTrigger = container.querySelector('#menu-trigger');
      const dropdownMenu = container.querySelector('#dropdown-menu');
      
      expect(menuTrigger?.getAttribute('aria-haspopup')).toBe('true');
      expect(menuTrigger?.getAttribute('aria-expanded')).toBe('false');
      expect(menuTrigger?.getAttribute('aria-controls')).toBe('dropdown-menu');
      
      expect(dropdownMenu?.getAttribute('role')).toBe('menu');
      expect(dropdownMenu?.getAttribute('aria-labelledby')).toBe('menu-trigger');
      
      // 檢查選單項目
      const menuItems = container.querySelectorAll('[role="menuitem"]');
      expect(menuItems.length).toBe(3);
      
      const separator = container.querySelector('[role="separator"]');
      expect(separator).toBeInTheDocument();
    });

    it('分頁組件應有清楚的導航語義', () => {
      const { container } = render(
        <TestWrapper>
          <nav aria-label="分頁導航" role="navigation">
            <TeslaButton 
              aria-label="前往第一頁"
              disabled
            >
              «
            </TeslaButton>
            <TeslaButton 
              aria-label="前往上一頁"
              disabled
            >
              ‹
            </TeslaButton>
            
            <TeslaButton 
              aria-current="page"
              aria-label="目前頁面，第 1 頁"
            >
              1
            </TeslaButton>
            <TeslaButton aria-label="前往第 2 頁">2</TeslaButton>
            <TeslaButton aria-label="前往第 3 頁">3</TeslaButton>
            
            <TeslaButton aria-label="前往下一頁">›</TeslaButton>
            <TeslaButton aria-label="前往最後一頁">»</TeslaButton>
          </nav>
        </TestWrapper>
      );

      const nav = container.querySelector('nav');
      expect(nav?.getAttribute('aria-label')).toBe('分頁導航');
      
      const currentPage = container.querySelector('[aria-current="page"]');
      expect(currentPage?.getAttribute('aria-label')).toBe('目前頁面，第 1 頁');
      
      const nextPageButton = screen.getByLabelText('前往第 2 頁');
      expect(nextPageButton).toBeInTheDocument();
    });
  });
});

// 匯出分析工具
export { ScreenReaderAnalyzer };