/**
 * Vitest 配置文件
 * 
 * Tesla 設計系統測試配置
 */

import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    // 測試環境
    environment: 'jsdom',
    
    // 全局設定檔案
    setupFiles: ['./src/__tests__/setup.ts'],
    
    // 包含的測試檔案
    include: [
      'src/**/*.{test,spec}.{js,ts,jsx,tsx}',
      'src/__tests__/**/*.{test,spec}.{js,ts,jsx,tsx}',
    ],
    
    // 排除的檔案
    exclude: [
      'node_modules',
      'dist',
      '.next',
      'coverage',
      'src/__tests__/setup.ts',
      'src/__tests__/utils/**',
    ],
    
    // 測試覆蓋率設定
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      reportsDirectory: './coverage',
      exclude: [
        'node_modules',
        'dist',
        '.next',
        'coverage',
        'src/__tests__/**',
        'src/**/*.d.ts',
        'src/**/*.config.{js,ts}',
        'src/**/index.{js,ts}',
        '**/*.stories.{js,ts,jsx,tsx}',
        '**/*.config.{js,ts}',
        '**/vite.config.{js,ts}',
        '**/vitest.config.{js,ts}',
        'tailwind.config.js',
        'postcss.config.js',
        'next.config.js',
      ],
      thresholds: {
        global: {
          branches: 80,
          functions: 85,
          lines: 85,
          statements: 85,
        },
        // Tesla 核心組件更高的覆蓋率要求
        'src/components/ui/Tesla*.{ts,tsx}': {
          branches: 90,
          functions: 95,
          lines: 95,
          statements: 95,
        },
        'src/hooks/use-tesla-*.{ts,tsx}': {
          branches: 90,
          functions: 95,
          lines: 95,
          statements: 95,
        },
        'src/components/animations/TeslaAnimationEngine.tsx': {
          branches: 85,
          functions: 90,
          lines: 90,
          statements: 90,
        },
        'src/components/error/Tesla*.{ts,tsx}': {
          branches: 85,
          functions: 90,
          lines: 90,
          statements: 90,
        },
        'src/components/loading/Tesla*.{ts,tsx}': {
          branches: 85,
          functions: 90,
          lines: 90,
          statements: 90,
        },
      },
    },
    
    // 測試超時設定
    testTimeout: 10000,
    hookTimeout: 10000,
    
    // 並行測試
    pool: 'threads',
    poolOptions: {
      threads: {
        singleThread: false,
        minThreads: 1,
        maxThreads: 4,
      },
    },
    
    // 全域變數
    globals: true,
    
    // 監聽模式配置
    watch: {
      include: [
        'src/**/*.{js,ts,jsx,tsx}',
      ],
      exclude: [
        'node_modules',
        'dist',
        '.next',
        'coverage',
      ],
    },
    
    // 報告器
    reporter: ['verbose', 'junit', 'json'],
    outputFile: {
      junit: './test-results/junit.xml',
      json: './test-results/results.json',
    },
    
    // 模擬配置
    mockReset: true,
    clearMocks: true,
    restoreMocks: true,
    
    // 測試隔離
    isolate: true,
    
    // 測試重試
    retry: 2,
    
    // 性能閾值
    slowTestThreshold: 1000,
    
    // 自定義匹配器
    expect: {
      // 可以在這裡添加自定義的 expect 擴展
    },
  },
  
  // 路徑解析
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@/components': path.resolve(__dirname, './src/components'),
      '@/hooks': path.resolve(__dirname, './src/hooks'),
      '@/lib': path.resolve(__dirname, './src/lib'),
      '@/styles': path.resolve(__dirname, './src/styles'),
      '@/utils': path.resolve(__dirname, './src/utils'),
      '@/__tests__': path.resolve(__dirname, './src/__tests__'),
    },
  },
  
  // 定義全域變數
  define: {
    'process.env.NODE_ENV': JSON.stringify('test'),
    'process.env.NEXT_PUBLIC_APP_ENV': JSON.stringify('test'),
  },
  
  // 最佳化依賴
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      '@testing-library/react',
      '@testing-library/jest-dom',
      '@testing-library/user-event',
    ],
  },
});

// 擴展測試類型定義
declare module 'vitest' {
  export interface TestContext {
    // 可以在這裡添加自定義的測試上下文類型
  }
}

// 測試工具類型定義
declare global {
  namespace Vi {
    interface Assertion<T = any> {
      // 自定義斷言可以在這裡定義
      toBeTeslaComponent(): void;
      toHaveTeslaAnimation(): void;
      toBeAccessible(): void;
    }
  }
}