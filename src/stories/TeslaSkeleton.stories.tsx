/**
 * TeslaSkeleton Storybook Stories
 * 
 * 完整展示 Tesla Skeleton 組件的所有變體和使用案例
 * 包含基本骨架屏、複合組件和智能載入狀態
 */

import type { Meta, StoryObj } from '@storybook/react';
import { useState, useEffect } from 'react';
import { 
  TeslaSkeleton, 
  TeslaSkeletonText, 
  TeslaSkeletonUserCard, 
  TeslaSkeletonTable, 
  TeslaSkeletonChart,
  TeslaSmartSkeleton 
} from '@/components/ui/TeslaSkeleton';
import { TeslaCard } from '@/components/ui/TeslaCard';
import { TeslaThemeProvider } from '@/components/theme/TeslaThemeProvider';

const meta: Meta<typeof TeslaSkeleton> = {
  title: 'Components/UI/TeslaSkeleton',
  component: TeslaSkeleton,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
Tesla Skeleton 組件提供靈活的載入狀態視覺回饋，具有 Tesla 設計語言的美學和多種動畫效果。

## 🚀 核心特色

### 🎨 Tesla 設計語言
- **科技感動畫**: 電光、波浪、閃爍等特色動畫效果
- **統一視覺風格**: 符合 Tesla 品牌的載入美學
- **漸層背景**: 增強視覺層次感

### ⚡ 智能載入系統
- **多種變體**: text、avatar、button、card、chart、table 等
- **複合組件**: 自動組合的複雜載入狀態
- **智能檢測**: 根據內容自動選擇合適的骨架屏

### 🎭 豐富動畫效果
- **Pulse**: 脈衝式閃爍效果
- **Shimmer**: 光澤掃過效果
- **Wave**: 波浪流動效果
- **Electric**: Tesla 特色電光效果

### 📱 響應式設計
- **四種尺寸**: sm、md、lg、xl 適應不同場景
- **自適應寬高**: 靈活的尺寸配置
- **網格佈局**: 支援複雜的佈局需求

### ♿ 無障礙支援
- **ARIA 標籤**: 完整的語義支援
- **動畫降級**: 支援 prefers-reduced-motion
- **螢幕閱讀器**: 優化的載入狀態描述

## 🎯 使用場景
適用於所有需要載入狀態的場景：數據載入、圖片載入、列表載入、表格載入等。
        `,
      },
    },
  },
  decorators: [
    (Story) => (
      <TeslaThemeProvider defaultTheme="dark">
        <div style={{ padding: '40px', minWidth: '400px', maxWidth: '800px' }}>
          <Story />
        </div>
      </TeslaThemeProvider>
    ),
  ],
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['text', 'avatar', 'button', 'card', 'chart', 'table', 'custom'],
      description: '骨架屏變體',
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl'],
      description: '組件尺寸',
    },
    animation: {
      control: 'select',
      options: ['pulse', 'shimmer', 'wave', 'electric', 'none'],
      description: '動畫效果',
    },
    count: {
      control: { type: 'number', min: 1, max: 10 },
      description: '重複數量',
    },
    rounded: {
      control: 'boolean',
      description: '圓角邊框',
    },
    gradient: {
      control: 'boolean',
      description: '漸層背景',
    },
    speed: {
      control: 'select',
      options: ['slow', 'normal', 'fast'],
      description: '動畫速度',
    },
    direction: {
      control: 'select',
      options: ['ltr', 'rtl'],
      description: '動畫方向',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// === 基本範例 ===

export const Default: Story = {
  args: {
    variant: 'text',
    animation: 'shimmer',
    size: 'md',
    rounded: true,
    gradient: true,
  },
};

export const Variants: Story = {
  render: () => (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-tesla-foreground">基本變體</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="space-y-2">
            <p className="text-sm text-tesla-foreground/70">Text</p>
            <TeslaSkeleton variant="text" />
          </div>
          <div className="space-y-2">
            <p className="text-sm text-tesla-foreground/70">Avatar</p>
            <TeslaSkeleton variant="avatar" />
          </div>
          <div className="space-y-2">
            <p className="text-sm text-tesla-foreground/70">Button</p>
            <TeslaSkeleton variant="button" />
          </div>
          <div className="space-y-2">
            <p className="text-sm text-tesla-foreground/70">Card</p>
            <TeslaSkeleton variant="card" width="200px" />
          </div>
        </div>
      </div>
      
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-tesla-foreground">複雜變體</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <p className="text-sm text-tesla-foreground/70">Chart</p>
            <TeslaSkeleton variant="chart" />
          </div>
          <div className="space-y-2">
            <p className="text-sm text-tesla-foreground/70">Table</p>
            <div className="space-y-2">
              <TeslaSkeleton variant="table" count={4} />
            </div>
          </div>
        </div>
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '展示所有可用的骨架屏變體：text、avatar、button、card、chart、table。',
      },
    },
  },
};

export const Sizes: Story = {
  render: () => (
    <div className="space-y-8">
      {(['sm', 'md', 'lg', 'xl'] as const).map((size) => (
        <div key={size} className="space-y-4">
          <h3 className="text-lg font-semibold text-tesla-foreground">
            尺寸: {size.toUpperCase()}
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 items-center">
            <TeslaSkeleton variant="text" size={size} />
            <TeslaSkeleton variant="avatar" size={size} />
            <TeslaSkeleton variant="button" size={size} />
            <div className="col-span-2">
              <TeslaSkeleton variant="card" size={size} width="100%" />
            </div>
          </div>
        </div>
      ))}
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '展示四種尺寸選項在不同變體下的表現。',
      },
    },
  },
};

// === 動畫效果 ===

export const Animations: Story = {
  render: () => (
    <div className="space-y-8">
      {(['pulse', 'shimmer', 'wave', 'electric'] as const).map((animation) => (
        <div key={animation} className="space-y-4">
          <h3 className="text-lg font-semibold text-tesla-foreground capitalize">
            {animation} 動畫
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <TeslaSkeleton
              variant="text"
              animation={animation}
              count={3}
            />
            <TeslaSkeleton
              variant="card"
              animation={animation}
              width="100%"
              height="120px"
            />
            <div className="flex items-center gap-3">
              <TeslaSkeleton variant="avatar" animation={animation} />
              <div className="flex-1 space-y-2">
                <TeslaSkeleton variant="text" animation={animation} width="80%" />
                <TeslaSkeleton variant="text" animation={animation} width="60%" />
              </div>
            </div>
          </div>
        </div>
      ))}
      
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-tesla-foreground">無動畫模式</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <TeslaSkeleton variant="text" animation="none" count={3} />
          <TeslaSkeleton variant="card" animation="none" width="100%" height="120px" />
          <div className="flex items-center gap-3">
            <TeslaSkeleton variant="avatar" animation="none" />
            <div className="flex-1 space-y-2">
              <TeslaSkeleton variant="text" animation="none" width="80%" />
              <TeslaSkeleton variant="text" animation="none" width="60%" />
            </div>
          </div>
        </div>
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '展示不同動畫效果：pulse、shimmer、wave、electric 和無動畫模式。',
      },
    },
  },
};

export const AnimationSpeed: Story = {
  render: () => (
    <div className="space-y-8">
      {(['slow', 'normal', 'fast'] as const).map((speed) => (
        <div key={speed} className="space-y-4">
          <h3 className="text-lg font-semibold text-tesla-foreground">
            速度: {speed === 'slow' ? '慢' : speed === 'normal' ? '正常' : '快'}
          </h3>
          <TeslaSkeleton
            variant="text"
            animation="shimmer"
            speed={speed}
            count={3}
          />
        </div>
      ))}
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '展示不同動畫速度：slow (3s)、normal (2s)、fast (1s)。',
      },
    },
  },
};

// === 複合組件 ===

export const TextSkeleton: Story = {
  render: () => (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-tesla-foreground">段落文字</h3>
        <TeslaCard title="文章載入中..." className="p-6">
          <TeslaSkeletonText lines={5} lineHeights={[100, 95, 87, 92, 60]} />
        </TeslaCard>
      </div>
      
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-tesla-foreground">不同長度</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <TeslaCard title="短文" className="p-4">
            <TeslaSkeletonText lines={2} lineHeights={[100, 75]} size="sm" />
          </TeslaCard>
          <TeslaCard title="長文" className="p-4">
            <TeslaSkeletonText lines={6} lineHeights={[100, 95, 90, 85, 80, 50]} />
          </TeslaCard>
        </div>
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '文字骨架屏組件：支援多行文字、自定義長度比例。',
      },
    },
  },
};

export const UserCardSkeleton: Story = {
  render: () => (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-tesla-foreground">使用者資訊卡</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <TeslaCard title="完整資訊" className="p-6">
            <TeslaSkeletonUserCard showAvatar={true} showBio={true} />
          </TeslaCard>
          <TeslaCard title="簡化資訊" className="p-6">
            <TeslaSkeletonUserCard showAvatar={true} showBio={false} />
          </TeslaCard>
        </div>
      </div>
      
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-tesla-foreground">不同尺寸</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <TeslaCard title="小尺寸" className="p-4">
            <TeslaSkeletonUserCard size="sm" />
          </TeslaCard>
          <TeslaCard title="中尺寸" className="p-4">
            <TeslaSkeletonUserCard size="md" />
          </TeslaCard>
          <TeslaCard title="大尺寸" className="p-4">
            <TeslaSkeletonUserCard size="lg" />
          </TeslaCard>
        </div>
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '使用者資訊卡骨架屏：包含頭像、姓名、描述等組合元素。',
      },
    },
  },
};

export const TableSkeleton: Story = {
  render: () => (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-tesla-foreground">資料表格</h3>
        <TeslaCard title="使用者列表" className="p-6">
          <TeslaSkeletonTable rows={5} columns={4} showHeader={true} />
        </TeslaCard>
      </div>
      
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-tesla-foreground">不同配置</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TeslaCard title="簡單表格" className="p-4">
            <TeslaSkeletonTable rows={3} columns={3} showHeader={false} size="sm" />
          </TeslaCard>
          <TeslaCard title="複雜表格" className="p-4">
            <TeslaSkeletonTable rows={8} columns={6} showHeader={true} size="sm" />
          </TeslaCard>
        </div>
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '表格骨架屏：支援自定義行列數、表頭顯示。',
      },
    },
  },
};

export const ChartSkeleton: Story = {
  render: () => (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-tesla-foreground">圖表類型</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TeslaCard title="長條圖" className="p-6">
            <TeslaSkeletonChart type="bar" showLegend={true} showAxis={true} />
          </TeslaCard>
          <TeslaCard title="折線圖" className="p-6">
            <TeslaSkeletonChart type="line" showLegend={true} showAxis={true} />
          </TeslaCard>
        </div>
      </div>
      
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-tesla-foreground">簡化圖表</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TeslaCard title="無圖例" className="p-4">
            <TeslaSkeletonChart showLegend={false} showAxis={true} size="sm" />
          </TeslaCard>
          <TeslaCard title="無軸標" className="p-4">
            <TeslaSkeletonChart showLegend={true} showAxis={false} size="sm" />
          </TeslaCard>
        </div>
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '圖表骨架屏：包含標題、圖例、軸標籤等完整圖表元素。',
      },
    },
  },
};

// === 智能骨架屏 ===

export const SmartSkeleton: Story = {
  render: () => {
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
      const timer = setInterval(() => {
        setLoading(prev => !prev);
      }, 3000);
      
      return () => clearInterval(timer);
    }, []);
    
    return (
      <div className="space-y-8">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => setLoading(!loading)}
            className="px-4 py-2 bg-tesla-electric-blue text-white rounded-lg hover:bg-tesla-electric-blue/90 transition-colors"
          >
            {loading ? '顯示內容' : '顯示載入'}
          </button>
          <span className="text-sm text-tesla-foreground/60">
            {loading ? '載入狀態' : '內容狀態'} (自動切換每 3 秒)
          </span>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TeslaCard title="使用者資訊" className="p-6">
            <TeslaSmartSkeleton loading={loading} type="auto">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-tesla-electric-blue rounded-full flex items-center justify-center text-white font-bold">
                  JD
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-tesla-foreground">John Doe</h4>
                  <p className="text-tesla-foreground/60 text-sm">Software Engineer</p>
                  <p className="text-tesla-foreground/70 text-sm mt-2">
                    專精於前端開發和使用者體驗設計，擅長 React 和 TypeScript。
                  </p>
                </div>
              </div>
            </TeslaSmartSkeleton>
          </TeslaCard>
          
          <TeslaCard title="統計圖表" className="p-6">
            <TeslaSmartSkeleton loading={loading} type="chart">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-semibold text-tesla-foreground">月度營收</h4>
                  <div className="flex gap-2">
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-tesla-electric-blue rounded"></div>
                      <span className="text-xs text-tesla-foreground/60">本年</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-tesla-neon-green rounded"></div>
                      <span className="text-xs text-tesla-foreground/60">去年</span>
                    </div>
                  </div>
                </div>
                <div className="h-48 bg-tesla-muted/20 rounded-lg flex items-center justify-center">
                  <span className="text-tesla-foreground/60">圖表內容</span>
                </div>
              </div>
            </TeslaSmartSkeleton>
          </TeslaCard>
        </div>
        
        <TeslaCard title="數據表格" className="p-6">
          <TeslaSmartSkeleton loading={loading} type="table">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-tesla-border">
                    <th className="text-left py-2 text-tesla-foreground/80">姓名</th>
                    <th className="text-left py-2 text-tesla-foreground/80">職位</th>
                    <th className="text-left py-2 text-tesla-foreground/80">部門</th>
                    <th className="text-left py-2 text-tesla-foreground/80">狀態</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { name: '張小明', role: '工程師', dept: '技術部', status: '在職' },
                    { name: '李小華', role: '設計師', dept: '設計部', status: '在職' },
                    { name: '王大偉', role: '產品經理', dept: '產品部', status: '休假' },
                  ].map((item, index) => (
                    <tr key={index} className="border-b border-tesla-border/50">
                      <td className="py-2 text-tesla-foreground">{item.name}</td>
                      <td className="py-2 text-tesla-foreground/70">{item.role}</td>
                      <td className="py-2 text-tesla-foreground/70">{item.dept}</td>
                      <td className="py-2">
                        <span className={`px-2 py-1 rounded text-xs ${
                          item.status === '在職' ? 'bg-tesla-neon-green/20 text-tesla-neon-green' : 
                          'bg-tesla-energy-orange/20 text-tesla-energy-orange'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TeslaSmartSkeleton>
        </TeslaCard>
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story: '智能骨架屏：根據內容類型自動選擇合適的載入樣式，支援手動切換載入狀態。',
      },
    },
  },
};

// === 實際使用案例 ===

export const RealWorldExample: Story = {
  render: () => {
    const [loadingStates, setLoadingStates] = useState({
      header: true,
      kpis: true,
      chart: true,
      table: true,
      users: true,
    });
    
    useEffect(() => {
      // 模擬階段性載入
      const timers = [
        setTimeout(() => setLoadingStates(prev => ({ ...prev, header: false })), 1000),
        setTimeout(() => setLoadingStates(prev => ({ ...prev, kpis: false })), 2000),
        setTimeout(() => setLoadingStates(prev => ({ ...prev, chart: false })), 3000),
        setTimeout(() => setLoadingStates(prev => ({ ...prev, table: false })), 4000),
        setTimeout(() => setLoadingStates(prev => ({ ...prev, users: false })), 5000),
      ];
      
      return () => timers.forEach(clearTimeout);
    }, []);
    
    const resetLoading = () => {
      setLoadingStates({
        header: true,
        kpis: true,
        chart: true,
        table: true,
        users: true,
      });
    };
    
    return (
      <div className="space-y-6 max-w-6xl">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-tesla-foreground">儀表板載入演示</h2>
          <button
            onClick={resetLoading}
            className="px-4 py-2 bg-tesla-electric-blue text-white rounded-lg hover:bg-tesla-electric-blue/90 transition-colors"
          >
            重新載入
          </button>
        </div>
        
        {/* 頁面標題 */}
        <TeslaCard className="p-6">
          <TeslaSmartSkeleton loading={loadingStates.header}>
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-tesla-foreground">業務儀表板</h1>
                <p className="text-tesla-foreground/60 mt-1">2024年第一季度報告</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-tesla-electric-blue">$2.4M</div>
                <div className="text-sm text-tesla-foreground/60">總營收</div>
              </div>
            </div>
          </TeslaSmartSkeleton>
        </TeslaCard>
        
        {/* KPI 卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { label: '新客戶', value: '124', trend: '+12%' },
            { label: '轉換率', value: '8.3%', trend: '+2.1%' },
            { label: '平均訂單', value: '$1,247', trend: '-5.2%' },
            { label: '客戶滿意度', value: '4.8', trend: '+0.3' },
          ].map((kpi, index) => (
            <TeslaCard key={index} className="p-4">
              <TeslaSmartSkeleton loading={loadingStates.kpis}>
                <div className="text-center">
                  <div className="text-2xl font-bold text-tesla-foreground">{kpi.value}</div>
                  <div className="text-sm text-tesla-foreground/60 mt-1">{kpi.label}</div>
                  <div className={`text-xs mt-2 ${
                    kpi.trend.startsWith('+') ? 'text-tesla-neon-green' : 'text-tesla-alert-red'
                  }`}>
                    {kpi.trend}
                  </div>
                </div>
              </TeslaSmartSkeleton>
            </TeslaCard>
          ))}
        </div>
        
        {/* 圖表區域 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TeslaCard title="營收趨勢" className="p-6">
            <TeslaSmartSkeleton loading={loadingStates.chart} type="chart">
              <div className="h-64 bg-tesla-muted/20 rounded-lg flex items-center justify-center">
                <span className="text-tesla-foreground/60">營收趨勢圖表</span>
              </div>
            </TeslaSmartSkeleton>
          </TeslaCard>
          
          <TeslaCard title="團隊成員" className="p-6">
            <TeslaSmartSkeleton loading={loadingStates.users}>
              <div className="space-y-4">
                {[
                  { name: '張經理', role: '業務經理', avatar: 'ZM' },
                  { name: '李工程師', role: '技術主管', avatar: 'LG' },
                  { name: '王設計師', role: 'UI/UX 設計師', avatar: 'WS' },
                ].map((user, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-tesla-electric-blue rounded-full flex items-center justify-center text-white text-sm font-bold">
                      {user.avatar}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-tesla-foreground">{user.name}</div>
                      <div className="text-sm text-tesla-foreground/60">{user.role}</div>
                    </div>
                    <div className="w-2 h-2 bg-tesla-neon-green rounded-full"></div>
                  </div>
                ))}
              </div>
            </TeslaSmartSkeleton>
          </TeslaCard>
        </div>
        
        {/* 數據表格 */}
        <TeslaCard title="最近訂單" className="p-6">
          <TeslaSmartSkeleton loading={loadingStates.table} type="table">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-tesla-border">
                    <th className="text-left py-2 text-tesla-foreground/80">訂單編號</th>
                    <th className="text-left py-2 text-tesla-foreground/80">客戶</th>
                    <th className="text-left py-2 text-tesla-foreground/80">金額</th>
                    <th className="text-left py-2 text-tesla-foreground/80">狀態</th>
                    <th className="text-left py-2 text-tesla-foreground/80">日期</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { id: '#2024001', customer: 'Tesla Inc.', amount: '$12,500', status: '已完成', date: '2024-01-15' },
                    { id: '#2024002', customer: 'SpaceX', amount: '$8,750', status: '處理中', date: '2024-01-14' },
                    { id: '#2024003', customer: 'Neuralink', amount: '$15,200', status: '待確認', date: '2024-01-13' },
                  ].map((order, index) => (
                    <tr key={index} className="border-b border-tesla-border/50">
                      <td className="py-2 text-tesla-foreground font-mono text-sm">{order.id}</td>
                      <td className="py-2 text-tesla-foreground">{order.customer}</td>
                      <td className="py-2 text-tesla-foreground font-semibold">{order.amount}</td>
                      <td className="py-2">
                        <span className={`px-2 py-1 rounded text-xs ${
                          order.status === '已完成' ? 'bg-tesla-neon-green/20 text-tesla-neon-green' :
                          order.status === '處理中' ? 'bg-tesla-electric-blue/20 text-tesla-electric-blue' :
                          'bg-tesla-energy-orange/20 text-tesla-energy-orange'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="py-2 text-tesla-foreground/70 text-sm">{order.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TeslaSmartSkeleton>
        </TeslaCard>
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story: '真實世界應用範例：展示完整儀表板的階段性載入過程，包含不同類型的骨架屏組合使用。',
      },
    },
  },
};