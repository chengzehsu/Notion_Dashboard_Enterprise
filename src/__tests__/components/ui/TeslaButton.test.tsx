/**
 * TeslaButton 組件測試
 * 
 * 測試 Tesla 按鈕組件的各種狀態和行為
 */

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TeslaButton, TeslaButtonGroup, TeslaIconButton, TeslaFab } from '@/components/ui/TeslaButton';
import { MinimalTestProvider } from '@/__tests__/utils/test-providers';
import { 
  assertions, 
  eventHelpers, 
  animationHelpers,
  accessibilityHelpers 
} from '@/__tests__/utils/test-helpers';

const renderWithProvider = (component: React.ReactElement) => {
  return render(
    <MinimalTestProvider>
      {component}
    </MinimalTestProvider>
  );
};

describe('TeslaButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('基本渲染', () => {
    it('應該正確渲染基本按鈕', () => {
      renderWithProvider(<TeslaButton>測試按鈕</TeslaButton>);
      
      const button = screen.getByRole('button', { name: '測試按鈕' });
      assertions.isVisible(button);
      expect(button).toHaveTextContent('測試按鈕');
    });

    it('應該正確應用預設 variant', () => {
      renderWithProvider(<TeslaButton>預設按鈕</TeslaButton>);
      
      const button = screen.getByRole('button');
      assertions.hasClass(button, 'tesla-button-primary');
    });

    it('應該正確應用自定義 variant', () => {
      renderWithProvider(
        <TeslaButton variant="secondary">次要按鈕</TeslaButton>
      );
      
      const button = screen.getByRole('button');
      assertions.hasClass(button, 'tesla-button-secondary');
    });

    it('應該正確應用不同尺寸', () => {
      const sizes = ['sm', 'md', 'lg'] as const;
      
      sizes.forEach(size => {
        const { unmount } = renderWithProvider(
          <TeslaButton size={size}>尺寸 {size}</TeslaButton>
        );
        
        const button = screen.getByRole('button');
        assertions.hasClass(button, `tesla-button-${size}`);
        
        unmount();
      });
    });
  });

  describe('狀態管理', () => {
    it('應該正確顯示載入狀態', () => {
      renderWithProvider(
        <TeslaButton loading>載入中按鈕</TeslaButton>
      );
      
      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
      assertions.hasClass(button, 'tesla-button-loading');
      
      // 檢查載入圖示
      const loadingIcon = screen.getByTestId('tesla-loader');
      assertions.isVisible(loadingIcon);
    });

    it('應該正確禁用按鈕', () => {
      renderWithProvider(
        <TeslaButton disabled>禁用按鈕</TeslaButton>
      );
      
      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
      assertions.hasClass(button, 'tesla-button-disabled');
    });

    it('載入狀態下應該忽略點擊事件', async () => {
      const handleClick = vi.fn();
      renderWithProvider(
        <TeslaButton loading onClick={handleClick}>載入中</TeslaButton>
      );
      
      const button = screen.getByRole('button');
      await eventHelpers.click(button);
      
      expect(handleClick).not.toHaveBeenCalled();
    });
  });

  describe('事件處理', () => {
    it('應該正確處理點擊事件', async () => {
      const handleClick = vi.fn();
      renderWithProvider(
        <TeslaButton onClick={handleClick}>點擊我</TeslaButton>
      );
      
      const button = screen.getByRole('button');
      await eventHelpers.click(button);
      
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('應該正確處理滑鼠懸停', async () => {
      renderWithProvider(<TeslaButton>懸停測試</TeslaButton>);
      
      const button = screen.getByRole('button');
      await eventHelpers.hover(button);
      
      assertions.hasClass(button, 'tesla-motion-hover');
    });

    it('應該支援鍵盤導航', async () => {
      renderWithProvider(<TeslaButton>鍵盤測試</TeslaButton>);
      
      const button = screen.getByRole('button');
      await accessibilityHelpers.checkKeyboardNavigation(button);
    });

    it('應該正確處理 Enter 鍵', async () => {
      const handleClick = vi.fn();
      renderWithProvider(
        <TeslaButton onClick={handleClick}>Enter 測試</TeslaButton>
      );
      
      const button = screen.getByRole('button');
      await eventHelpers.focus(button);
      await eventHelpers.keyboard('{Enter}');
      
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('應該正確處理空格鍵', async () => {
      const handleClick = vi.fn();
      renderWithProvider(
        <TeslaButton onClick={handleClick}>Space 測試</TeslaButton>
      );
      
      const button = screen.getByRole('button');
      await eventHelpers.focus(button);
      await eventHelpers.keyboard('{ }');
      
      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('動畫效果', () => {
    it('應該有進場動畫', async () => {
      renderWithProvider(<TeslaButton>動畫測試</TeslaButton>);
      
      const button = screen.getByRole('button');
      await animationHelpers.waitForAnimationStart(button);
      animationHelpers.checkTeslaAnimation(button, 'entrance');
    });

    it('點擊時應該有點擊動畫', async () => {
      renderWithProvider(<TeslaButton>點擊動畫</TeslaButton>);
      
      const button = screen.getByRole('button');
      await eventHelpers.click(button);
      
      assertions.hasClass(button, 'tesla-motion-tap');
    });

    it('應該支援減少動畫偏好', () => {
      // 模擬減少動畫偏好
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: vi.fn().mockImplementation((query) => ({
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        })),
      });

      renderWithProvider(<TeslaButton>減少動畫</TeslaButton>);
      
      const button = screen.getByRole('button');
      assertions.hasClass(button, 'tesla-motion-reduced');
    });
  });

  describe('無障礙性', () => {
    it('應該有正確的 ARIA 屬性', () => {
      renderWithProvider(
        <TeslaButton disabled>無障礙測試</TeslaButton>
      );
      
      const button = screen.getByRole('button');
      accessibilityHelpers.checkAriaAttributes(button, {
        disabled: 'true'
      });
    });

    it('載入狀態應該有 aria-busy', () => {
      renderWithProvider(
        <TeslaButton loading>載入測試</TeslaButton>
      );
      
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-busy', 'true');
    });

    it('應該支援自定義 aria-label', () => {
      renderWithProvider(
        <TeslaButton aria-label="自定義標籤">按鈕</TeslaButton>
      );
      
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-label', '自定義標籤');
    });
  });

  describe('圖示支援', () => {
    it('應該正確顯示前置圖示', () => {
      const TestIcon = () => <span data-testid="test-icon">🚀</span>;
      
      renderWithProvider(
        <TeslaButton startIcon={<TestIcon />}>圖示按鈕</TeslaButton>
      );
      
      const icon = screen.getByTestId('test-icon');
      assertions.isVisible(icon);
    });

    it('應該正確顯示後置圖示', () => {
      const TestIcon = () => <span data-testid="test-icon">➡️</span>;
      
      renderWithProvider(
        <TeslaButton endIcon={<TestIcon />}>圖示按鈕</TeslaButton>
      );
      
      const icon = screen.getByTestId('test-icon');
      assertions.isVisible(icon);
    });
  });

  describe('全寬模式', () => {
    it('應該正確應用全寬樣式', () => {
      renderWithProvider(
        <TeslaButton fullWidth>全寬按鈕</TeslaButton>
      );
      
      const button = screen.getByRole('button');
      assertions.hasClass(button, 'w-full');
    });
  });
});

describe('TeslaButtonGroup', () => {
  it('應該正確渲染按鈕組', () => {
    renderWithProvider(
      <TeslaButtonGroup>
        <TeslaButton>按鈕 1</TeslaButton>
        <TeslaButton>按鈕 2</TeslaButton>
        <TeslaButton>按鈕 3</TeslaButton>
      </TeslaButtonGroup>
    );
    
    const buttonGroup = screen.getByRole('group');
    assertions.isVisible(buttonGroup);
    
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(3);
  });

  it('應該支援垂直方向', () => {
    renderWithProvider(
      <TeslaButtonGroup orientation="vertical">
        <TeslaButton>按鈕 1</TeslaButton>
        <TeslaButton>按鈕 2</TeslaButton>
      </TeslaButtonGroup>
    );
    
    const buttonGroup = screen.getByRole('group');
    assertions.hasClass(buttonGroup, 'flex-col');
  });

  it('應該正確傳遞 variant 給子按鈕', () => {
    renderWithProvider(
      <TeslaButtonGroup variant="secondary">
        <TeslaButton>按鈕 1</TeslaButton>
        <TeslaButton>按鈕 2</TeslaButton>
      </TeslaButtonGroup>
    );
    
    const buttons = screen.getAllByRole('button');
    buttons.forEach(button => {
      assertions.hasClass(button, 'tesla-button-secondary');
    });
  });
});

describe('TeslaIconButton', () => {
  it('應該正確渲染圖示按鈕', () => {
    const TestIcon = () => <span data-testid="test-icon">⚙️</span>;
    
    renderWithProvider(
      <TeslaIconButton icon={<TestIcon />} aria-label="設定" />
    );
    
    const button = screen.getByRole('button', { name: '設定' });
    assertions.isVisible(button);
    
    const icon = screen.getByTestId('test-icon');
    assertions.isVisible(icon);
  });

  it('應該有圓形樣式', () => {
    const TestIcon = () => <span>🔍</span>;
    
    renderWithProvider(
      <TeslaIconButton icon={<TestIcon />} aria-label="搜尋" />
    );
    
    const button = screen.getByRole('button');
    assertions.hasClass(button, 'rounded-full');
  });
});

describe('TeslaFab', () => {
  it('應該正確渲染浮動操作按鈕', () => {
    const TestIcon = () => <span data-testid="fab-icon">+</span>;
    
    renderWithProvider(
      <TeslaFab icon={<TestIcon />} aria-label="新增" />
    );
    
    const button = screen.getByRole('button', { name: '新增' });
    assertions.isVisible(button);
    assertions.hasClass(button, 'tesla-fab');
    
    const icon = screen.getByTestId('fab-icon');
    assertions.isVisible(icon);
  });

  it('應該支援擴展狀態', () => {
    const TestIcon = () => <span>📝</span>;
    
    renderWithProvider(
      <TeslaFab 
        icon={<TestIcon />} 
        label="建立新項目"
        extended
        aria-label="建立新項目"
      />
    );
    
    const button = screen.getByRole('button');
    assertions.hasClass(button, 'tesla-fab-extended');
    expect(button).toHaveTextContent('建立新項目');
  });

  it('應該支援不同位置', () => {
    const positions = ['bottom-right', 'bottom-left', 'top-right', 'top-left'] as const;
    
    positions.forEach(position => {
      const TestIcon = () => <span>⭐</span>;
      const { unmount } = renderWithProvider(
        <TeslaFab 
          icon={<TestIcon />} 
          position={position}
          aria-label="收藏"
        />
      );
      
      const button = screen.getByRole('button');
      assertions.hasClass(button, `tesla-fab-${position}`);
      
      unmount();
    });
  });
});

describe('效能測試', () => {
  it('大量按鈕渲染效能', async () => {
    const buttonCount = 100;
    const startTime = performance.now();
    
    renderWithProvider(
      <div>
        {Array.from({ length: buttonCount }, (_, i) => (
          <TeslaButton key={i}>按鈕 {i}</TeslaButton>
        ))}
      </div>
    );
    
    const endTime = performance.now();
    const renderTime = endTime - startTime;
    
    // 100個按鈕應該在 100ms 內渲染完成
    expect(renderTime).toBeLessThan(100);
    
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(buttonCount);
  });

  it('點擊事件效能', async () => {
    const handleClick = vi.fn();
    renderWithProvider(
      <TeslaButton onClick={handleClick}>效能測試</TeslaButton>
    );
    
    const button = screen.getByRole('button');
    
    // 測試快速連續點擊
    const clickCount = 10;
    const startTime = performance.now();
    
    for (let i = 0; i < clickCount; i++) {
      await eventHelpers.click(button);
    }
    
    const endTime = performance.now();
    const totalTime = endTime - startTime;
    
    expect(handleClick).toHaveBeenCalledTimes(clickCount);
    // 10次點擊應該在 50ms 內完成
    expect(totalTime).toBeLessThan(50);
  });
});