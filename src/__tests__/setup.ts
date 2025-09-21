/**
 * Jest 測試環境設定
 * 
 * 配置 Tesla 設計系統的測試環境
 */

import '@testing-library/jest-dom';
import { configure } from '@testing-library/react';
import { vi } from 'vitest';

// 配置 Testing Library
configure({
  testIdAttribute: 'data-testid',
  asyncUtilTimeout: 5000,
});

// Mock IntersectionObserver
global.IntersectionObserver = vi.fn().mockImplementation((callback) => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
  root: null,
  rootMargin: '',
  thresholds: [],
}));

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation((callback) => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock navigator.hardwareConcurrency
Object.defineProperty(navigator, 'hardwareConcurrency', {
  writable: true,
  value: 4,
});

// Mock navigator.connection
Object.defineProperty(navigator, 'connection', {
  writable: true,
  value: {
    effectiveType: '4g',
    downlink: 10,
    rtt: 100,
  },
});

// Mock performance.memory
Object.defineProperty(performance, 'memory', {
  writable: true,
  value: {
    usedJSHeapSize: 50000000,
    totalJSHeapSize: 100000000,
    jsHeapSizeLimit: 2000000000,
  },
});

// Mock requestAnimationFrame
global.requestAnimationFrame = vi.fn((callback) => {
  return setTimeout(callback, 16);
});

global.cancelAnimationFrame = vi.fn((id) => {
  clearTimeout(id);
});

// Mock Web Animations API
Element.prototype.animate = vi.fn().mockImplementation(() => ({
  finished: Promise.resolve(),
  cancel: vi.fn(),
  pause: vi.fn(),
  play: vi.fn(),
  reverse: vi.fn(),
  finish: vi.fn(),
  currentTime: 0,
  playbackRate: 1,
  playState: 'running',
}));

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
  length: 0,
  key: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Mock sessionStorage
const sessionStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
  length: 0,
  key: vi.fn(),
};

Object.defineProperty(window, 'sessionStorage', {
  value: sessionStorageMock,
});

// Mock fetch
global.fetch = vi.fn();

// Mock console methods for cleaner test output
const originalConsoleError = console.error;
const originalConsoleWarn = console.warn;

console.error = vi.fn((message, ...args) => {
  // Only show React warnings and errors we want to see
  if (
    typeof message === 'string' &&
    (message.includes('Warning:') || message.includes('Error:'))
  ) {
    originalConsoleError(message, ...args);
  }
});

console.warn = vi.fn((message, ...args) => {
  // Only show warnings we want to see
  if (typeof message === 'string' && message.includes('Warning:')) {
    originalConsoleWarn(message, ...args);
  }
});

// Tesla 測試工具函數
export const teslaTestUtils = {
  // 等待動畫完成
  waitForAnimation: (duration = 1000) =>
    new Promise((resolve) => setTimeout(resolve, duration)),

  // 模擬設備性能
  mockDevicePerformance: (performance: 'high' | 'normal' | 'low') => {
    const configs = {
      high: { hardwareConcurrency: 8, effectiveType: '4g', memory: 50000000 },
      normal: { hardwareConcurrency: 4, effectiveType: '4g', memory: 100000000 },
      low: { hardwareConcurrency: 2, effectiveType: '3g', memory: 200000000 },
    };

    const config = configs[performance];
    
    Object.defineProperty(navigator, 'hardwareConcurrency', {
      value: config.hardwareConcurrency,
    });
    
    Object.defineProperty(navigator, 'connection', {
      value: { effectiveType: config.effectiveType },
    });
    
    Object.defineProperty(performance, 'memory', {
      value: { usedJSHeapSize: config.memory },
    });
  },

  // 模擬主題
  mockTheme: (theme: 'light' | 'dark' | 'system') => {
    const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    
    document.documentElement.className = isDark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
  },

  // 模擬減少動畫偏好
  mockReducedMotion: (reduced = true) => {
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)' ? reduced : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  },

  // 模擬網路狀態
  mockNetworkStatus: (online = true) => {
    Object.defineProperty(navigator, 'onLine', {
      writable: true,
      value: online,
    });
  },

  // 清理所有 mock
  cleanup: () => {
    vi.clearAllMocks();
    localStorageMock.clear();
    sessionStorageMock.clear();
    document.documentElement.className = '';
    document.documentElement.removeAttribute('data-theme');
  },
};