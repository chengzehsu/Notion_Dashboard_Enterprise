/**
 * TeslaCard Storybook 故事
 * 
 * 展示 Tesla 卡片組件的各種佈局和配置
 */

import type { Meta, StoryObj } from '@storybook/react';
import { TeslaCard } from '@/components/ui/TeslaCard';
import { TeslaButton } from '@/components/ui/TeslaButton';
import { TeslaThemeProvider } from '@/components/theme/TeslaThemeProvider';

const meta: Meta<typeof TeslaCard> = {
  title: 'Components/UI/TeslaCard',
  component: TeslaCard,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
Tesla 卡片組件提供靈活的容器佈局，支援標題、內容和操作區域。

## 特色功能
- 🎨 **Tesla 設計語言**: 符合 Tesla 品牌風格的視覺設計
- 🎭 **動畫效果**: 懸停和進入動畫
- 📱 **響應式**: 自適應不同螢幕尺寸
- ♿ **無障礙**: 完整的 ARIA 支援
- 🎯 **靈活佈局**: 支援多種內容組合

## 使用場景
適用於儀表板卡片、設定面板、表單容器等各種佈局需求。
        `,
      },
    },
  },
  decorators: [
    (Story) => (
      <TeslaThemeProvider defaultTheme="dark">
        <div style={{ padding: '20px', maxWidth: '600px' }}>
          <Story />
        </div>
      </TeslaThemeProvider>
    ),
  ],
  tags: ['autodocs'],
  argTypes: {
    title: {
      control: 'text',
      description: '卡片標題',
    },
    description: {
      control: 'text', 
      description: '卡片描述',
    },
    className: {
      control: 'text',
      description: '自定義 CSS 類別',
    },
    children: {
      control: 'text',
      description: '卡片內容',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// 基本範例
export const Default: Story = {
  args: {
    title: '預設卡片',
    children: '這是一個基本的 Tesla 卡片組件。',
  },
};

export const WithDescription: Story = {
  args: {
    title: '功能卡片',
    description: '這張卡片包含標題和描述文字。',
    children: '卡片的主要內容區域可以放置任何 React 元素。',
  },
  parameters: {
    docs: {
      description: {
        story: '包含標題和描述的完整卡片樣式。',
      },
    },
  },
};

// 不同內容類型
export const ContentTypes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '24px', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
      {/* 文字內容 */}
      <TeslaCard title="文字內容">
        <p>這是包含一般文字內容的卡片。</p>
        <p>可以包含多段落文字和格式化內容。</p>
      </TeslaCard>

      {/* 列表內容 */}
      <TeslaCard title="清單內容">
        <ul style={{ paddingLeft: '20px' }}>
          <li>項目一</li>
          <li>項目二</li>
          <li>項目三</li>
        </ul>
      </TeslaCard>

      {/* 按鈕組合 */}
      <TeslaCard title="操作卡片">
        <p style={{ marginBottom: '16px' }}>包含操作按鈕的卡片。</p>
        <div style={{ display: 'flex', gap: '12px' }}>
          <TeslaButton variant="primary" size="sm">確認</TeslaButton>
          <TeslaButton variant="outline" size="sm">取消</TeslaButton>
        </div>
      </TeslaCard>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '展示卡片內容的多種使用方式：純文字、清單、操作按鈕等。',
      },
    },
  },
};

// 統計數據卡片
export const StatsCard: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
      <TeslaCard title="本月銷售">
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--tesla-electric-blue)' }}>
            1,247
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--tesla-muted-foreground)' }}>
            +12.5% 較上月
          </div>
        </div>
      </TeslaCard>

      <TeslaCard title="新客戶">
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--tesla-neon-green)' }}>
            89
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--tesla-muted-foreground)' }}>
            +8.3% 較上月
          </div>
        </div>
      </TeslaCard>

      <TeslaCard title="營收">
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--tesla-foreground)' }}>
            $52.4K
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--tesla-muted-foreground)' }}>
            +15.2% 較上月
          </div>
        </div>
      </TeslaCard>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '統計數據展示卡片，適用於儀表板 KPI 指標。',
      },
    },
  },
};

// 表單卡片
export const FormCard: Story = {
  render: () => (
    <TeslaCard title="使用者設定" description="修改您的個人資料設定">
      <form style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.875rem' }}>
            姓名
          </label>
          <input 
            type="text" 
            defaultValue="張小明"
            style={{ 
              width: '100%', 
              padding: '8px 12px', 
              borderRadius: '6px', 
              border: '1px solid var(--tesla-border)',
              backgroundColor: 'var(--tesla-background)',
              color: 'var(--tesla-foreground)',
            }}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.875rem' }}>
            電子郵件
          </label>
          <input 
            type="email" 
            defaultValue="zhang@example.com"
            style={{ 
              width: '100%', 
              padding: '8px 12px', 
              borderRadius: '6px', 
              border: '1px solid var(--tesla-border)',
              backgroundColor: 'var(--tesla-background)',
              color: 'var(--tesla-foreground)',
            }}
          />
        </div>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <TeslaButton variant="outline" size="sm">取消</TeslaButton>
          <TeslaButton variant="primary" size="sm">儲存</TeslaButton>
        </div>
      </form>
    </TeslaCard>
  ),
  parameters: {
    docs: {
      description: {
        story: '表單容器卡片，適用於設定頁面和資料輸入。',
      },
    },
  },
};

// 無標題卡片
export const NoTitle: Story = {
  args: {
    children: (
      <div style={{ textAlign: 'center', padding: '20px' }}>
        <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>🚀</div>
        <h3 style={{ margin: '0 0 8px 0' }}>歡迎使用 Tesla 設計系統</h3>
        <p style={{ margin: 0, color: 'var(--tesla-muted-foreground)' }}>
          開始探索未來科技的設計語言
        </p>
      </div>
    ),
  },
  parameters: {
    docs: {
      description: {
        story: '無標題的簡潔卡片，適用於歡迎頁面或特殊內容展示。',
      },
    },
  },
};

// 複雜佈局
export const ComplexLayout: Story = {
  render: () => (
    <TeslaCard title="專案進度" description="Q4 產品開發里程碑">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* 進度指標 */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.875rem' }}>總體進度</span>
            <span style={{ fontSize: '0.875rem', fontWeight: 'bold' }}>75%</span>
          </div>
          <div style={{ 
            width: '100%', 
            height: '8px', 
            backgroundColor: 'var(--tesla-muted)', 
            borderRadius: '4px',
            overflow: 'hidden'
          }}>
            <div style={{ 
              width: '75%', 
              height: '100%', 
              backgroundColor: 'var(--tesla-electric-blue)',
              transition: 'width 0.3s ease'
            }} />
          </div>
        </div>

        {/* 任務列表 */}
        <div>
          <h4 style={{ margin: '0 0 12px 0', fontSize: '1rem' }}>近期任務</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              { task: 'UI 設計完成', status: '已完成', color: 'var(--tesla-neon-green)' },
              { task: '前端開發', status: '進行中', color: 'var(--tesla-electric-blue)' },
              { task: '後端整合', status: '待開始', color: 'var(--tesla-muted-foreground)' },
            ].map((item, index) => (
              <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.875rem' }}>{item.task}</span>
                <span style={{ 
                  fontSize: '0.75rem', 
                  color: item.color,
                  fontWeight: 'medium'
                }}>
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 操作按鈕 */}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
          <TeslaButton variant="outline" size="sm">查看詳情</TeslaButton>
          <TeslaButton variant="primary" size="sm">更新進度</TeslaButton>
        </div>
      </div>
    </TeslaCard>
  ),
  parameters: {
    docs: {
      description: {
        story: '複雜的卡片佈局範例，包含進度指標、任務列表和操作按鈕。',
      },
    },
  },
};

// 響應式測試
export const ResponsiveTest: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
      {Array.from({ length: 6 }, (_, i) => (
        <TeslaCard 
          key={i} 
          title={`卡片 ${i + 1}`}
          description={`這是第 ${i + 1} 張測試卡片`}
        >
          <p>響應式佈局測試內容。</p>
          <TeslaButton variant={i % 2 === 0 ? 'primary' : 'secondary'} size="sm" fullWidth>
            操作按鈕
          </TeslaButton>
        </TeslaCard>
      ))}
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '響應式佈局測試：6張卡片在不同螢幕尺寸下的自適應表現。',
      },
    },
  },
};