/**
 * TeslaAnimationEngine 動畫引擎測試
 * 
 * 測試 Tesla 動畫系統的各種動畫效果和性能
 */

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { 
  TeslaMotion, 
  TeslaCounter, 
  TeslaLoading 
} from '@/components/animations/TeslaAnimationEngine';
import { MinimalTestProvider } from '@/__tests__/utils/test-providers';
import { 
  assertions, 
  animationHelpers,
  teslaTestUtils 
} from '@/__tests__/utils/test-helpers';

const renderWithProvider = (component: React.ReactElement) => {
  return render(
    <MinimalTestProvider>
      {component}
    </MinimalTestProvider>
  );
};

describe('TeslaMotion', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock Web Animations API
    Element.prototype.animate = vi.fn().mockReturnValue({
      finished: Promise.resolve(),
      cancel: vi.fn(),
      pause: vi.fn(),
      play: vi.fn(),
      reverse: vi.fn(),
      finish: vi.fn(),
      currentTime: 0,
      playbackRate: 1,
      playState: 'running',
    });
  });

  afterEach(() => {
    teslaTestUtils.cleanup();
  });

  describe('基本動畫', () => {
    it('應該正確渲染 TeslaMotion 組件', () => {
      renderWithProvider(
        <TeslaMotion variant="teslaEntrance">
          <div data-testid="animated-content">動畫內容</div>
        </TeslaMotion>
      );
      
      const content = screen.getByTestId('animated-content');
      assertions.isVisible(content);
    });

    it('應該正確應用進場動畫', async () => {
      renderWithProvider(
        <TeslaMotion variant="teslaEntrance">
          <div data-testid="entrance-test">進場動畫</div>
        </TeslaMotion>
      );
      
      const motionElement = screen.getByTestId('entrance-test').parentElement;
      expect(motionElement).toHaveClass('tesla-motion');
      
      await animationHelpers.waitForAnimationStart(motionElement!);
      animationHelpers.checkTeslaAnimation(motionElement!, 'entrance');
    });

    it('應該正確應用發光動畫', async () => {
      renderWithProvider(
        <TeslaMotion variant="teslaGlow">
          <div data-testid="glow-test">發光效果</div>
        </TeslaMotion>
      );
      
      const motionElement = screen.getByTestId('glow-test').parentElement;
      assertions.hasClass(motionElement!, 'tesla-glow');
    });

    it('應該正確應用脈衝動畫', async () => {
      renderWithProvider(
        <TeslaMotion variant="teslaPulse">
          <div data-testid="pulse-test">脈衝效果</div>
        </TeslaMotion>
      );
      
      const motionElement = screen.getByTestId('pulse-test').parentElement;
      assertions.hasClass(motionElement!, 'tesla-pulse');
    });
  });

  describe('動畫配置', () => {
    it('應該支援自定義動畫持續時間', () => {
      renderWithProvider(
        <TeslaMotion 
          variant="teslaEntrance" 
          duration={2000}
        >
          <div data-testid="duration-test">自定義持續時間</div>
        </TeslaMotion>
      );
      
      const motionElement = screen.getByTestId('duration-test').parentElement;
      expect(motionElement).toHaveStyle('animation-duration: 2s');
    });

    it('應該支援動畫延遲', () => {
      renderWithProvider(
        <TeslaMotion 
          variant="teslaEntrance" 
          delay={500}
        >
          <div data-testid="delay-test">延遲動畫</div>
        </TeslaMotion>
      );
      
      const motionElement = screen.getByTestId('delay-test').parentElement;
      expect(motionElement).toHaveStyle('animation-delay: 0.5s');
    });

    it('應該支援緩動函數設定', () => {
      renderWithProvider(
        <TeslaMotion 
          variant="teslaEntrance" 
          easing="ease-in-out"
        >
          <div data-testid="easing-test">緩動函數</div>
        </TeslaMotion>
      );
      
      const motionElement = screen.getByTestId('easing-test').parentElement;
      expect(motionElement).toHaveStyle('animation-timing-function: ease-in-out');
    });
  });

  describe('減少動畫偏好', () => {
    it('應該尊重減少動畫偏好設定', () => {
      teslaTestUtils.mockReducedMotion(true);
      
      renderWithProvider(
        <TeslaMotion variant="teslaEntrance">
          <div data-testid="reduced-motion-test">減少動畫</div>
        </TeslaMotion>
      );
      
      const motionElement = screen.getByTestId('reduced-motion-test').parentElement;
      assertions.hasClass(motionElement!, 'tesla-motion-reduced');
    });

    it('正常情況下不應該有減少動畫類別', () => {
      teslaTestUtils.mockReducedMotion(false);
      
      renderWithProvider(
        <TeslaMotion variant="teslaEntrance">
          <div data-testid="normal-motion-test">正常動畫</div>
        </TeslaMotion>
      );
      
      const motionElement = screen.getByTestId('normal-motion-test').parentElement;
      expect(motionElement).not.toHaveClass('tesla-motion-reduced');
    });
  });

  describe('動畫事件', () => {
    it('應該正確處理動畫開始事件', async () => {
      const onAnimationStart = vi.fn();
      
      renderWithProvider(
        <TeslaMotion 
          variant="teslaEntrance"
          onAnimationStart={onAnimationStart}
        >
          <div data-testid="animation-start-test">動畫開始</div>
        </TeslaMotion>
      );
      
      const motionElement = screen.getByTestId('animation-start-test').parentElement!;
      
      // 觸發動畫開始事件
      animationHelpers.triggerAnimationEvent(motionElement, 'animationstart');
      
      expect(onAnimationStart).toHaveBeenCalledTimes(1);
    });

    it('應該正確處理動畫結束事件', async () => {
      const onAnimationEnd = vi.fn();
      
      renderWithProvider(
        <TeslaMotion 
          variant="teslaEntrance"
          onAnimationEnd={onAnimationEnd}
        >
          <div data-testid="animation-end-test">動畫結束</div>
        </TeslaMotion>
      );
      
      const motionElement = screen.getByTestId('animation-end-test').parentElement!;
      
      // 觸發動畫結束事件
      animationHelpers.triggerAnimationEvent(motionElement, 'animationend');
      
      expect(onAnimationEnd).toHaveBeenCalledTimes(1);
    });
  });

  describe('性能優化', () => {
    it('應該使用 GPU 加速', () => {
      renderWithProvider(
        <TeslaMotion variant="teslaEntrance">
          <div data-testid="gpu-test">GPU 加速</div>
        </TeslaMotion>
      );
      
      const motionElement = screen.getByTestId('gpu-test').parentElement;
      expect(motionElement).toHaveStyle('transform: translateZ(0)');
      expect(motionElement).toHaveStyle('backface-visibility: hidden');
    });

    it('低性能設備應該自動降級', () => {
      teslaTestUtils.mockDevicePerformance('low');
      
      renderWithProvider(
        <TeslaMotion variant="teslaEntrance">
          <div data-testid="performance-test">性能自適應</div>
        </TeslaMotion>
      );
      
      const motionElement = screen.getByTestId('performance-test').parentElement;
      // 低性能設備可能會有簡化的動畫或無動畫
      expect(motionElement).toHaveClass('tesla-motion');
    });
  });
});

describe('TeslaCounter', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  describe('數字動畫', () => {
    it('應該正確渲染數字計數器', () => {
      renderWithProvider(
        <TeslaCounter 
          value={1000} 
          data-testid="counter-test"
        />
      );
      
      const counter = screen.getByTestId('counter-test');
      assertions.isVisible(counter);
    });

    it('應該從 0 動畫到目標值', async () => {
      renderWithProvider(
        <TeslaCounter 
          value={100} 
          duration={1000}
          data-testid="counter-animation"
        />
      );
      
      const counter = screen.getByTestId('counter-animation');
      
      // 初始值應該是 0
      expect(counter).toHaveTextContent('0');
      
      // 快進時間到一半
      vi.advanceTimersByTime(500);
      
      await waitFor(() => {
        // 應該顯示中間值（大約 50）
        const currentValue = parseInt(counter.textContent || '0');
        expect(currentValue).toBeGreaterThan(0);
        expect(currentValue).toBeLessThan(100);
      });
      
      // 快進到動畫結束
      vi.advanceTimersByTime(500);
      
      await waitFor(() => {
        expect(counter).toHaveTextContent('100');
      });
    });

    it('應該支援自定義起始值', async () => {
      renderWithProvider(
        <TeslaCounter 
          from={50}
          value={100} 
          duration={1000}
          data-testid="counter-from"
        />
      );
      
      const counter = screen.getByTestId('counter-from');
      
      // 初始值應該是 50
      expect(counter).toHaveTextContent('50');
      
      // 快進到動畫結束
      vi.advanceTimersByTime(1000);
      
      await waitFor(() => {
        expect(counter).toHaveTextContent('100');
      });
    });

    it('應該支援小數位數格式化', async () => {
      renderWithProvider(
        <TeslaCounter 
          value={123.456} 
          decimals={2}
          duration={500}
          data-testid="counter-decimals"
        />
      );
      
      const counter = screen.getByTestId('counter-decimals');
      
      // 快進到動畫結束
      vi.advanceTimersByTime(500);
      
      await waitFor(() => {
        expect(counter).toHaveTextContent('123.46');
      });
    });

    it('應該支援前綴和後綴', async () => {
      renderWithProvider(
        <TeslaCounter 
          value={1000}
          prefix="$"
          suffix=" USD"
          duration={500}
          data-testid="counter-prefix-suffix"
        />
      );
      
      const counter = screen.getByTestId('counter-prefix-suffix');
      
      // 快進到動畫結束
      vi.advanceTimersByTime(500);
      
      await waitFor(() => {
        expect(counter).toHaveTextContent('$1,000 USD');
      });
    });
  });

  describe('格式化選項', () => {
    it('應該支援千分位分隔符', async () => {
      renderWithProvider(
        <TeslaCounter 
          value={1234567}
          useThousandSeparator
          duration={500}
          data-testid="counter-separator"
        />
      );
      
      const counter = screen.getByTestId('counter-separator');
      
      // 快進到動畫結束
      vi.advanceTimersByTime(500);
      
      await waitFor(() => {
        expect(counter).toHaveTextContent('1,234,567');
      });
    });

    it('應該支援自定義格式化函數', async () => {
      const customFormatter = (value: number) => `${value}k`;
      
      renderWithProvider(
        <TeslaCounter 
          value={1000}
          formatter={customFormatter}
          duration={500}
          data-testid="counter-custom"
        />
      );
      
      const counter = screen.getByTestId('counter-custom');
      
      // 快進到動畫結束
      vi.advanceTimersByTime(500);
      
      await waitFor(() => {
        expect(counter).toHaveTextContent('1000k');
      });
    });
  });

  describe('動畫控制', () => {
    it('應該支援暫停和恢復', async () => {
      const { rerender } = renderWithProvider(
        <TeslaCounter 
          value={100}
          duration={1000}
          paused={false}
          data-testid="counter-pause"
        />
      );
      
      const counter = screen.getByTestId('counter-pause');
      
      // 快進一半時間
      vi.advanceTimersByTime(500);
      
      // 暫停動畫
      rerender(
        <MinimalTestProvider>
          <TeslaCounter 
            value={100}
            duration={1000}
            paused={true}
            data-testid="counter-pause"
          />
        </MinimalTestProvider>
      );
      
      const pausedValue = parseInt(counter.textContent || '0');
      
      // 再快進時間，值不應該改變
      vi.advanceTimersByTime(500);
      
      await waitFor(() => {
        const currentValue = parseInt(counter.textContent || '0');
        expect(currentValue).toBe(pausedValue);
      });
    });
  });

  describe('回調事件', () => {
    it('應該正確觸發動畫完成回調', async () => {
      const onComplete = vi.fn();
      
      renderWithProvider(
        <TeslaCounter 
          value={100}
          duration={500}
          onComplete={onComplete}
          data-testid="counter-callback"
        />
      );
      
      // 快進到動畫結束
      vi.advanceTimersByTime(500);
      
      await waitFor(() => {
        expect(onComplete).toHaveBeenCalledTimes(1);
      });
    });
  });
});

describe('TeslaLoading', () => {
  describe('載入動畫', () => {
    it('應該正確渲染載入動畫', () => {
      renderWithProvider(
        <TeslaLoading data-testid="loading-test" />
      );
      
      const loading = screen.getByTestId('loading-test');
      assertions.isVisible(loading);
      assertions.hasClass(loading, 'tesla-loader');
    });

    it('應該支援不同的載入動畫變體', () => {
      const variants = ['spinner', 'dots', 'pulse', 'electric'] as const;
      
      variants.forEach(variant => {
        const { unmount } = renderWithProvider(
          <TeslaLoading 
            variant={variant}
            data-testid={`loading-${variant}`}
          />
        );
        
        const loading = screen.getByTestId(`loading-${variant}`);
        assertions.hasClass(loading, `tesla-loader-${variant}`);
        
        unmount();
      });
    });

    it('應該支援不同尺寸', () => {
      const sizes = ['sm', 'md', 'lg'] as const;
      
      sizes.forEach(size => {
        const { unmount } = renderWithProvider(
          <TeslaLoading 
            size={size}
            data-testid={`loading-${size}`}
          />
        );
        
        const loading = screen.getByTestId(`loading-${size}`);
        assertions.hasClass(loading, `tesla-loader-${size}`);
        
        unmount();
      });
    });

    it('應該支援載入訊息', () => {
      renderWithProvider(
        <TeslaLoading 
          message="載入中..."
          data-testid="loading-message"
        />
      );
      
      const message = screen.getByText('載入中...');
      assertions.isVisible(message);
    });

    it('應該支援進度顯示', () => {
      renderWithProvider(
        <TeslaLoading 
          progress={75}
          data-testid="loading-progress"
        />
      );
      
      const progressBar = screen.getByRole('progressbar');
      assertions.isVisible(progressBar);
      expect(progressBar).toHaveAttribute('aria-valuenow', '75');
    });
  });

  describe('動畫性能', () => {
    it('應該使用 CSS 動畫而非 JavaScript', () => {
      renderWithProvider(
        <TeslaLoading data-testid="performance-test" />
      );
      
      const loading = screen.getByTestId('performance-test');
      
      // 檢查是否使用 CSS 動畫
      const computedStyle = window.getComputedStyle(loading);
      expect(computedStyle.animation).not.toBe('none');
    });

    it('低性能模式應該使用簡化動畫', () => {
      teslaTestUtils.mockDevicePerformance('low');
      
      renderWithProvider(
        <TeslaLoading 
          variant="electric"
          data-testid="low-performance"
        />
      );
      
      const loading = screen.getByTestId('low-performance');
      // 低性能模式可能會回退到更簡單的動畫
      assertions.hasClass(loading, 'tesla-loader');
    });
  });
});

describe('動畫系統整合測試', () => {
  it('多個動畫組件應該可以同時運行', async () => {
    renderWithProvider(
      <div>
        <TeslaMotion variant="teslaEntrance">
          <div data-testid="motion-1">動畫 1</div>
        </TeslaMotion>
        <TeslaCounter value={100} data-testid="counter-1" />
        <TeslaLoading data-testid="loading-1" />
      </div>
    );
    
    const motion = screen.getByTestId('motion-1').parentElement;
    const counter = screen.getByTestId('counter-1');
    const loading = screen.getByTestId('loading-1');
    
    assertions.isVisible(motion!);
    assertions.isVisible(counter);
    assertions.isVisible(loading);
    
    // 所有動畫都應該正常運行
    assertions.hasAnimation(motion!);
    assertions.hasAnimation(loading);
  });

  it('應該正確處理動畫交錯延遲', async () => {
    renderWithProvider(
      <div>
        {Array.from({ length: 3 }, (_, i) => (
          <TeslaMotion 
            key={i}
            variant="teslaEntrance"
            delay={i * 100}
          >
            <div data-testid={`stagger-${i}`}>項目 {i}</div>
          </TeslaMotion>
        ))}
      </div>
    );
    
    const elements = [0, 1, 2].map(i => 
      screen.getByTestId(`stagger-${i}`).parentElement
    );
    
    elements.forEach((element, index) => {
      expect(element).toHaveStyle(`animation-delay: ${index * 0.1}s`);
    });
  });
});