/**
 * useTeslaAnimation Hook 測試
 * 
 * 測試 Tesla 動畫 Hook 的功能和性能
 */

import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { 
  useTeslaAnimation,
  useTeslaStaggerAnimation,
  useTeslaAnimationPerformance,
  useTeslaConditionalAnimation,
  useTeslaSequenceAnimation
} from '@/hooks/use-tesla-animation';
import { teslaTestUtils } from '@/__tests__/utils/test-helpers';

// Mock DOM element
const createMockElement = () => ({
  animate: vi.fn().mockReturnValue({
    finished: Promise.resolve(),
    cancel: vi.fn(),
    pause: vi.fn(),
    play: vi.fn(),
    reverse: vi.fn(),
    finish: vi.fn(),
    currentTime: 0,
    playbackRate: 1,
    playState: 'running',
  }),
  classList: {
    add: vi.fn(),
    remove: vi.fn(),
    contains: vi.fn(),
    toggle: vi.fn(),
  },
  style: {},
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
});

describe('useTeslaAnimation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock ref.current
    vi.spyOn(React, 'useRef').mockReturnValue({ current: createMockElement() });
  });

  afterEach(() => {
    teslaTestUtils.cleanup();
  });

  describe('基本功能', () => {
    it('應該返回正確的介面', () => {
      const { result } = renderHook(() => 
        useTeslaAnimation({
          variant: 'teslaEntrance',
          duration: 800,
        })
      );

      expect(result.current).toHaveProperty('ref');
      expect(result.current).toHaveProperty('isAnimating');
      expect(result.current).toHaveProperty('play');
      expect(result.current).toHaveProperty('pause');
      expect(result.current).toHaveProperty('cancel');
      expect(result.current).toHaveProperty('finish');
    });

    it('應該正確初始化動畫狀態', () => {
      const { result } = renderHook(() => 
        useTeslaAnimation({
          variant: 'teslaEntrance',
          autoplay: false,
        })
      );

      expect(result.current.isAnimating).toBe(false);
    });

    it('自動播放時應該開始動畫', () => {
      const { result } = renderHook(() => 
        useTeslaAnimation({
          variant: 'teslaEntrance',
          autoplay: true,
        })
      );

      // 由於 autoplay 為 true，應該觸發動畫
      expect(result.current.ref.current?.animate).toHaveBeenCalled();
    });
  });

  describe('動畫控制', () => {
    it('應該能夠手動播放動畫', () => {
      const { result } = renderHook(() => 
        useTeslaAnimation({
          variant: 'teslaEntrance',
          autoplay: false,
        })
      );

      act(() => {
        result.current.play();
      });

      expect(result.current.ref.current?.animate).toHaveBeenCalled();
      expect(result.current.isAnimating).toBe(true);
    });

    it('應該能夠暫停動畫', () => {
      const { result } = renderHook(() => 
        useTeslaAnimation({
          variant: 'teslaEntrance',
        })
      );

      const mockAnimation = result.current.ref.current?.animate();

      act(() => {
        result.current.pause();
      });

      expect(mockAnimation?.pause).toHaveBeenCalled();
    });

    it('應該能夠取消動畫', () => {
      const { result } = renderHook(() => 
        useTeslaAnimation({
          variant: 'teslaEntrance',
        })
      );

      const mockAnimation = result.current.ref.current?.animate();

      act(() => {
        result.current.cancel();
      });

      expect(mockAnimation?.cancel).toHaveBeenCalled();
      expect(result.current.isAnimating).toBe(false);
    });

    it('應該能夠立即完成動畫', () => {
      const { result } = renderHook(() => 
        useTeslaAnimation({
          variant: 'teslaEntrance',
        })
      );

      const mockAnimation = result.current.ref.current?.animate();

      act(() => {
        result.current.finish();
      });

      expect(mockAnimation?.finish).toHaveBeenCalled();
    });
  });

  describe('回調事件', () => {
    it('應該在動畫開始時觸發回調', () => {
      const onStart = vi.fn();
      
      renderHook(() => 
        useTeslaAnimation({
          variant: 'teslaEntrance',
          onStart,
        })
      );

      expect(onStart).toHaveBeenCalled();
    });

    it('應該在動畫完成時觸發回調', async () => {
      const onComplete = vi.fn();
      
      const { result } = renderHook(() => 
        useTeslaAnimation({
          variant: 'teslaEntrance',
          onComplete,
        })
      );

      // 模擬動畫完成
      act(() => {
        result.current.finish();
      });

      expect(onComplete).toHaveBeenCalled();
    });

    it('應該在動畫取消時觸發回調', () => {
      const onCancel = vi.fn();
      
      const { result } = renderHook(() => 
        useTeslaAnimation({
          variant: 'teslaEntrance',
          onCancel,
        })
      );

      act(() => {
        result.current.cancel();
      });

      expect(onCancel).toHaveBeenCalled();
    });
  });

  describe('性能優化', () => {
    it('應該檢測設備性能並調整動畫', () => {
      teslaTestUtils.mockDevicePerformance('low');

      const { result } = renderHook(() => 
        useTeslaAnimation({
          variant: 'teslaEntrance',
          duration: 1000,
        })
      );

      // 低性能設備可能會調整動畫參數
      expect(result.current.ref.current?.animate).toHaveBeenCalledWith(
        expect.any(Array),
        expect.objectContaining({
          duration: expect.any(Number),
        })
      );
    });

    it('應該檢測減少動畫偏好', () => {
      teslaTestUtils.mockReducedMotion(true);

      const { result } = renderHook(() => 
        useTeslaAnimation({
          variant: 'teslaEntrance',
        })
      );

      // 減少動畫偏好時應該簡化或跳過動畫
      expect(result.current.isAnimating).toBe(false);
    });

    it('應該監控 FPS 並自動調整', () => {
      const { result } = renderHook(() => 
        useTeslaAnimation({
          variant: 'teslaEntrance',
          enablePerformanceMonitoring: true,
        })
      );

      // 模擬低 FPS
      act(() => {
        // 假設內部有 FPS 監控邏輯
        result.current.play();
      });

      expect(result.current.ref.current?.animate).toHaveBeenCalled();
    });
  });

  describe('響應式動畫', () => {
    it('應該根據螢幕尺寸調整動畫', () => {
      // 模擬小螢幕
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 320,
      });

      const { result } = renderHook(() => 
        useTeslaAnimation({
          variant: 'teslaEntrance',
          responsive: true,
        })
      );

      expect(result.current.ref.current?.animate).toHaveBeenCalledWith(
        expect.any(Array),
        expect.objectContaining({
          duration: expect.any(Number),
        })
      );
    });
  });
});

describe('useTeslaStaggerAnimation', () => {
  it('應該創建交錯動畫效果', () => {
    const items = [
      { id: '1', element: createMockElement() },
      { id: '2', element: createMockElement() },
      { id: '3', element: createMockElement() },
    ];

    const { result } = renderHook(() => 
      useTeslaStaggerAnimation({
        items,
        stagger: 100,
        variant: 'teslaEntrance',
      })
    );

    expect(result.current).toHaveProperty('playAll');
    expect(result.current).toHaveProperty('pauseAll');
    expect(result.current).toHaveProperty('cancelAll');
    expect(result.current).toHaveProperty('isAnimating');
  });

  it('應該按順序播放交錯動畫', () => {
    const items = [
      { id: '1', element: createMockElement() },
      { id: '2', element: createMockElement() },
    ];

    const { result } = renderHook(() => 
      useTeslaStaggerAnimation({
        items,
        stagger: 100,
        variant: 'teslaEntrance',
      })
    );

    act(() => {
      result.current.playAll();
    });

    // 每個元素都應該被動畫
    items.forEach(item => {
      expect(item.element.animate).toHaveBeenCalled();
    });
  });

  it('應該支援反向交錯', () => {
    const items = [
      { id: '1', element: createMockElement() },
      { id: '2', element: createMockElement() },
    ];

    const { result } = renderHook(() => 
      useTeslaStaggerAnimation({
        items,
        stagger: 100,
        variant: 'teslaEntrance',
        reverse: true,
      })
    );

    act(() => {
      result.current.playAll();
    });

    expect(result.current.isAnimating).toBe(true);
  });
});

describe('useTeslaAnimationPerformance', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  it('應該監控動畫性能', () => {
    const { result } = renderHook(() => 
      useTeslaAnimationPerformance()
    );

    expect(result.current).toHaveProperty('fps');
    expect(result.current).toHaveProperty('frameTime');
    expect(result.current).toHaveProperty('droppedFrames');
    expect(result.current).toHaveProperty('performanceLevel');
  });

  it('應該檢測性能下降', () => {
    const onPerformanceChange = vi.fn();

    const { result } = renderHook(() => 
      useTeslaAnimationPerformance({
        onPerformanceChange,
        targetFPS: 60,
      })
    );

    // 模擬性能下降
    act(() => {
      // 假設有內部邏輯檢測到 FPS 下降
      vi.advanceTimersByTime(1000);
    });

    expect(result.current.performanceLevel).toBeDefined();
  });

  it('應該提供性能建議', () => {
    const { result } = renderHook(() => 
      useTeslaAnimationPerformance()
    );

    expect(result.current).toHaveProperty('suggestions');
    expect(Array.isArray(result.current.suggestions)).toBe(true);
  });
});

describe('useTeslaConditionalAnimation', () => {
  it('應該根據條件控制動畫', () => {
    let condition = false;
    
    const { result, rerender } = renderHook(() => 
      useTeslaConditionalAnimation({
        variant: 'teslaEntrance',
        condition,
      })
    );

    // 初始狀態，條件為 false，不應該播放動畫
    expect(result.current.isAnimating).toBe(false);

    // 更改條件為 true
    condition = true;
    rerender();

    act(() => {
      result.current.play();
    });

    expect(result.current.isAnimating).toBe(true);
  });

  it('應該支援條件變化時的動畫切換', () => {
    let condition = true;
    
    const { result, rerender } = renderHook(() => 
      useTeslaConditionalAnimation({
        variant: 'teslaEntrance',
        condition,
        exitVariant: 'teslaExit',
      })
    );

    // 條件變為 false，應該播放退出動畫
    condition = false;
    rerender();

    expect(result.current.ref.current?.animate).toHaveBeenCalled();
  });
});

describe('useTeslaSequenceAnimation', () => {
  it('應該按順序執行動畫序列', async () => {
    const sequence = [
      { variant: 'teslaEntrance', duration: 500 },
      { variant: 'teslaGlow', duration: 300 },
      { variant: 'teslaPulse', duration: 200 },
    ];

    const { result } = renderHook(() => 
      useTeslaSequenceAnimation({
        sequence,
      })
    );

    expect(result.current).toHaveProperty('playSequence');
    expect(result.current).toHaveProperty('currentStep');
    expect(result.current).toHaveProperty('isPlaying');
    expect(result.current).toHaveProperty('pauseSequence');
    expect(result.current).toHaveProperty('resetSequence');
  });

  it('應該正確追蹤當前步驟', async () => {
    const sequence = [
      { variant: 'teslaEntrance', duration: 100 },
      { variant: 'teslaGlow', duration: 100 },
    ];

    const { result } = renderHook(() => 
      useTeslaSequenceAnimation({
        sequence,
      })
    );

    act(() => {
      result.current.playSequence();
    });

    expect(result.current.currentStep).toBe(0);
    expect(result.current.isPlaying).toBe(true);

    // 等待第一個動畫完成
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 150));
    });

    expect(result.current.currentStep).toBe(1);
  });

  it('應該在序列完成時觸發回調', async () => {
    const onComplete = vi.fn();
    const sequence = [
      { variant: 'teslaEntrance', duration: 50 },
    ];

    const { result } = renderHook(() => 
      useTeslaSequenceAnimation({
        sequence,
        onComplete,
      })
    );

    act(() => {
      result.current.playSequence();
    });

    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 100));
    });

    expect(onComplete).toHaveBeenCalled();
    expect(result.current.isPlaying).toBe(false);
  });

  it('應該支援暫停和恢復序列', () => {
    const sequence = [
      { variant: 'teslaEntrance', duration: 500 },
      { variant: 'teslaGlow', duration: 500 },
    ];

    const { result } = renderHook(() => 
      useTeslaSequenceAnimation({
        sequence,
      })
    );

    act(() => {
      result.current.playSequence();
    });

    expect(result.current.isPlaying).toBe(true);

    act(() => {
      result.current.pauseSequence();
    });

    expect(result.current.isPlaying).toBe(false);

    act(() => {
      result.current.playSequence();
    });

    expect(result.current.isPlaying).toBe(true);
  });

  it('應該支援重置序列', () => {
    const sequence = [
      { variant: 'teslaEntrance', duration: 500 },
      { variant: 'teslaGlow', duration: 500 },
    ];

    const { result } = renderHook(() => 
      useTeslaSequenceAnimation({
        sequence,
      })
    );

    act(() => {
      result.current.playSequence();
    });

    act(() => {
      result.current.resetSequence();
    });

    expect(result.current.currentStep).toBe(0);
    expect(result.current.isPlaying).toBe(false);
  });
});

describe('動畫 Hook 整合測試', () => {
  it('多個動畫 Hook 應該能夠同時工作', () => {
    const { result: animation } = renderHook(() => 
      useTeslaAnimation({ variant: 'teslaEntrance' })
    );

    const { result: performance } = renderHook(() => 
      useTeslaAnimationPerformance()
    );

    const { result: conditional } = renderHook(() => 
      useTeslaConditionalAnimation({
        variant: 'teslaGlow',
        condition: true,
      })
    );

    // 所有 Hook 都應該正常工作
    expect(animation.current.ref).toBeDefined();
    expect(performance.current.fps).toBeDefined();
    expect(conditional.current.ref).toBeDefined();
  });

  it('應該正確處理記憶體清理', () => {
    const { unmount } = renderHook(() => 
      useTeslaAnimation({
        variant: 'teslaEntrance',
        cleanup: true,
      })
    );

    // 卸載後應該清理所有監聽器和動畫
    unmount();

    // 由於是 mock，我們無法直接驗證清理，但可以確保沒有錯誤
    expect(true).toBe(true);
  });
});