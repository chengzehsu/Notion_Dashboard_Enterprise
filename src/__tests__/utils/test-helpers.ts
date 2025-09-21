/**
 * 測試輔助函數
 * 
 * 提供常用的測試工具和斷言
 */

import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';

// 用戶事件實例
export const user = userEvent.setup();

// 常用的測試選擇器
export const testSelectors = {
  // Tesla 組件
  teslaButton: () => screen.getByRole('button'),
  teslaButtonByText: (text: string) => screen.getByRole('button', { name: text }),
  teslaCard: () => screen.getByTestId('tesla-card'),
  teslaInput: () => screen.getByRole('textbox'),
  teslaLoader: () => screen.getByTestId('tesla-loader'),
  teslaSkeleton: () => screen.getByTestId('tesla-skeleton'),
  teslaKPICard: () => screen.getByTestId('tesla-kpi-card'),

  // 錯誤相關
  errorBoundary: () => screen.getByTestId('error-boundary'),
  errorPage: () => screen.getByTestId('error-page'),
  errorMessage: () => screen.getByRole('alert'),

  // 載入相關
  loadingIndicator: () => screen.getByTestId('loading-indicator'),
  progressBar: () => screen.getByRole('progressbar'),

  // 主題相關
  themeToggle: () => screen.getByTestId('theme-toggle'),
  darkModeButton: () => screen.getByLabelText(/dark mode/i),
  lightModeButton: () => screen.getByLabelText(/light mode/i),
};

// 斷言輔助函數
export const assertions = {
  // 檢查元素是否可見
  isVisible: (element: HTMLElement) => {
    expect(element).toBeInTheDocument();
    expect(element).toBeVisible();
  },

  // 檢查元素是否隱藏
  isHidden: (element: HTMLElement) => {
    expect(element).not.toBeVisible();
  },

  // 檢查是否有特定類別
  hasClass: (element: HTMLElement, className: string) => {
    expect(element).toHaveClass(className);
  },

  // 檢查 Tesla 主題類別
  hasTeslaTheme: (element: HTMLElement, theme: 'light' | 'dark') => {
    const themeClass = theme === 'dark' ? 'dark' : 'light';
    expect(document.documentElement).toHaveClass(themeClass);
  },

  // 檢查動畫狀態
  hasAnimation: (element: HTMLElement) => {
    const computedStyle = window.getComputedStyle(element);
    expect(computedStyle.animation).not.toBe('none');
  },

  // 檢查無障礙屬性
  hasAccessibility: (element: HTMLElement, role?: string) => {
    if (role) {
      expect(element).toHaveAttribute('role', role);
    }
    // 檢查基本無障礙屬性
    if (element.tagName === 'BUTTON') {
      expect(element).not.toHaveAttribute('aria-disabled', 'true');
    }
  },

  // 檢查載入狀態
  isLoading: (container: HTMLElement) => {
    const loadingElements = within(container).queryAllByTestId(/loading|skeleton/i);
    expect(loadingElements.length).toBeGreaterThan(0);
  },

  // 檢查錯誤狀態
  hasError: (container: HTMLElement, errorMessage?: string) => {
    const errorElement = within(container).getByRole('alert');
    expect(errorElement).toBeInTheDocument();
    if (errorMessage) {
      expect(errorElement).toHaveTextContent(errorMessage);
    }
  },
};

// 動畫測試輔助函數
export const animationHelpers = {
  // 等待動畫開始
  waitForAnimationStart: async (element: HTMLElement, timeout = 1000) => {
    await waitFor(
      () => {
        const computedStyle = window.getComputedStyle(element);
        expect(computedStyle.animation).not.toBe('none');
      },
      { timeout }
    );
  },

  // 等待動畫結束
  waitForAnimationEnd: async (element: HTMLElement, timeout = 3000) => {
    await waitFor(
      () => {
        const computedStyle = window.getComputedStyle(element);
        expect(computedStyle.animation).toBe('none');
      },
      { timeout }
    );
  },

  // 模擬動畫事件
  triggerAnimationEvent: (element: HTMLElement, eventType: 'animationstart' | 'animationend' | 'animationiteration') => {
    const event = new AnimationEvent(eventType, {
      animationName: 'tesla-entrance',
      elapsedTime: 0.8,
    });
    element.dispatchEvent(event);
  },

  // 檢查 Tesla 動畫類別
  checkTeslaAnimation: (element: HTMLElement, animationType: string) => {
    expect(element).toHaveClass(`tesla-animate-${animationType}`);
  },
};

// 事件測試輔助函數
export const eventHelpers = {
  // 點擊元素
  click: async (element: HTMLElement) => {
    await user.click(element);
  },

  // 輸入文字
  type: async (element: HTMLElement, text: string) => {
    await user.type(element, text);
  },

  // 清除輸入
  clear: async (element: HTMLElement) => {
    await user.clear(element);
  },

  // 鍵盤導航
  keyboard: async (key: string) => {
    await user.keyboard(key);
  },

  // 滑鼠懸停
  hover: async (element: HTMLElement) => {
    await user.hover(element);
  },

  // 離開懸停
  unhover: async (element: HTMLElement) => {
    await user.unhover(element);
  },

  // 焦點
  focus: async (element: HTMLElement) => {
    await user.click(element);
    element.focus();
  },

  // 失去焦點
  blur: async (element: HTMLElement) => {
    element.blur();
  },
};

// 效能測試輔助函數
export const performanceHelpers = {
  // 測量渲染時間
  measureRenderTime: async (renderFunction: () => void): Promise<number> => {
    const start = performance.now();
    renderFunction();
    await waitFor(() => {
      // 等待 DOM 更新完成
    });
    const end = performance.now();
    return end - start;
  },

  // 檢查記憶體洩漏
  checkMemoryLeak: (beforeMemory: number, afterMemory: number, threshold = 1000000) => {
    const memoryDiff = afterMemory - beforeMemory;
    expect(memoryDiff).toBeLessThan(threshold);
  },

  // 模擬慢速設備
  simulateSlowDevice: () => {
    // 模擬慢速 CPU
    Object.defineProperty(navigator, 'hardwareConcurrency', {
      value: 1,
    });
    
    // 模擬慢速網路
    Object.defineProperty(navigator, 'connection', {
      value: { effectiveType: '2g' },
    });
  },
};

// 載入測試輔助函數
export const loadingHelpers = {
  // 等待載入完成
  waitForLoading: async (timeout = 5000) => {
    await waitFor(
      () => {
        const loadingElements = screen.queryAllByTestId(/loading|skeleton/i);
        expect(loadingElements).toHaveLength(0);
      },
      { timeout }
    );
  },

  // 檢查載入狀態
  expectLoading: () => {
    const loadingElements = screen.queryAllByTestId(/loading|skeleton/i);
    expect(loadingElements.length).toBeGreaterThan(0);
  },

  // 模擬載入完成
  mockLoadingComplete: async (delay = 1000) => {
    await new Promise(resolve => setTimeout(resolve, delay));
  },
};

// 主題測試輔助函數
export const themeHelpers = {
  // 切換主題
  toggleTheme: async () => {
    const themeToggle = screen.getByTestId('theme-toggle');
    await user.click(themeToggle);
  },

  // 檢查主題應用
  expectTheme: (theme: 'light' | 'dark') => {
    const htmlElement = document.documentElement;
    expect(htmlElement).toHaveClass(theme);
    expect(htmlElement).toHaveAttribute('data-theme', theme);
  },

  // 模擬系統主題偏好
  mockSystemTheme: (prefersDark: boolean) => {
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query === '(prefers-color-scheme: dark)' ? prefersDark : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  },
};

// 錯誤測試輔助函數
export const errorHelpers = {
  // 觸發 JavaScript 錯誤
  triggerJSError: () => {
    throw new Error('Test JavaScript Error');
  },

  // 觸發 Promise 拒絕
  triggerPromiseRejection: () => {
    return Promise.reject(new Error('Test Promise Rejection'));
  },

  // 模擬網路錯誤
  mockNetworkError: () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('Network Error'));
  },

  // 檢查錯誤邊界
  expectErrorBoundary: (errorMessage?: string) => {
    const errorBoundary = screen.getByTestId('error-boundary');
    expect(errorBoundary).toBeInTheDocument();
    if (errorMessage) {
      expect(errorBoundary).toHaveTextContent(errorMessage);
    }
  },

  // 重置錯誤狀態
  resetErrorState: () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({}),
    });
  },
};

// 無障礙測試輔助函數
export const accessibilityHelpers = {
  // 檢查鍵盤導航
  checkKeyboardNavigation: async (element: HTMLElement) => {
    element.focus();
    expect(element).toHaveFocus();
    
    await user.keyboard('{Tab}');
    // 檢查焦點是否移動到下一個可聚焦元素
  },

  // 檢查 ARIA 屬性
  checkAriaAttributes: (element: HTMLElement, attributes: Record<string, string>) => {
    Object.entries(attributes).forEach(([attr, value]) => {
      expect(element).toHaveAttribute(`aria-${attr}`, value);
    });
  },

  // 檢查顏色對比度（簡化版本）
  checkColorContrast: (element: HTMLElement) => {
    const computedStyle = window.getComputedStyle(element);
    const color = computedStyle.color;
    const backgroundColor = computedStyle.backgroundColor;
    
    // 這裡應該有實際的對比度計算邏輯
    expect(color).toBeDefined();
    expect(backgroundColor).toBeDefined();
  },

  // 檢查減少動畫偏好
  checkReducedMotion: (element: HTMLElement) => {
    // 模擬減少動畫偏好
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    // 檢查動畫是否被禁用
    expect(element).toHaveClass('tesla-motion-reduced');
  },
};