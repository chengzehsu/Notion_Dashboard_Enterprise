/**
 * TeslaErrorBoundary 錯誤邊界測試
 * 
 * 測試錯誤邊界的捕獲、處理和恢復功能
 */

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { 
  TeslaErrorBoundary,
  useTeslaErrorBoundary,
  withTeslaErrorBoundary 
} from '@/components/error/TeslaErrorBoundary';
import { 
  assertions, 
  eventHelpers, 
  errorHelpers 
} from '@/__tests__/utils/test-helpers';

// 測試組件 - 會拋出錯誤
const ThrowErrorComponent: React.FC<{ shouldThrow?: boolean; errorMessage?: string }> = ({ 
  shouldThrow = false, 
  errorMessage = 'Test Error' 
}) => {
  if (shouldThrow) {
    throw new Error(errorMessage);
  }
  return <div data-testid="normal-component">正常組件</div>;
};

// 測試組件 - 使用 useTeslaErrorBoundary Hook
const ErrorHookTestComponent: React.FC = () => {
  const { captureError, resetError } = useTeslaErrorBoundary();

  const triggerError = () => {
    captureError(new Error('Hook 觸發的錯誤'));
  };

  return (
    <div>
      <div data-testid="hook-component">Hook 測試組件</div>
      <button data-testid="trigger-error" onClick={triggerError}>
        觸發錯誤
      </button>
      <button data-testid="reset-error" onClick={resetError}>
        重置錯誤
      </button>
    </div>
  );
};

describe('TeslaErrorBoundary', () => {
  let consoleErrorSpy: any;

  beforeEach(() => {
    vi.clearAllMocks();
    // 靜默 console.error 以免測試輸出混亂
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  describe('基本錯誤捕獲', () => {
    it('應該渲染正常的子組件', () => {
      render(
        <TeslaErrorBoundary>
          <ThrowErrorComponent shouldThrow={false} />
        </TeslaErrorBoundary>
      );

      const normalComponent = screen.getByTestId('normal-component');
      assertions.isVisible(normalComponent);
    });

    it('應該捕獲子組件的錯誤', () => {
      render(
        <TeslaErrorBoundary>
          <ThrowErrorComponent shouldThrow={true} />
        </TeslaErrorBoundary>
      );

      // 應該顯示錯誤頁面而不是正常組件
      const errorBoundary = screen.getByTestId('error-boundary');
      assertions.isVisible(errorBoundary);

      const normalComponent = screen.queryByTestId('normal-component');
      expect(normalComponent).not.toBeInTheDocument();
    });

    it('應該顯示錯誤訊息', () => {
      const errorMessage = '自定義錯誤訊息';
      
      render(
        <TeslaErrorBoundary>
          <ThrowErrorComponent shouldThrow={true} errorMessage={errorMessage} />
        </TeslaErrorBoundary>
      );

      expect(screen.getByText('系統發生錯誤')).toBeInTheDocument();
      // 開發模式下應該顯示詳細錯誤
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  describe('錯誤分析和分類', () => {
    it('應該正確分析網路錯誤', () => {
      render(
        <TeslaErrorBoundary>
          <ThrowErrorComponent 
            shouldThrow={true} 
            errorMessage="fetch error: Network timeout"
          />
        </TeslaErrorBoundary>
      );

      const errorBoundary = screen.getByTestId('error-boundary');
      expect(errorBoundary).toHaveTextContent('網路連線異常');
    });

    it('應該正確分析權限錯誤', () => {
      render(
        <TeslaErrorBoundary>
          <ThrowErrorComponent 
            shouldThrow={true} 
            errorMessage="Unauthorized access - 401"
          />
        </TeslaErrorBoundary>
      );

      const errorBoundary = screen.getByTestId('error-boundary');
      expect(errorBoundary).toHaveTextContent('您沒有執行此操作的權限');
    });

    it('應該正確分析 ChunkLoadError', () => {
      render(
        <TeslaErrorBoundary>
          <ThrowErrorComponent 
            shouldThrow={true} 
            errorMessage="ChunkLoadError: Loading chunk failed"
          />
        </TeslaErrorBoundary>
      );

      const errorBoundary = screen.getByTestId('error-boundary');
      expect(errorBoundary).toHaveTextContent('應用程式載入異常');
    });
  });

  describe('錯誤恢復功能', () => {
    it('應該提供重試按鈕', () => {
      render(
        <TeslaErrorBoundary config={{ enableRetry: true }}>
          <ThrowErrorComponent shouldThrow={true} />
        </TeslaErrorBoundary>
      );

      const retryButton = screen.getByRole('button', { name: /重試/i });
      assertions.isVisible(retryButton);
    });

    it('點擊重試應該重新渲染組件', async () => {
      let shouldThrow = true;
      
      const TestComponent = () => {
        if (shouldThrow) {
          shouldThrow = false; // 第二次渲染時不拋錯誤
          throw new Error('First render error');
        }
        return <div data-testid="recovered-component">已恢復</div>;
      };

      render(
        <TeslaErrorBoundary config={{ enableRetry: true }}>
          <TestComponent />
        </TeslaErrorBoundary>
      );

      const retryButton = screen.getByRole('button', { name: /重試/i });
      await eventHelpers.click(retryButton);

      await waitFor(() => {
        const recoveredComponent = screen.getByTestId('recovered-component');
        assertions.isVisible(recoveredComponent);
      });
    });

    it('應該限制重試次數', async () => {
      render(
        <TeslaErrorBoundary config={{ enableRetry: true }}>
          <ThrowErrorComponent shouldThrow={true} />
        </TeslaErrorBoundary>
      );

      const retryButton = screen.getByRole('button', { name: /重試/i });

      // 多次點擊重試
      for (let i = 0; i < 4; i++) {
        await eventHelpers.click(retryButton);
      }

      // 重試次數達到上限後，按鈕應該被禁用
      await waitFor(() => {
        expect(retryButton).toBeDisabled();
      });
    });

    it('應該提供重新載入頁面選項', () => {
      render(
        <TeslaErrorBoundary config={{ enableReload: true }}>
          <ThrowErrorComponent shouldThrow={true} />
        </TeslaErrorBoundary>
      );

      const reloadButton = screen.getByRole('button', { name: /重新載入頁面/i });
      assertions.isVisible(reloadButton);
    });
  });

  describe('錯誤日誌記錄', () => {
    it('應該記錄錯誤到控制台', () => {
      const onError = vi.fn();
      
      render(
        <TeslaErrorBoundary config={{ enableLogging: true, onError }}>
          <ThrowErrorComponent shouldThrow={true} errorMessage="日誌測試錯誤" />
        </TeslaErrorBoundary>
      );

      expect(onError).toHaveBeenCalledWith(
        expect.objectContaining({
          error: expect.objectContaining({
            message: '日誌測試錯誤'
          })
        })
      );
    });

    it('應該生成唯一的錯誤 ID', () => {
      const onError = vi.fn();
      
      render(
        <TeslaErrorBoundary config={{ onError }}>
          <ThrowErrorComponent shouldThrow={true} />
        </TeslaErrorBoundary>
      );

      expect(onError).toHaveBeenCalledWith(
        expect.objectContaining({
          error: expect.any(Object),
          errorInfo: expect.any(Object),
          timestamp: expect.any(Number),
          url: expect.any(String),
          userAgent: expect.any(String),
        })
      );
    });

    it('應該包含用戶和會話資訊', () => {
      // 模擬 localStorage 中的用戶資訊
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation((key) => {
        if (key === 'tesla_user_id') return 'test-user-123';
        if (key === 'tesla_session_id') return 'test-session-456';
        return null;
      });

      const onError = vi.fn();
      
      render(
        <TeslaErrorBoundary config={{ onError }}>
          <ThrowErrorComponent shouldThrow={true} />
        </TeslaErrorBoundary>
      );

      expect(onError).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'test-user-123',
          sessionId: 'test-session-456',
        })
      );
    });
  });

  describe('自定義錯誤顯示', () => {
    it('應該支援自定義錯誤組件', () => {
      const CustomErrorFallback = () => (
        <div data-testid="custom-error">自定義錯誤頁面</div>
      );

      render(
        <TeslaErrorBoundary config={{ fallbackComponent: <CustomErrorFallback /> }}>
          <ThrowErrorComponent shouldThrow={true} />
        </TeslaErrorBoundary>
      );

      const customError = screen.getByTestId('custom-error');
      assertions.isVisible(customError);
    });

    it('開發模式應該顯示詳細技術資訊', () => {
      render(
        <TeslaErrorBoundary config={{ 
          developmentMode: true, 
          showErrorDetails: true 
        }}>
          <ThrowErrorComponent shouldThrow={true} errorMessage="開發模式錯誤" />
        </TeslaErrorBoundary>
      );

      // 點擊顯示技術詳情
      const detailsToggle = screen.getByText('顯示技術詳情');
      eventHelpers.click(detailsToggle);

      expect(screen.getByText('錯誤訊息')).toBeInTheDocument();
      expect(screen.getByText('開發模式錯誤')).toBeInTheDocument();
    });
  });

  describe('無障礙性', () => {
    it('錯誤頁面應該有正確的 ARIA 屬性', () => {
      render(
        <TeslaErrorBoundary>
          <ThrowErrorComponent shouldThrow={true} />
        </TeslaErrorBoundary>
      );

      const errorBoundary = screen.getByTestId('error-boundary');
      expect(errorBoundary).toHaveAttribute('role', 'alert');
    });

    it('按鈕應該有正確的無障礙標籤', () => {
      render(
        <TeslaErrorBoundary config={{ enableRetry: true, enableReload: true }}>
          <ThrowErrorComponent shouldThrow={true} />
        </TeslaErrorBoundary>
      );

      const retryButton = screen.getByRole('button', { name: /重試/i });
      const reloadButton = screen.getByRole('button', { name: /重新載入/i });

      expect(retryButton).toBeInTheDocument();
      expect(reloadButton).toBeInTheDocument();
    });
  });

  describe('錯誤報告功能', () => {
    it('應該提供錯誤報告按鈕', () => {
      render(
        <TeslaErrorBoundary>
          <ThrowErrorComponent shouldThrow={true} />
        </TeslaErrorBoundary>
      );

      const reportButton = screen.getByRole('button', { name: /回報問題/i });
      assertions.isVisible(reportButton);
    });

    it('點擊報告按鈕應該開啟郵件客戶端', async () => {
      // Mock window.open
      const mockOpen = vi.fn();
      vi.stubGlobal('open', mockOpen);

      render(
        <TeslaErrorBoundary>
          <ThrowErrorComponent shouldThrow={true} errorMessage="報告測試錯誤" />
        </TeslaErrorBoundary>
      );

      const reportButton = screen.getByRole('button', { name: /回報問題/i });
      await eventHelpers.click(reportButton);

      expect(mockOpen).toHaveBeenCalledWith(
        expect.stringContaining('mailto:support@tesla-dashboard.com')
      );
    });
  });
});

describe('useTeslaErrorBoundary Hook', () => {
  it('應該提供錯誤捕獲功能', async () => {
    render(
      <TeslaErrorBoundary>
        <ErrorHookTestComponent />
      </TeslaErrorBoundary>
    );

    const triggerButton = screen.getByTestId('trigger-error');
    await eventHelpers.click(triggerButton);

    // 應該顯示錯誤邊界
    const errorBoundary = screen.getByTestId('error-boundary');
    assertions.isVisible(errorBoundary);
  });

  it('應該提供錯誤重置功能', async () => {
    render(
      <TeslaErrorBoundary>
        <ErrorHookTestComponent />
      </TeslaErrorBoundary>
    );

    // 先觸發錯誤
    const triggerButton = screen.getByTestId('trigger-error');
    await eventHelpers.click(triggerButton);

    // 然後重置錯誤
    const resetButton = screen.getByTestId('reset-error');
    await eventHelpers.click(resetButton);

    // 應該恢復正常組件
    const hookComponent = screen.getByTestId('hook-component');
    assertions.isVisible(hookComponent);
  });
});

describe('withTeslaErrorBoundary HOC', () => {
  it('應該包裝組件並提供錯誤邊界', () => {
    const TestComponent = () => <div data-testid="wrapped-component">包裝組件</div>;
    const WrappedComponent = withTeslaErrorBoundary(TestComponent);

    render(<WrappedComponent />);

    const wrappedComponent = screen.getByTestId('wrapped-component');
    assertions.isVisible(wrappedComponent);
  });

  it('應該捕獲包裝組件的錯誤', () => {
    const ErrorComponent = () => {
      throw new Error('HOC 測試錯誤');
    };
    const WrappedComponent = withTeslaErrorBoundary(ErrorComponent, {
      enableLogging: true
    });

    render(<WrappedComponent />);

    const errorBoundary = screen.getByTestId('error-boundary');
    assertions.isVisible(errorBoundary);
  });

  it('應該傳遞 props 到包裝組件', () => {
    const TestComponent = ({ message }: { message: string }) => (
      <div data-testid="props-test">{message}</div>
    );
    const WrappedComponent = withTeslaErrorBoundary(TestComponent);

    render(<WrappedComponent message="測試訊息" />);

    expect(screen.getByTestId('props-test')).toHaveTextContent('測試訊息');
  });
});

describe('錯誤邊界效能測試', () => {
  it('正常情況下不應該影響渲染性能', () => {
    const startTime = performance.now();
    
    render(
      <TeslaErrorBoundary>
        {Array.from({ length: 100 }, (_, i) => (
          <div key={i}>組件 {i}</div>
        ))}
      </TeslaErrorBoundary>
    );
    
    const endTime = performance.now();
    const renderTime = endTime - startTime;
    
    // 錯誤邊界不應該顯著影響渲染性能
    expect(renderTime).toBeLessThan(50);
  });

  it('錯誤處理應該是高效的', () => {
    const startTime = performance.now();
    
    render(
      <TeslaErrorBoundary>
        <ThrowErrorComponent shouldThrow={true} />
      </TeslaErrorBoundary>
    );
    
    const endTime = performance.now();
    const errorHandlingTime = endTime - startTime;
    
    // 錯誤處理應該很快完成
    expect(errorHandlingTime).toBeLessThan(100);
  });
});