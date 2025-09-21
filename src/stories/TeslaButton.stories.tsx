/**
 * TeslaButton Storybook 故事
 * 
 * 展示 Tesla 按鈕組件的各種狀態和配置
 */

import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { 
  TeslaButton, 
  TeslaButtonGroup, 
  TeslaIconButton, 
  TeslaFab 
} from '@/components/ui/TeslaButton';
import { TeslaThemeProvider } from '@/components/theme/TeslaThemeProvider';

// 圖示組件範例
const StarIcon = () => <span>⭐</span>;
const SettingsIcon = () => <span>⚙️</span>;
const PlusIcon = () => <span>+</span>;
const ArrowIcon = () => <span>→</span>;

const meta: Meta<typeof TeslaButton> = {
  title: 'Components/UI/TeslaButton',
  component: TeslaButton,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
Tesla 按鈕組件提供三種主要變體：primary、secondary 和 outline。
每個按鈕都包含 Tesla 風格的動畫效果和完整的無障礙支援。

## 特色功能
- 🎨 **三種變體**: Primary、Secondary、Outline
- 🎭 **動畫效果**: 懸停、點擊和載入動畫
- ♿ **無障礙**: 完整的 ARIA 支援和鍵盤導航
- 📱 **響應式**: 支援多種尺寸和螢幕適配
- ⚡ **高性能**: GPU 加速動畫和效能優化

## 設計原則
按鈕設計遵循 Tesla 的極簡美學，強調功能性和未來感。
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
      options: ['primary', 'secondary', 'outline'],
      description: '按鈕變體',
      table: {
        type: { summary: 'primary | secondary | outline' },
        defaultValue: { summary: 'primary' },
      },
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: '按鈕尺寸',
      table: {
        type: { summary: 'sm | md | lg' },
        defaultValue: { summary: 'md' },
      },
    },
    loading: {
      control: 'boolean',
      description: '載入狀態',
    },
    disabled: {
      control: 'boolean',
      description: '禁用狀態',
    },
    fullWidth: {
      control: 'boolean',
      description: '全寬模式',
    },
    children: {
      control: 'text',
      description: '按鈕文字內容',
    },
  },
  args: {
    onClick: fn(),
    children: 'Tesla Button',
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// 基本範例
export const Default: Story = {
  args: {
    children: '預設按鈕',
  },
};

export const Primary: Story = {
  args: {
    variant: 'primary',
    children: '主要按鈕',
  },
  parameters: {
    docs: {
      description: {
        story: '主要按鈕使用 Tesla Electric Blue 作為背景色，適用於主要操作。',
      },
    },
  },
};

export const Secondary: Story = {
  args: {
    variant: 'secondary',
    children: '次要按鈕',
  },
  parameters: {
    docs: {
      description: {
        story: '次要按鈕使用灰色背景，適用於輔助操作。',
      },
    },
  },
};

export const Outline: Story = {
  args: {
    variant: 'outline',
    children: '外框按鈕',
  },
  parameters: {
    docs: {
      description: {
        story: '外框按鈕只有邊框，適用於不太重要的操作。',
      },
    },
  },
};

// 尺寸變體
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
      <TeslaButton size="sm">小按鈕</TeslaButton>
      <TeslaButton size="md">中按鈕</TeslaButton>
      <TeslaButton size="lg">大按鈕</TeslaButton>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Tesla 按鈕支援三種尺寸：sm（小）、md（中）、lg（大）。',
      },
    },
  },
};

// 狀態變體
export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
      <TeslaButton>正常狀態</TeslaButton>
      <TeslaButton loading>載入中</TeslaButton>
      <TeslaButton disabled>已禁用</TeslaButton>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '按鈕的不同狀態：正常、載入中、已禁用。載入狀態會顯示動畫效果。',
      },
    },
  },
};

// 圖示按鈕
export const WithIcons: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
      <TeslaButton startIcon={<StarIcon />}>
        前置圖示
      </TeslaButton>
      <TeslaButton endIcon={<ArrowIcon />}>
        後置圖示
      </TeslaButton>
      <TeslaButton 
        startIcon={<StarIcon />} 
        endIcon={<ArrowIcon />}
      >
        雙圖示
      </TeslaButton>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '按鈕可以包含前置圖示、後置圖示，或同時包含兩者。',
      },
    },
  },
};

// 全寬按鈕
export const FullWidth: Story = {
  render: () => (
    <div style={{ width: '300px' }}>
      <TeslaButton fullWidth>
        全寬按鈕
      </TeslaButton>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '全寬按鈕會佔滿父容器的寬度，適用於表單或卡片場景。',
      },
    },
  },
};

// 按鈕組
export const ButtonGroup: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h4 style={{ marginBottom: '16px', color: 'var(--tesla-foreground)' }}>
          水平按鈕組
        </h4>
        <TeslaButtonGroup>
          <TeslaButton>選項一</TeslaButton>
          <TeslaButton>選項二</TeslaButton>
          <TeslaButton>選項三</TeslaButton>
        </TeslaButtonGroup>
      </div>
      
      <div>
        <h4 style={{ marginBottom: '16px', color: 'var(--tesla-foreground)' }}>
          垂直按鈕組
        </h4>
        <TeslaButtonGroup orientation="vertical">
          <TeslaButton>選項一</TeslaButton>
          <TeslaButton>選項二</TeslaButton>
          <TeslaButton>選項三</TeslaButton>
        </TeslaButtonGroup>
      </div>
      
      <div>
        <h4 style={{ marginBottom: '16px', color: 'var(--tesla-foreground)' }}>
          統一變體
        </h4>
        <TeslaButtonGroup variant="secondary">
          <TeslaButton>次要一</TeslaButton>
          <TeslaButton>次要二</TeslaButton>
          <TeslaButton>次要三</TeslaButton>
        </TeslaButtonGroup>
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'TeslaButtonGroup 可以將多個按鈕組合在一起，支援水平和垂直佈局。',
      },
    },
  },
};

// 圖示按鈕
export const IconButton: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
      <TeslaIconButton 
        icon={<SettingsIcon />}
        aria-label="設定"
      />
      <TeslaIconButton 
        icon={<StarIcon />}
        variant="secondary"
        aria-label="收藏"
      />
      <TeslaIconButton 
        icon={<PlusIcon />}
        variant="outline"
        size="lg"
        aria-label="新增"
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'TeslaIconButton 專為純圖示按鈕設計，具有圓形外觀和適當的點擊區域。',
      },
    },
  },
};

// 浮動操作按鈕
export const FloatingActionButton: Story = {
  render: () => (
    <div style={{ 
      position: 'relative', 
      width: '400px', 
      height: '300px', 
      border: '1px dashed #333',
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '14px',
      color: '#888'
    }}>
      <span>模擬頁面內容區域</span>
      
      {/* 不同位置的 FAB */}
      <TeslaFab 
        icon={<PlusIcon />}
        position="bottom-right"
        aria-label="新增項目"
      />
      
      <TeslaFab 
        icon={<StarIcon />}
        position="bottom-left"
        variant="secondary"
        aria-label="收藏"
      />
      
      <TeslaFab 
        icon={<SettingsIcon />}
        label="設定"
        extended
        position="top-right"
        aria-label="開啟設定"
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'TeslaFab（浮動操作按鈕）可以固定在頁面的四個角落，支援擴展模式顯示文字標籤。',
      },
    },
  },
};

// 互動測試
export const InteractionTest: Story = {
  render: () => {
    const [count, setCount] = React.useState(0);
    
    return (
      <div style={{ textAlign: 'center' }}>
        <div style={{ 
          fontSize: '24px', 
          marginBottom: '20px',
          color: 'var(--tesla-foreground)'
        }}>
          點擊次數: {count}
        </div>
        <TeslaButton 
          onClick={() => setCount(count + 1)}
          startIcon={<StarIcon />}
        >
          點擊我 +1
        </TeslaButton>
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story: '互動測試範例，展示按鈕的點擊事件處理。',
      },
    },
  },
};

// 性能測試（大量按鈕）
export const PerformanceTest: Story = {
  render: () => (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
      gap: '8px',
      maxWidth: '600px'
    }}>
      {Array.from({ length: 50 }, (_, i) => (
        <TeslaButton 
          key={i}
          size="sm"
          variant={i % 3 === 0 ? 'primary' : i % 3 === 1 ? 'secondary' : 'outline'}
        >
          按鈕 {i + 1}
        </TeslaButton>
      ))}
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '性能測試：50個按鈕的渲染性能展示。',
      },
    },
  },
};