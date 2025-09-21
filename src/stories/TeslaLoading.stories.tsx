/**
 * Tesla 載入系統 Storybook 故事
 * 
 * 展示 Tesla 載入組件和漸進式載入系統
 */

import type { Meta, StoryObj } from '@storybook/react';
import { TeslaSkeleton } from '@/components/ui/TeslaSkeleton';
import { TeslaLoadingSystem } from '@/components/loading/TeslaLoadingSystem';
import { ProgressiveLoader } from '@/components/loading/ProgressiveLoader';
import { TeslaThemeProvider } from '@/components/theme/TeslaThemeProvider';
import { TeslaButton } from '@/components/ui/TeslaButton';
import { TeslaCard } from '@/components/ui/TeslaCard';
import { useState } from 'react';

const meta: Meta<typeof TeslaSkeleton> = {
  title: 'Components/Loading/Tesla Loading',
  component: TeslaSkeleton,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
Tesla 載入系統提供多層次的載入體驗，從基礎骨架屏到智能漸進式載入。

## 組件家族
- **TeslaSkeleton**: 骨架屏組件，模擬內容載入
- **TeslaLoadingSystem**: 智能載入管理系統
- **ProgressiveLoader**: 漸進式載入組件

## 特色功能
- 🎨 **Tesla 設計語言**: 符合品牌的載入動畫
- ⚡ **高性能**: GPU 加速的載入動畫
- 🎯 **多變體**: 適應不同內容類型的骨架屏
- 📊 **智能管理**: 優先級載入和依賴管理
- 📱 **響應式**: 自適應各種螢幕尺寸
- ♿ **無障礙**: 螢幕閱讀器友好

## 使用場景
適用於數據載入、頁面轉場、組件懶載入等各種載入場景。
        `,
      },
    },
  },
  decorators: [
    (Story) => (
      <TeslaThemeProvider defaultTheme="dark">
        <div style={{ padding: '20px' }}>
          <Story />
        </div>
      </TeslaThemeProvider>
    ),
  ],
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['text', 'card', 'button', 'avatar', 'chart', 'kpi', 'table'],
      description: '骨架屏變體',
    },
    className: {
      control: 'text',
      description: '自定義 CSS 類別',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// 基本骨架屏
export const BasicSkeletons: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h3 style={{ margin: '0 0 16px 0', color: 'var(--tesla-foreground)' }}>文字骨架屏</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <TeslaSkeleton variant="text" />
          <TeslaSkeleton variant="text" style={{ width: '80%' }} />
          <TeslaSkeleton variant="text" style={{ width: '60%' }} />
        </div>
      </div>

      <div>
        <h3 style={{ margin: '0 0 16px 0', color: 'var(--tesla-foreground)' }}>按鈕骨架屏</h3>
        <div style={{ display: 'flex', gap: '12px' }}>
          <TeslaSkeleton variant="button" />
          <TeslaSkeleton variant="button" style={{ width: '100px' }} />
          <TeslaSkeleton variant="button" style={{ width: '80px' }} />
        </div>
      </div>

      <div>
        <h3 style={{ margin: '0 0 16px 0', color: 'var(--tesla-foreground)' }}>頭像骨架屏</h3>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <TeslaSkeleton variant="avatar" />
          <TeslaSkeleton variant="avatar" style={{ width: '48px', height: '48px' }} />
          <TeslaSkeleton variant="avatar" style={{ width: '64px', height: '64px' }} />
        </div>
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '基本骨架屏變體：文字、按鈕、頭像等常用元素的載入狀態。',
      },
    },
  },
};

// 卡片骨架屏
export const CardSkeletons: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
      <TeslaSkeleton variant="card" />
      <TeslaSkeleton variant="card" />
      <TeslaSkeleton variant="card" />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '卡片骨架屏：模擬完整卡片佈局的載入狀態。',
      },
    },
  },
};

// KPI 骨架屏
export const KPISkeletons: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
      <TeslaSkeleton variant="kpi" />
      <TeslaSkeleton variant="kpi" />
      <TeslaSkeleton variant="kpi" />
      <TeslaSkeleton variant="kpi" />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'KPI 骨架屏：專為業務指標卡片設計的載入狀態。',
      },
    },
  },
};

// 圖表骨架屏
export const ChartSkeletons: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
      <TeslaSkeleton variant="chart" />
      <TeslaSkeleton variant="chart" style={{ height: '200px' }} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '圖表骨架屏：模擬圖表組件的載入狀態。',
      },
    },
  },
};

// 表格骨架屏
export const TableSkeleton: Story = {
  render: () => (
    <TeslaSkeleton variant="table" />
  ),
  parameters: {
    docs: {
      description: {
        story: '表格骨架屏：模擬數據表格的載入狀態。',
      },
    },
  },
};

// 載入狀態對比
export const LoadingComparison: Story = {
  render: () => {
    const [loading, setLoading] = useState(false);

    const MockCard = ({ title, description }: { title: string; description: string }) => (
      <TeslaCard title={title} description={description}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--tesla-electric-blue)' }}>
            1,247
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--tesla-muted-foreground)' }}>
            +12.5% 較上月
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <TeslaButton variant="primary" size="sm">查看詳情</TeslaButton>
            <TeslaButton variant="outline" size="sm">編輯</TeslaButton>
          </div>
        </div>
      </TeslaCard>
    );

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div style={{ textAlign: 'center' }}>
          <TeslaButton 
            variant="primary" 
            onClick={() => {
              setLoading(true);
              setTimeout(() => setLoading(false), 3000);
            }}
            disabled={loading}
          >
            {loading ? '載入中...' : '模擬載入'}
          </TeslaButton>
        </div>

        <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
          <div>
            <h4 style={{ margin: '0 0 16px 0', color: 'var(--tesla-foreground)' }}>載入狀態</h4>
            {loading ? (
              <TeslaSkeleton variant="card" />
            ) : (
              <MockCard title="銷售數據" description="本月業績統計" />
            )}
          </div>

          <div>
            <h4 style={{ margin: '0 0 16px 0', color: 'var(--tesla-foreground)' }}>KPI 載入</h4>
            {loading ? (
              <TeslaSkeleton variant="kpi" />
            ) : (
              <MockCard title="營收" description="當月營收統計" />
            )}
          </div>
        </div>
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story: '載入狀態對比：展示載入中和載入完成的狀態切換。',
      },
    },
  },
};

// Tesla 載入系統
export const TeslaLoadingSystemDemo: Story = {
  render: () => {
    const [isLoading, setIsLoading] = useState(false);

    const startLoading = () => {
      setIsLoading(true);
      setTimeout(() => setIsLoading(false), 4000);
    };

    return (
      <div style={{ textAlign: 'center' }}>
        <TeslaButton 
          variant="primary" 
          onClick={startLoading}
          disabled={isLoading}
          style={{ marginBottom: '24px' }}
        >
          {isLoading ? '載入中...' : '啟動 Tesla 載入系統'}
        </TeslaButton>

        {isLoading && (
          <TeslaLoadingSystem
            title="正在載入 Tesla 儀表板"
            message="正在載入企業級業務數據..."
            progress={75}
          />
        )}

        {!isLoading && (
          <div style={{ 
            padding: '40px', 
            backgroundColor: 'var(--tesla-card)', 
            borderRadius: '12px',
            border: '1px solid var(--tesla-border)'
          }}>
            <h3 style={{ margin: '0 0 16px 0', color: 'var(--tesla-electric-blue)' }}>
              載入完成！
            </h3>
            <p style={{ margin: 0, color: 'var(--tesla-muted-foreground)' }}>
              Tesla 儀表板已準備就緒
            </p>
          </div>
        )}
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story: 'Tesla 載入系統：完整的載入體驗，包含進度指示和載入訊息。',
      },
    },
  },
};

// 漸進式載入
export const ProgressiveLoadingDemo: Story = {
  render: () => {
    const [isLoading, setIsLoading] = useState(false);

    const loadItems = [
      {
        id: 'header',
        priority: 'high' as const,
        loader: () => new Promise(resolve => setTimeout(resolve, 500)),
        fallback: <TeslaSkeleton variant="text" />,
        content: <h2 style={{ margin: 0, color: 'var(--tesla-electric-blue)' }}>Tesla 儀表板</h2>
      },
      {
        id: 'kpi-1',
        priority: 'high' as const,
        loader: () => new Promise(resolve => setTimeout(resolve, 1000)),
        fallback: <TeslaSkeleton variant="kpi" />,
        content: <TeslaCard title="營收"><div style={{ fontSize: '2rem', fontWeight: 'bold' }}>$125K</div></TeslaCard>
      },
      {
        id: 'kpi-2',
        priority: 'medium' as const,
        loader: () => new Promise(resolve => setTimeout(resolve, 1500)),
        fallback: <TeslaSkeleton variant="kpi" />,
        content: <TeslaCard title="客戶"><div style={{ fontSize: '2rem', fontWeight: 'bold' }}>1,247</div></TeslaCard>
      },
      {
        id: 'chart',
        priority: 'low' as const,
        loader: () => new Promise(resolve => setTimeout(resolve, 2000)),
        fallback: <TeslaSkeleton variant="chart" />,
        content: <TeslaCard title="圖表"><div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>📊 圖表已載入</div></TeslaCard>
      }
    ];

    const startProgressiveLoad = () => {
      setIsLoading(true);
      setTimeout(() => setIsLoading(false), 3000);
    };

    return (
      <div>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <TeslaButton 
            variant="primary" 
            onClick={startProgressiveLoad}
            disabled={isLoading}
          >
            啟動漸進式載入
          </TeslaButton>
        </div>

        <ProgressiveLoader
          items={loadItems}
          onLoadComplete={() => console.log('All items loaded')}
          onLoadError={(error) => console.error('Load error:', error)}
        />
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story: '漸進式載入：按優先級載入內容，高優先級項目優先顯示。',
      },
    },
  },
};

// 性能測試
export const PerformanceTest: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '8px', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))' }}>
      {Array.from({ length: 50 }, (_, i) => (
        <TeslaSkeleton 
          key={i} 
          variant={i % 4 === 0 ? 'card' : i % 4 === 1 ? 'kpi' : i % 4 === 2 ? 'button' : 'text'}
          style={{ height: i % 4 === 0 ? '120px' : undefined }}
        />
      ))}
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '性能測試：50個骨架屏組件同時渲染的性能表現。',
      },
    },
  },
};