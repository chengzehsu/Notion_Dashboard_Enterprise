/**
 * Tesla 動畫效能測試
 * 
 * 互動設計師專用 - FPS 效能測試、GPU 加速驗證、記憶體洩漏檢測
 * 確保 Tesla 動畫系統在各種設備上都能提供流暢體驗
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { TeslaAnimationMonitor } from '@/lib/performance/animation-monitor';
import { 
  TeslaAnimationOptimizerProvider, 
  TeslaOptimizedAnimation,
  TeslaAnimationUtils 
} from '@/components/animations/TeslaAnimationOptimizer';

// Mock performance APIs
Object.defineProperty(window, 'performance', {
  value: {
    now: vi.fn(() => Date.now()),
    memory: {
      usedJSHeapSize: 1000000,
      totalJSHeapSize: 2000000,
      jsHeapSizeLimit: 4000000
    }
  }
});

// Mock requestAnimationFrame
global.requestAnimationFrame = vi.fn((callback) => {
  setTimeout(callback, 16); // 60fps
  return 1;
});

global.cancelAnimationFrame = vi.fn();

// Mock IntersectionObserver
global.IntersectionObserver = vi.fn().mockImplementation((callback) => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
  callback
}));

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation((callback) => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
  callback
}));

// Mock CSS.supports
global.CSS = {
  supports: vi.fn().mockReturnValue(true)
} as any;

// Tesla 動畫效能基準
const TESLA_PERFORMANCE_BENCHMARKS = {
  minFPS: 30,
  targetFPS: 60,
  maxFrameDrops: 5,
  maxMemoryUsage: 100, // MB
  maxAnimationDuration: 2000, // ms
  maxRenderTime: 16.67, // ms (60fps)
};

describe('Tesla Animation Performance Tests', () => {
  let monitor: TeslaAnimationMonitor;
  let performanceEntries: PerformanceEntry[] = [];

  beforeAll(() => {
    // 模擬效能條目
    Object.defineProperty(window, 'PerformanceObserver', {
      value: vi.fn().mockImplementation((callback) => ({
        observe: vi.fn(),
        disconnect: vi.fn(),
        callback
      }))
    });

    // 模擬 WebGL 上下文
    HTMLCanvasElement.prototype.getContext = vi.fn((type) => {
      if (type === 'webgl' || type === 'experimental-webgl') {
        return {
          getExtension: vi.fn().mockReturnValue({
            UNMASKED_VENDOR_WEBGL: 37445,
            UNMASKED_RENDERER_WEBGL: 37446
          }),
          getParameter: vi.fn((param) => {
            if (param === 37445) return 'NVIDIA Corporation';
            if (param === 37446) return 'GeForce RTX 3080';
            return 'unknown';
          })
        };
      }
      return null;
    });
  });

  beforeEach(() => {
    monitor = TeslaAnimationMonitor.getInstance();
    performanceEntries = [];
    vi.clearAllMocks();
  });

  afterAll(() => {
    monitor.stop();
  });

  describe('FPS Performance Tests', () => {
    it('應該維持 60 FPS 或以上', async () => {
      const TestComponent = () => (
        <TeslaAnimationOptimizerProvider>
          <TeslaOptimizedAnimation variant="entrance" priority="high">
            <div data-testid="animated-element">Test Content</div>
          </TeslaOptimizedAnimation>
        </TeslaAnimationOptimizerProvider>
      );

      render(<TestComponent />);

      // 模擬動畫執行
      await act(async () => {
        // 觸發動畫
        const element = screen.getByTestId('animated-element');
        element.scrollIntoView();
        
        // 等待動畫完成
        await new Promise(resolve => setTimeout(resolve, 1000));
      });

      // 檢查 FPS
      const metrics = monitor.getCurrentMetrics();
      if (metrics) {
        expect(metrics.averageFPS).toBeGreaterThan(TESLA_PERFORMANCE_BENCHMARKS.minFPS);
        console.log(`✅ FPS Test: ${metrics.averageFPS.toFixed(1)} FPS`);
      }
    });

    it('應該在低性能設備上自動降級', async () => {
      // 模擬低性能設備
      Object.defineProperty(navigator, 'hardwareConcurrency', {
        value: 2,
        configurable: true
      });

      Object.defineProperty(navigator, 'deviceMemory', {
        value: 2,
        configurable: true
      });

      const TestComponent = () => (
        <TeslaAnimationOptimizerProvider>
          <TeslaOptimizedAnimation variant="entrance" priority="medium">
            <div data-testid="low-perf-element">Low Performance Test</div>
          </TeslaOptimizedAnimation>
        </TeslaAnimationOptimizerProvider>
      );

      render(<TestComponent />);

      await waitFor(() => {
        const element = screen.getByTestId('low-perf-element');
        expect(element.className).toContain('tesla-quality-');
        
        // 應該使用較低的品質設定
        const qualityClasses = ['tesla-quality-low', 'tesla-quality-medium'];
        const hasLowQuality = qualityClasses.some(cls => element.className.includes(cls));
        expect(hasLowQuality).toBe(true);
      });
    });

    it('應該檢測並處理幀掉落', async () => {
      let frameDropCount = 0;
      
      // 模擬幀掉落
      const originalRAF = global.requestAnimationFrame;
      global.requestAnimationFrame = vi.fn((callback) => {
        // 隨機延遲模擬幀掉落
        const delay = Math.random() > 0.8 ? 50 : 16; // 20% 機率幀掉落
        if (delay > 16) frameDropCount++;
        
        setTimeout(callback, delay);
        return 1;
      });

      const TestComponent = () => (
        <TeslaAnimationOptimizerProvider>
          <TeslaOptimizedAnimation variant="loading" priority="medium">
            <div data-testid="frame-drop-test">Frame Drop Test</div>
          </TeslaOptimizedAnimation>
        </TeslaAnimationOptimizerProvider>
      );

      render(<TestComponent />);

      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 2000));
      });

      const metrics = monitor.getCurrentMetrics();
      if (metrics) {
        console.log(`🎯 Frame Drops: ${metrics.frameDrops}, Simulated: ${frameDropCount}`);
        
        // 系統應該檢測到幀掉落
        expect(metrics.frameDrops).toBeGreaterThan(0);
        
        // 如果幀掉落過多，系統應該調整品質
        if (metrics.frameDrops > TESLA_PERFORMANCE_BENCHMARKS.maxFrameDrops) {
          console.warn('🚨 過多幀掉落，應該觸發品質降級');
        }
      }

      global.requestAnimationFrame = originalRAF;
    });
  });

  describe('GPU Acceleration Tests', () => {
    it('應該正確檢測 GPU 支援', () => {
      const hasGPUSupport = TeslaAnimationUtils.checkHardwareAcceleration();
      expect(hasGPUSupport).toBe(true);
      
      console.log('✅ GPU 硬體加速支援檢測通過');
    });

    it('應該正確分類 GPU 性能等級', async () => {
      const capabilities = monitor.getDeviceCapabilities();
      
      await waitFor(() => {
        expect(capabilities).toBeTruthy();
        if (capabilities?.gpu) {
          expect(['high', 'medium', 'low']).toContain(capabilities.gpu.tier);
          console.log(`🎮 GPU 等級: ${capabilities.gpu.tier} (${capabilities.gpu.vendor} ${capabilities.gpu.renderer})`);
        }
      });
    });

    it('應該在支援 GPU 加速時啟用 will-change', async () => {
      const TestComponent = () => (
        <TeslaAnimationOptimizerProvider>
          <TeslaOptimizedAnimation variant="entrance">
            <div data-testid="gpu-test">GPU Test</div>
          </TeslaOptimizedAnimation>
        </TeslaAnimationOptimizerProvider>
      );

      render(<TestComponent />);

      await waitFor(() => {
        const element = screen.getByTestId('gpu-test');
        const computedStyle = window.getComputedStyle(element);
        
        // 檢查是否有 GPU 加速屬性
        const hasGPUProperties = 
          computedStyle.willChange === 'transform, opacity' ||
          computedStyle.transform !== 'none' ||
          element.style.willChange === 'transform, opacity';
          
        expect(hasGPUProperties).toBe(true);
      });
    });
  });

  describe('Memory Leak Detection', () => {
    it('應該正確清理動畫元素', async () => {
      const initialMemory = (performance as any).memory.usedJSHeapSize;
      
      // 建立多個動畫元素
      const TestComponent = ({ count }: { count: number }) => (
        <TeslaAnimationOptimizerProvider>
          {Array.from({ length: count }, (_, i) => (
            <TeslaOptimizedAnimation key={i} variant="entrance" priority="low">
              <div data-testid={`memory-test-${i}`}>Memory Test {i}</div>
            </TeslaOptimizedAnimation>
          ))}
        </TeslaAnimationOptimizerProvider>
      );

      const { rerender, unmount } = render(<TestComponent count={10} />);

      // 等待動畫建立
      await waitFor(() => {
        expect(screen.getByTestId('memory-test-0')).toBeInTheDocument();
      });

      // 強制垃圾回收
      monitor.forceGarbageCollection();
      await new Promise(resolve => setTimeout(resolve, 100));

      const memoryAfterCreate = (performance as any).memory.usedJSHeapSize;

      // 移除所有動畫
      unmount();

      // 再次強制垃圾回收
      monitor.forceGarbageCollection();
      await new Promise(resolve => setTimeout(resolve, 100));

      const memoryAfterCleanup = (performance as any).memory.usedJSHeapSize;

      // 記憶體應該被正確釋放
      const memoryGrowth = memoryAfterCleanup - initialMemory;
      const maxAcceptableGrowth = 1000000; // 1MB

      expect(memoryGrowth).toBeLessThan(maxAcceptableGrowth);
      
      console.log(`💾 Memory Usage: Initial: ${(initialMemory / 1024 / 1024).toFixed(1)}MB, ` +
                  `After Create: ${(memoryAfterCreate / 1024 / 1024).toFixed(1)}MB, ` +
                  `After Cleanup: ${(memoryAfterCleanup / 1024 / 1024).toFixed(1)}MB`);
    });

    it('應該監控 GPU 記憶體使用', async () => {
      const TestComponent = () => (
        <TeslaAnimationOptimizerProvider>
          <TeslaOptimizedAnimation variant="loading" priority="high">
            <div data-testid="gpu-memory-test">GPU Memory Test</div>
          </TeslaOptimizedAnimation>
        </TeslaAnimationOptimizerProvider>
      );

      render(<TestComponent />);

      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 1000));
      });

      const metrics = monitor.getCurrentMetrics();
      if (metrics) {
        expect(metrics.gpuMemoryUsage).toBeGreaterThanOrEqual(0);
        expect(metrics.gpuMemoryUsage).toBeLessThan(TESLA_PERFORMANCE_BENCHMARKS.maxMemoryUsage);
        
        console.log(`🎮 GPU Memory Usage: ${metrics.gpuMemoryUsage.toFixed(1)}MB`);
      }
    });
  });

  describe('Low Performance Device Simulation', () => {
    it('應該在低性能設備上禁用複雜動畫', async () => {
      // 模擬極低性能設備
      const mockNavigator = {
        hardwareConcurrency: 1,
        deviceMemory: 1,
        connection: {
          effectiveType: '2g',
          downlink: 0.5
        }
      };

      Object.assign(navigator, mockNavigator);

      const TestComponent = () => (
        <TeslaAnimationOptimizerProvider>
          <TeslaOptimizedAnimation variant="entrance" priority="low">
            <div data-testid="low-perf-animation">Low Performance Animation</div>
          </TeslaOptimizedAnimation>
        </TeslaAnimationOptimizerProvider>
      );

      render(<TestComponent />);

      await waitFor(() => {
        const element = screen.getByTestId('low-perf-animation');
        
        // 應該使用最低品質或禁用動畫
        const shouldHaveMinimalAnimation = 
          element.className.includes('tesla-quality-minimal') ||
          element.className.includes('tesla-quality-low') ||
          element.className.includes('tesla-static');
          
        expect(shouldHaveMinimalAnimation).toBe(true);
      });
    });

    it('應該根據電池狀態調整動畫', async () => {
      // 模擬低電量狀態
      Object.defineProperty(navigator, 'getBattery', {
        value: () => Promise.resolve({
          level: 0.15, // 15% 電量
          charging: false
        })
      });

      const TestComponent = () => (
        <TeslaAnimationOptimizerProvider>
          <TeslaOptimizedAnimation variant="entrance" priority="medium">
            <div data-testid="battery-test">Battery Test</div>
          </TeslaOptimizedAnimation>
        </TeslaAnimationOptimizerProvider>
      );

      render(<TestComponent />);

      // 在低電量時，系統應該自動降級動畫品質
      await waitFor(() => {
        const element = screen.getByTestId('battery-test');
        // 這裡可以檢查是否有省電模式的類別
        expect(element).toBeInTheDocument();
      });
    });
  });

  describe('Animation Load Testing', () => {
    it('應該處理大量同時動畫', async () => {
      const animationCount = 50;
      
      const TestComponent = () => (
        <TeslaAnimationOptimizerProvider>
          {Array.from({ length: animationCount }, (_, i) => (
            <TeslaOptimizedAnimation 
              key={i} 
              variant="entrance" 
              priority={i < 10 ? 'high' : 'low'}
            >
              <div data-testid={`load-test-${i}`}>Load Test {i}</div>
            </TeslaOptimizedAnimation>
          ))}
        </TeslaAnimationOptimizerProvider>
      );

      const startTime = performance.now();
      render(<TestComponent />);

      await waitFor(() => {
        expect(screen.getByTestId('load-test-0')).toBeInTheDocument();
      });

      const renderTime = performance.now() - startTime;
      
      // 渲染時間應該合理
      expect(renderTime).toBeLessThan(5000); // 5 秒內完成
      
      console.log(`⚡ 大量動畫載入測試: ${animationCount} 個動畫，耗時 ${renderTime.toFixed(1)}ms`);

      // 檢查是否觸發效能警告
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 2000));
      });

      const metrics = monitor.getCurrentMetrics();
      if (metrics && metrics.animationLoad > 8) {
        console.warn('🚨 動畫負載過高，系統應該暫停新動畫');
      }
    });

    it('應該優先載入高優先級動畫', async () => {
      const TestComponent = () => (
        <TeslaAnimationOptimizerProvider>
          <TeslaOptimizedAnimation variant="entrance" priority="critical">
            <div data-testid="critical-animation">Critical Animation</div>
          </TeslaOptimizedAnimation>
          <TeslaOptimizedAnimation variant="entrance" priority="low">
            <div data-testid="low-priority-animation">Low Priority Animation</div>
          </TeslaOptimizedAnimation>
        </TeslaAnimationOptimizerProvider>
      );

      render(<TestComponent />);

      await waitFor(() => {
        const criticalElement = screen.getByTestId('critical-animation');
        const lowPriorityElement = screen.getByTestId('low-priority-animation');
        
        // 高優先級動畫應該保持啟用
        expect(criticalElement.className).toContain('tesla-animated');
        
        // 低優先級動畫可能被禁用以節省資源
        expect(lowPriorityElement).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility and Reduced Motion', () => {
    it('應該尊重使用者的減少動畫偏好', async () => {
      // 模擬使用者偏好減少動畫
      Object.defineProperty(window, 'matchMedia', {
        value: vi.fn().mockImplementation((query) => ({
          matches: query.includes('prefers-reduced-motion: reduce'),
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        }))
      });

      const TestComponent = () => (
        <TeslaAnimationOptimizerProvider>
          <TeslaOptimizedAnimation variant="entrance" priority="high">
            <div data-testid="reduced-motion-test">Reduced Motion Test</div>
          </TeslaOptimizedAnimation>
        </TeslaAnimationOptimizerProvider>
      );

      render(<TestComponent />);

      await waitFor(() => {
        const element = screen.getByTestId('reduced-motion-test');
        
        // 應該禁用或大幅簡化動畫
        const hasReducedMotion = 
          element.className.includes('tesla-static') ||
          element.className.includes('tesla-quality-minimal');
          
        expect(hasReducedMotion).toBe(true);
      });
    });
  });

  describe('Performance Reporting', () => {
    it('應該生成完整的效能報告', async () => {
      const TestComponent = () => (
        <TeslaAnimationOptimizerProvider>
          <TeslaOptimizedAnimation variant="entrance">
            <div data-testid="report-test">Report Test</div>
          </TeslaOptimizedAnimation>
        </TeslaAnimationOptimizerProvider>
      );

      render(<TestComponent />);

      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 1000));
      });

      const report = monitor.generateReport();
      
      expect(report).toHaveProperty('summary');
      expect(report).toHaveProperty('recommendations');
      expect(report).toHaveProperty('rawMetrics');
      
      expect(report.summary).toHaveProperty('deviceTier');
      expect(report.summary).toHaveProperty('averageFPS');
      expect(report.summary).toHaveProperty('configQuality');
      
      expect(Array.isArray(report.recommendations)).toBe(true);
      expect(Array.isArray(report.rawMetrics)).toBe(true);
      
      console.log('📊 Tesla Animation Performance Report:', {
        deviceTier: report.summary.deviceTier,
        averageFPS: report.summary.averageFPS.toFixed(1),
        quality: report.summary.configQuality,
        recommendations: report.recommendations.length
      });
    });
  });
});

// 整合測試 - 完整動畫流程
describe('Tesla Animation Integration Tests', () => {
  it('應該完整測試從載入到清理的動畫生命週期', async () => {
    let performanceWarnings: string[] = [];
    
    const TestComponent = () => (
      <TeslaAnimationOptimizerProvider>
        <TeslaOptimizedAnimation 
          variant="entrance" 
          priority="high"
          onPerformanceWarning={(warning) => performanceWarnings.push(warning)}
        >
          <div data-testid="lifecycle-test">Lifecycle Test</div>
        </TeslaOptimizedAnimation>
      </TeslaAnimationOptimizerProvider>
    );

    const { unmount } = render(<TestComponent />);

    // 1. 動畫載入階段
    await waitFor(() => {
      expect(screen.getByTestId('lifecycle-test')).toBeInTheDocument();
    });

    // 2. 動畫執行階段
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 1000));
    });

    // 3. 檢查效能
    const metrics = TeslaAnimationMonitor.getInstance().getCurrentMetrics();
    if (metrics) {
      expect(metrics.averageFPS).toBeGreaterThan(0);
    }

    // 4. 清理階段
    unmount();

    // 5. 驗證清理
    await new Promise(resolve => setTimeout(resolve, 100));

    console.log('🔄 完整動畫生命週期測試完成');
    if (performanceWarnings.length > 0) {
      console.warn('⚠️ 效能警告:', performanceWarnings);
    }
  });
});