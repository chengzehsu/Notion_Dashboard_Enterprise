/**
 * TeslaKPICard Storybook 故事
 * 
 * 展示 Tesla KPI 卡片組件的業務指標展示
 */

import type { Meta, StoryObj } from '@storybook/react';
import { TeslaKPICard } from '@/components/ui/TeslaKPICard';
import { TeslaThemeProvider } from '@/components/theme/TeslaThemeProvider';

// 圖示組件範例
const TrendUpIcon = () => <span style={{ color: 'var(--tesla-neon-green)' }}>↗️</span>;
const TrendDownIcon = () => <span style={{ color: '#ff4444' }}>↘️</span>;
const StableIcon = () => <span style={{ color: 'var(--tesla-electric-blue)' }}>→</span>;

const meta: Meta<typeof TeslaKPICard> = {
  title: 'Components/Business/TeslaKPICard',
  component: TeslaKPICard,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
Tesla KPI 卡片專為業務指標展示設計，支援數字動畫和趨勢指標。

## 特色功能
- 📊 **業務指標**: 專為 KPI 數據展示設計
- 🎯 **數字動畫**: 計數動畫和數字滾動效果
- 📈 **趨勢指標**: 支援上升、下降、穩定等趨勢顯示
- 🎨 **Tesla 風格**: 符合 Tesla 品牌的視覺設計
- 📱 **響應式**: 適配各種螢幕尺寸
- ♿ **無障礙**: 螢幕閱讀器友好

## 使用場景
適用於企業儀表板、業務報表、數據分析等場景的 KPI 指標展示。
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
    title: {
      control: 'text',
      description: 'KPI 標題',
    },
    value: {
      control: 'number',
      description: 'KPI 數值',
    },
    change: {
      control: 'number',
      description: '變化百分比',
    },
    format: {
      control: 'select',
      options: ['number', 'currency', 'percentage'],
      description: '數值格式',
    },
    icon: {
      control: 'text',
      description: '圖示組件',
    },
    loading: {
      control: 'boolean',
      description: '載入狀態',
    },
  },
  args: {
    title: 'KPI 指標',
    value: 1247,
    change: 12.5,
    format: 'number',
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// 基本範例
export const Default: Story = {
  args: {
    title: '總銷售額',
    value: 1247,
    change: 12.5,
  },
};

// 不同格式
export const Formats: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
      <TeslaKPICard
        title="營收"
        value={52400}
        change={15.2}
        format="currency"
        icon={<TrendUpIcon />}
      />
      <TeslaKPICard
        title="轉換率"
        value={23.8}
        change={-2.1}
        format="percentage"
        icon={<TrendDownIcon />}
      />
      <TeslaKPICard
        title="用戶數"
        value={89542}
        change={0}
        format="number"
        icon={<StableIcon />}
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '不同數值格式：貨幣、百分比、純數字，以及對應的趨勢指標。',
      },
    },
  },
};

// 正負趨勢
export const TrendVariations: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
      <TeslaKPICard
        title="正成長"
        value={1250}
        change={25.3}
        format="number"
        icon={<TrendUpIcon />}
      />
      <TeslaKPICard
        title="負成長"
        value={890}
        change={-8.7}
        format="number"
        icon={<TrendDownIcon />}
      />
      <TeslaKPICard
        title="穩定"
        value={1100}
        change={0.1}
        format="number"
        icon={<StableIcon />}
      />
      <TeslaKPICard
        title="大幅成長"
        value={2500}
        change={156.8}
        format="number"
        icon={<TrendUpIcon />}
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '不同趨勢變化的 KPI 卡片：正成長、負成長、穩定、大幅成長。',
      },
    },
  },
};

// 大數值測試
export const LargeNumbers: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
      <TeslaKPICard
        title="千位數"
        value={12500}
        change={8.5}
        format="number"
      />
      <TeslaKPICard
        title="萬位數"
        value={125000}
        change={12.3}
        format="number"
      />
      <TeslaKPICard
        title="百萬"
        value={1250000}
        change={-5.2}
        format="currency"
      />
      <TeslaKPICard
        title="十億"
        value={1250000000}
        change={45.8}
        format="currency"
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '大數值處理測試：千、萬、百萬、十億等級數值的顯示效果。',
      },
    },
  },
};

// 載入狀態
export const LoadingStates: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
      <TeslaKPICard
        title="載入中"
        value={0}
        change={0}
        loading={true}
      />
      <TeslaKPICard
        title="正常顯示"
        value={1247}
        change={12.5}
        loading={false}
      />
      <TeslaKPICard
        title="載入中（有圖示）"
        value={0}
        change={0}
        loading={true}
        icon={<TrendUpIcon />}
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '載入狀態展示：載入中的骨架屏效果和正常顯示的對比。',
      },
    },
  },
};

// 企業儀表板模擬
export const BusinessDashboard: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
      {/* 第一行 - 核心指標 */}
      <TeslaKPICard
        title="本月營收"
        value={2850000}
        change={18.5}
        format="currency"
        icon={<TrendUpIcon />}
      />
      <TeslaKPICard
        title="新客戶數"
        value={124}
        change={-3.2}
        format="number"
        icon={<TrendDownIcon />}
      />
      <TeslaKPICard
        title="客戶滿意度"
        value={92.8}
        change={2.1}
        format="percentage"
        icon={<TrendUpIcon />}
      />
      <TeslaKPICard
        title="訂單轉換率"
        value={24.6}
        change={0.8}
        format="percentage"
        icon={<StableIcon />}
      />
      
      {/* 第二行 - 銷售指標 */}
      <TeslaKPICard
        title="平均訂單價值"
        value={1850}
        change={12.7}
        format="currency"
        icon={<TrendUpIcon />}
      />
      <TeslaKPICard
        title="活躍用戶"
        value={15420}
        change={-1.5}
        format="number"
        icon={<TrendDownIcon />}
      />
      <TeslaKPICard
        title="月成長率"
        value={15.2}
        change={5.8}
        format="percentage"
        icon={<TrendUpIcon />}
      />
      <TeslaKPICard
        title="客戶留存率"
        value={89.3}
        change={-0.5}
        format="percentage"
        icon={<StableIcon />}
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '完整的企業儀表板模擬：8個核心 KPI 指標，展示真實業務場景的使用效果。',
      },
    },
  },
};

// 極值測試
export const EdgeCases: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
      <TeslaKPICard
        title="零值"
        value={0}
        change={0}
        format="number"
      />
      <TeslaKPICard
        title="負值"
        value={-250}
        change={-100}
        format="currency"
      />
      <TeslaKPICard
        title="極大變化"
        value={500}
        change={999.9}
        format="percentage"
      />
      <TeslaKPICard
        title="極小數值"
        value={0.001}
        change={0.1}
        format="number"
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '邊界情況測試：零值、負值、極大變化、極小數值等特殊情況的處理。',
      },
    },
  },
};

// 互動測試
export const InteractionTest: Story = {
  render: () => {
    const [refreshCount, setRefreshCount] = React.useState(0);
    
    const mockData = [
      { value: 1247, change: 12.5 },
      { value: 1580, change: 8.9 },
      { value: 980, change: -15.2 },
      { value: 2100, change: 25.8 },
    ];
    
    const currentData = mockData[refreshCount % mockData.length];
    
    return (
      <div style={{ textAlign: 'center' }}>
        <TeslaKPICard
          title="動態 KPI"
          value={currentData.value}
          change={currentData.change}
          format="number"
          icon={currentData.change > 0 ? <TrendUpIcon /> : <TrendDownIcon />}
        />
        <div style={{ marginTop: '20px' }}>
          <button
            onClick={() => setRefreshCount(refreshCount + 1)}
            style={{
              padding: '8px 16px',
              backgroundColor: 'var(--tesla-electric-blue)',
              color: 'var(--tesla-background)',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 'medium',
            }}
          >
            更新數據 ({refreshCount} 次)
          </button>
        </div>
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story: '互動測試：點擊按鈕更新 KPI 數據，觀察數字動畫和趨勢變化。',
      },
    },
  },
};