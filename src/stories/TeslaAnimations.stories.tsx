/**
 * Tesla 動畫系統 Storybook 故事
 * 
 * 展示 Tesla 動畫引擎的各種動畫效果和配置
 */

import type { Meta, StoryObj } from '@storybook/react';
import { TeslaMotion, TeslaAnimationEngine } from '@/components/animations/TeslaAnimationEngine';
import { useTeslaAnimation } from '@/hooks/use-tesla-animation';
import { TeslaThemeProvider } from '@/components/theme/TeslaThemeProvider';
import { TeslaButton } from '@/components/ui/TeslaButton';
import { TeslaCard } from '@/components/ui/TeslaCard';
import { useState } from 'react';

const meta: Meta<typeof TeslaMotion> = {
  title: 'Foundation/Animations/Tesla Animations',
  component: TeslaMotion,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
Tesla 動畫系統提供一致的動畫語言和高性能的動畫效果。

## 核心動畫變體
- **teslaEntrance**: 優雅的進場動畫
- **teslaGlow**: Tesla 特色發光效果
- **dataUpdate**: 數據更新動畫
- **teslaCounter**: 數字計數動畫
- **teslaHover**: 懸停互動動畫

## 特色功能
- 🚀 **GPU 加速**: 使用 transform 和 opacity 優化性能
- 🎯 **設備自適應**: 根據設備性能自動調整動畫複雜度
- ♿ **無障礙友好**: 尊重 reduce-motion 偏好設定
- 🎨 **Tesla 風格**: 符合品牌視覺的動畫語言
- ⚙️ **高度可配置**: 支援自定義持續時間、延遲、緩動函數

## 性能優化
所有動畫都經過性能優化，確保在低端設備上也能流暢運行。
        `,
      },
    },
  },
  decorators: [
    (Story) => (
      <TeslaThemeProvider defaultTheme="dark">
        <div style={{ padding: '40px', minHeight: '300px' }}>
          <Story />
        </div>
      </TeslaThemeProvider>
    ),
  ],
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['teslaEntrance', 'teslaGlow', 'dataUpdate', 'teslaCounter', 'teslaHover'],
      description: '動畫變體',
    },
    duration: {
      control: { type: 'number', min: 100, max: 2000, step: 100 },
      description: '動畫持續時間（毫秒）',
    },
    delay: {
      control: { type: 'number', min: 0, max: 1000, step: 100 },
      description: '動畫延遲時間（毫秒）',
    },
    children: {
      control: 'text',
      description: '動畫內容',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// 基本動畫展示
export const BasicAnimations: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '24px', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
      <TeslaMotion variant="teslaEntrance">
        <TeslaCard title="進場動畫">
          <p>優雅的淡入和上滑效果</p>
        </TeslaCard>
      </TeslaMotion>

      <TeslaMotion variant="teslaGlow" duration={2000}>
        <TeslaCard title="發光效果">
          <p style={{ color: 'var(--tesla-electric-blue)' }}>Tesla 特色發光動畫</p>
        </TeslaCard>
      </TeslaMotion>

      <TeslaMotion variant="dataUpdate">
        <TeslaCard title="數據更新">
          <p>數據變化時的脈衝效果</p>
        </TeslaCard>
      </TeslaMotion>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '展示三種核心動畫變體：進場動畫、發光效果和數據更新動畫。',
      },
    },
  },
};

// 動畫時序控制
export const TimingControl: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <h3 style={{ margin: 0, color: 'var(--tesla-foreground)' }}>動畫時序演示</h3>
      
      <TeslaMotion variant="teslaEntrance" delay={0}>
        <div style={{ 
          padding: '16px', 
          backgroundColor: 'var(--tesla-card)', 
          borderRadius: '8px',
          border: '1px solid var(--tesla-border)'
        }}>
          第一個元素（無延遲）
        </div>
      </TeslaMotion>

      <TeslaMotion variant="teslaEntrance" delay={200}>
        <div style={{ 
          padding: '16px', 
          backgroundColor: 'var(--tesla-card)', 
          borderRadius: '8px',
          border: '1px solid var(--tesla-border)'
        }}>
          第二個元素（延遲 200ms）
        </div>
      </TeslaMotion>

      <TeslaMotion variant="teslaEntrance" delay={400}>
        <div style={{ 
          padding: '16px', 
          backgroundColor: 'var(--tesla-card)', 
          borderRadius: '8px',
          border: '1px solid var(--tesla-border)'
        }}>
          第三個元素（延遲 400ms）
        </div>
      </TeslaMotion>

      <TeslaMotion variant="teslaEntrance" delay={600}>
        <div style={{ 
          padding: '16px', 
          backgroundColor: 'var(--tesla-card)', 
          borderRadius: '8px',
          border: '1px solid var(--tesla-border)'
        }}>
          第四個元素（延遲 600ms）
        </div>
      </TeslaMotion>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '時序控制演示：通過延遲時間創建層次感的動畫序列。',
      },
    },
  },
};

// 懸停動畫
export const HoverAnimations: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
      {[
        { title: '懸停卡片 1', color: 'var(--tesla-electric-blue)' },
        { title: '懸停卡片 2', color: 'var(--tesla-neon-green)' },
        { title: '懸停卡片 3', color: 'var(--tesla-foreground)' },
        { title: '懸停卡片 4', color: 'var(--tesla-electric-blue)' },
      ].map((item, index) => (
        <TeslaMotion key={index} variant="teslaHover">
          <div style={{
            padding: '20px',
            backgroundColor: 'var(--tesla-card)',
            borderRadius: '8px',
            border: '1px solid var(--tesla-border)',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
          }}>
            <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: item.color }}>
              {item.title}
            </div>
            <p style={{ margin: '8px 0 0 0', fontSize: '0.875rem', color: 'var(--tesla-muted-foreground)' }}>
              將滑鼠懸停查看動畫效果
            </p>
          </div>
        </TeslaMotion>
      ))}
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '懸停動畫效果：滑鼠懸停時觸發的互動動畫。',
      },
    },
  },
};

// 數字計數動畫
export const CounterAnimation: Story = {
  render: () => {
    const CounterDemo = ({ title, from, to }: { title: string; from: number; to: number }) => {
      const [isAnimating, setIsAnimating] = useState(false);
      const [currentValue, setCurrentValue] = useState(from);

      const startAnimation = () => {
        setIsAnimating(true);
        setCurrentValue(from);
        
        setTimeout(() => {
          setCurrentValue(to);
          setTimeout(() => setIsAnimating(false), 1000);
        }, 100);
      };

      return (
        <TeslaCard title={title}>
          <div style={{ textAlign: 'center' }}>
            <TeslaMotion variant="teslaCounter" key={currentValue}>
              <div style={{ 
                fontSize: '2.5rem', 
                fontWeight: 'bold', 
                color: 'var(--tesla-electric-blue)',
                marginBottom: '16px'
              }}>
                {currentValue.toLocaleString()}
              </div>
            </TeslaMotion>
            <TeslaButton 
              variant="outline" 
              size="sm" 
              onClick={startAnimation}
              disabled={isAnimating}
            >
              {isAnimating ? '動畫中...' : '開始計數'}
            </TeslaButton>
          </div>
        </TeslaCard>
      );
    };

    return (
      <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
        <CounterDemo title="銷售數量" from={0} to={1247} />
        <CounterDemo title="營收金額" from={50000} to={125000} />
        <CounterDemo title="新客戶" from={0} to={89} />
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story: '數字計數動畫：適用於 KPI 數字更新的動畫效果。',
      },
    },
  },
};

// 組合動畫
export const CombinedAnimations: Story = {
  render: () => {
    const [showContent, setShowContent] = useState(false);

    return (
      <div style={{ textAlign: 'center' }}>
        <TeslaButton 
          variant="primary" 
          onClick={() => setShowContent(!showContent)}
          style={{ marginBottom: '24px' }}
        >
          {showContent ? '隱藏內容' : '顯示內容'}
        </TeslaButton>

        {showContent && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
            {/* 標題動畫 */}
            <TeslaMotion variant="teslaEntrance" delay={0}>
              <h2 style={{ 
                margin: 0, 
                color: 'var(--tesla-electric-blue)',
                fontSize: '2rem',
                fontWeight: 'bold'
              }}>
                Tesla 設計系統
              </h2>
            </TeslaMotion>

            {/* 描述動畫 */}
            <TeslaMotion variant="teslaEntrance" delay={200}>
              <p style={{ 
                margin: 0, 
                color: 'var(--tesla-muted-foreground)',
                fontSize: '1.1rem',
                maxWidth: '500px'
              }}>
                未來科技的設計語言，為企業級應用而生
              </p>
            </TeslaMotion>

            {/* 卡片組動畫 */}
            <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', marginTop: '20px' }}>
              {[
                { title: '高性能', delay: 400, icon: '🚀' },
                { title: '易使用', delay: 500, icon: '🎯' },
                { title: '無障礙', delay: 600, icon: '♿' },
                { title: '響應式', delay: 700, icon: '📱' },
              ].map((item, index) => (
                <TeslaMotion key={index} variant="teslaEntrance" delay={item.delay}>
                  <TeslaCard title={item.title}>
                    <div style={{ textAlign: 'center', fontSize: '2rem' }}>
                      {item.icon}
                    </div>
                  </TeslaCard>
                </TeslaMotion>
              ))}
            </div>

            {/* 發光按鈕 */}
            <TeslaMotion variant="teslaGlow" delay={800}>
              <TeslaButton variant="primary" size="lg">
                開始探索
              </TeslaButton>
            </TeslaMotion>
          </div>
        )}
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story: '組合動畫演示：結合多種動畫效果創建豐富的視覺體驗。',
      },
    },
  },
};

// 性能測試
export const PerformanceTest: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '8px', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))' }}>
      {Array.from({ length: 50 }, (_, i) => (
        <TeslaMotion 
          key={i} 
          variant="teslaEntrance" 
          delay={i * 20}
        >
          <div style={{
            padding: '12px',
            backgroundColor: 'var(--tesla-card)',
            borderRadius: '6px',
            border: '1px solid var(--tesla-border)',
            textAlign: 'center',
            fontSize: '0.75rem'
          }}>
            {i + 1}
          </div>
        </TeslaMotion>
      ))}
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '性能測試：50個元素同時執行動畫，測試動畫系統的性能表現。',
      },
    },
  },
};

// Hook 使用範例
export const HookExample: Story = {
  render: () => {
    const AnimatedComponent = () => {
      const { ref, isAnimating, trigger } = useTeslaAnimation({
        variant: 'teslaGlow',
        duration: 1500,
        manual: true,
      });

      return (
        <div style={{ textAlign: 'center' }}>
          <div 
            ref={ref}
            style={{
              padding: '40px',
              backgroundColor: 'var(--tesla-card)',
              borderRadius: '12px',
              border: '1px solid var(--tesla-border)',
              marginBottom: '20px',
              cursor: 'pointer',
            }}
            onClick={trigger}
          >
            <h3 style={{ margin: '0 0 8px 0', color: 'var(--tesla-electric-blue)' }}>
              可控動畫
            </h3>
            <p style={{ margin: 0, color: 'var(--tesla-muted-foreground)' }}>
              點擊觸發動畫效果
            </p>
          </div>
          
          <div style={{ fontSize: '0.875rem', color: 'var(--tesla-muted-foreground)' }}>
            動畫狀態: {isAnimating ? '執行中' : '已停止'}
          </div>
          
          <TeslaButton 
            variant="outline" 
            size="sm" 
            onClick={trigger}
            disabled={isAnimating}
            style={{ marginTop: '12px' }}
          >
            手動觸發動畫
          </TeslaButton>
        </div>
      );
    };

    return <AnimatedComponent />;
  },
  parameters: {
    docs: {
      description: {
        story: 'useTeslaAnimation Hook 使用範例：手動控制動畫觸發和狀態監聽。',
      },
    },
  },
};