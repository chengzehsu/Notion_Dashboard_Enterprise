/**
 * TeslaCard 組件測試
 * 
 * 測試 Tesla 卡片組件的佈局和功能
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TeslaCard } from '@/components/ui/TeslaCard';
import { MinimalTestProvider } from '@/__tests__/utils/test-providers';
import { 
  assertions, 
  eventHelpers, 
  animationHelpers 
} from '@/__tests__/utils/test-helpers';

const renderWithProvider = (component: React.ReactElement) => {
  return render(
    <MinimalTestProvider>
      {component}
    </MinimalTestProvider>
  );
};

describe('TeslaCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('基本渲染', () => {
    it('應該正確渲染基本卡片', () => {
      renderWithProvider(
        <TeslaCard>
          <div>卡片內容</div>
        </TeslaCard>
      );
      
      const card = screen.getByTestId('tesla-card');
      assertions.isVisible(card);
      expect(card).toHaveTextContent('卡片內容');
    });

    it('應該正確顯示標題', () => {
      renderWithProvider(
        <TeslaCard title="測試標題">
          <div>內容</div>
        </TeslaCard>
      );
      
      const title = screen.getByText('測試標題');
      assertions.isVisible(title);
      assertions.hasClass(title, 'tesla-card-title');
    });

    it('應該正確顯示描述', () => {
      renderWithProvider(
        <TeslaCard 
          title="標題" 
          description="這是卡片描述"
        >
          <div>內容</div>
        </TeslaCard>
      );
      
      const description = screen.getByText('這是卡片描述');
      assertions.isVisible(description);
      assertions.hasClass(description, 'tesla-card-description');
    });
  });

  describe('變體樣式', () => {
    it('應該正確應用預設變體', () => {
      renderWithProvider(
        <TeslaCard>預設卡片</TeslaCard>
      );
      
      const card = screen.getByTestId('tesla-card');
      assertions.hasClass(card, 'tesla-card-default');
    });

    it('應該正確應用邊框變體', () => {
      renderWithProvider(
        <TeslaCard variant="bordered">邊框卡片</TeslaCard>
      );
      
      const card = screen.getByTestId('tesla-card');
      assertions.hasClass(card, 'tesla-card-bordered');
    });

    it('應該正確應用陰影變體', () => {
      renderWithProvider(
        <TeslaCard variant="shadow">陰影卡片</TeslaCard>
      );
      
      const card = screen.getByTestId('tesla-card');
      assertions.hasClass(card, 'tesla-card-shadow');
    });

    it('應該正確應用發光變體', () => {
      renderWithProvider(
        <TeslaCard variant="glow">發光卡片</TeslaCard>
      );
      
      const card = screen.getByTestId('tesla-card');
      assertions.hasClass(card, 'tesla-card-glow');
    });
  });

  describe('尺寸設定', () => {
    it('應該正確應用不同尺寸', () => {
      const sizes = ['sm', 'md', 'lg', 'xl'] as const;
      
      sizes.forEach(size => {
        const { unmount } = renderWithProvider(
          <TeslaCard size={size}>尺寸 {size}</TeslaCard>
        );
        
        const card = screen.getByTestId('tesla-card');
        assertions.hasClass(card, `tesla-card-${size}`);
        
        unmount();
      });
    });
  });

  describe('內邊距設定', () => {
    it('應該正確應用不同內邊距', () => {
      const paddings = ['none', 'sm', 'md', 'lg'] as const;
      
      paddings.forEach(padding => {
        const { unmount } = renderWithProvider(
          <TeslaCard padding={padding}>內邊距 {padding}</TeslaCard>
        );
        
        const card = screen.getByTestId('tesla-card');
        assertions.hasClass(card, `tesla-card-padding-${padding}`);
        
        unmount();
      });
    });
  });

  describe('可點擊功能', () => {
    it('可點擊時應該有正確的樣式', () => {
      const handleClick = vi.fn();
      renderWithProvider(
        <TeslaCard clickable onClick={handleClick}>
          可點擊卡片
        </TeslaCard>
      );
      
      const card = screen.getByTestId('tesla-card');
      assertions.hasClass(card, 'tesla-card-clickable');
      expect(card).toHaveAttribute('role', 'button');
      expect(card).toHaveAttribute('tabIndex', '0');
    });

    it('應該正確處理點擊事件', async () => {
      const handleClick = vi.fn();
      renderWithProvider(
        <TeslaCard clickable onClick={handleClick}>
          可點擊卡片
        </TeslaCard>
      );
      
      const card = screen.getByTestId('tesla-card');
      await eventHelpers.click(card);
      
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('應該支援鍵盤事件', async () => {
      const handleClick = vi.fn();
      renderWithProvider(
        <TeslaCard clickable onClick={handleClick}>
          鍵盤測試
        </TeslaCard>
      );
      
      const card = screen.getByTestId('tesla-card');
      await eventHelpers.focus(card);
      await eventHelpers.keyboard('{Enter}');
      
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('空格鍵也應該觸發點擊', async () => {
      const handleClick = vi.fn();
      renderWithProvider(
        <TeslaCard clickable onClick={handleClick}>
          空格鍵測試
        </TeslaCard>
      );
      
      const card = screen.getByTestId('tesla-card');
      await eventHelpers.focus(card);
      await eventHelpers.keyboard('{ }');
      
      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('動畫效果', () => {
    it('應該有進場動畫', async () => {
      renderWithProvider(
        <TeslaCard>動畫測試</TeslaCard>
      );
      
      const card = screen.getByTestId('tesla-card');
      await animationHelpers.waitForAnimationStart(card);
      animationHelpers.checkTeslaAnimation(card, 'entrance');
    });

    it('可點擊卡片應該有懸停動畫', async () => {
      renderWithProvider(
        <TeslaCard clickable onClick={() => {}}>
          懸停動畫
        </TeslaCard>
      );
      
      const card = screen.getByTestId('tesla-card');
      await eventHelpers.hover(card);
      
      assertions.hasClass(card, 'tesla-motion-hover');
    });

    it('點擊時應該有點擊動畫', async () => {
      renderWithProvider(
        <TeslaCard clickable onClick={() => {}}>
          點擊動畫
        </TeslaCard>
      );
      
      const card = screen.getByTestId('tesla-card');
      await eventHelpers.click(card);
      
      assertions.hasClass(card, 'tesla-motion-tap');
    });
  });

  describe('標題區域', () => {
    it('應該正確渲染標題區域', () => {
      renderWithProvider(
        <TeslaCard 
          title="卡片標題"
          description="卡片描述"
          action={<button>操作</button>}
        >
          內容
        </TeslaCard>
      );
      
      const header = screen.getByTestId('tesla-card-header');
      assertions.isVisible(header);
      
      const title = screen.getByText('卡片標題');
      const description = screen.getByText('卡片描述');
      const action = screen.getByRole('button', { name: '操作' });
      
      assertions.isVisible(title);
      assertions.isVisible(description);
      assertions.isVisible(action);
    });

    it('沒有標題時不應該渲染標題區域', () => {
      renderWithProvider(
        <TeslaCard>只有內容</TeslaCard>
      );
      
      const header = screen.queryByTestId('tesla-card-header');
      expect(header).not.toBeInTheDocument();
    });
  });

  describe('頁腳區域', () => {
    it('應該正確渲染頁腳', () => {
      renderWithProvider(
        <TeslaCard 
          footer={<div>頁腳內容</div>}
        >
          主要內容
        </TeslaCard>
      );
      
      const footer = screen.getByTestId('tesla-card-footer');
      assertions.isVisible(footer);
      expect(footer).toHaveTextContent('頁腳內容');
    });

    it('沒有頁腳時不應該渲染頁腳區域', () => {
      renderWithProvider(
        <TeslaCard>只有內容</TeslaCard>
      );
      
      const footer = screen.queryByTestId('tesla-card-footer');
      expect(footer).not.toBeInTheDocument();
    });
  });

  describe('載入狀態', () => {
    it('載入狀態應該顯示骨架屏', () => {
      renderWithProvider(
        <TeslaCard loading title="載入測試">
          內容
        </TeslaCard>
      );
      
      const skeleton = screen.getByTestId('tesla-skeleton');
      assertions.isVisible(skeleton);
      
      // 載入時內容應該被隱藏
      const content = screen.queryByText('內容');
      expect(content).not.toBeVisible();
    });

    it('載入完成後應該顯示正常內容', () => {
      const { rerender } = renderWithProvider(
        <TeslaCard loading title="載入測試">
          內容
        </TeslaCard>
      );
      
      // 重新渲染為非載入狀態
      rerender(
        <MinimalTestProvider>
          <TeslaCard title="載入測試">
            內容
          </TeslaCard>
        </MinimalTestProvider>
      );
      
      const content = screen.getByText('內容');
      assertions.isVisible(content);
      
      const skeleton = screen.queryByTestId('tesla-skeleton');
      expect(skeleton).not.toBeInTheDocument();
    });
  });

  describe('響應式設計', () => {
    it('應該支援響應式內邊距', () => {
      renderWithProvider(
        <TeslaCard className="p-4 md:p-6 lg:p-8">
          響應式測試
        </TeslaCard>
      );
      
      const card = screen.getByTestId('tesla-card');
      assertions.hasClass(card, 'p-4');
      assertions.hasClass(card, 'md:p-6');
      assertions.hasClass(card, 'lg:p-8');
    });
  });

  describe('無障礙性', () => {
    it('非可點擊卡片不應該有 button role', () => {
      renderWithProvider(
        <TeslaCard>普通卡片</TeslaCard>
      );
      
      const card = screen.getByTestId('tesla-card');
      expect(card).not.toHaveAttribute('role', 'button');
      expect(card).not.toHaveAttribute('tabIndex');
    });

    it('可點擊卡片應該有正確的無障礙屬性', () => {
      renderWithProvider(
        <TeslaCard 
          clickable 
          onClick={() => {}}
          aria-label="點擊查看詳情"
        >
          可點擊卡片
        </TeslaCard>
      );
      
      const card = screen.getByTestId('tesla-card');
      expect(card).toHaveAttribute('role', 'button');
      expect(card).toHaveAttribute('tabIndex', '0');
      expect(card).toHaveAttribute('aria-label', '點擊查看詳情');
    });

    it('應該支援語義化標題', () => {
      renderWithProvider(
        <TeslaCard 
          title="重要通知"
          titleLevel="h1"
        >
          內容
        </TeslaCard>
      );
      
      const title = screen.getByRole('heading', { level: 1 });
      expect(title).toHaveTextContent('重要通知');
    });
  });

  describe('自定義樣式', () => {
    it('應該正確應用自定義 className', () => {
      renderWithProvider(
        <TeslaCard className="custom-class">
          自定義樣式
        </TeslaCard>
      );
      
      const card = screen.getByTestId('tesla-card');
      assertions.hasClass(card, 'custom-class');
    });

    it('應該正確應用自定義樣式物件', () => {
      const customStyle = { backgroundColor: 'red' };
      renderWithProvider(
        <TeslaCard style={customStyle}>
          自定義樣式
        </TeslaCard>
      );
      
      const card = screen.getByTestId('tesla-card');
      expect(card).toHaveStyle('background-color: red');
    });
  });

  describe('效能測試', () => {
    it('大量卡片渲染效能', () => {
      const cardCount = 50;
      const startTime = performance.now();
      
      renderWithProvider(
        <div>
          {Array.from({ length: cardCount }, (_, i) => (
            <TeslaCard key={i} title={`卡片 ${i}`}>
              內容 {i}
            </TeslaCard>
          ))}
        </div>
      );
      
      const endTime = performance.now();
      const renderTime = endTime - startTime;
      
      // 50個卡片應該在 100ms 內渲染完成
      expect(renderTime).toBeLessThan(100);
      
      const cards = screen.getAllByTestId('tesla-card');
      expect(cards).toHaveLength(cardCount);
    });
  });
});