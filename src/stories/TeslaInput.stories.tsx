/**
 * TeslaInput Storybook Stories
 * 
 * 完整展示 Tesla Input 組件的所有功能和使用案例
 * 包含各種輸入類型、驗證狀態、動畫效果和搜索功能
 */

import type { Meta, StoryObj } from '@storybook/react';
import { useState, useCallback } from 'react';
import { TeslaInput } from '@/components/ui/TeslaInput';
import { TeslaThemeProvider } from '@/components/theme/TeslaThemeProvider';

const meta: Meta<typeof TeslaInput> = {
  title: 'Components/UI/TeslaInput',
  component: TeslaInput,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
Tesla Input 組件是一個功能豐富的表單輸入組件，具有 Tesla 設計語言的視覺效果和互動體驗。

## 🚀 核心特色

### 🎨 Tesla 設計語言
- **電光邊框效果**: 聚焦時的流暢邊框動畫
- **微互動回饋**: 豐富的視覺和觸覺反饋
- **統一色彩系統**: 符合 Tesla 品牌的配色方案

### ⚡ 性能優化
- **GPU 加速動畫**: 60fps 流暢體驗
- **設備性能適配**: 自動根據設備性能調整動畫複雜度
- **動畫降級策略**: 支援 prefers-reduced-motion

### 🧠 智能驗證
- **即時驗證**: 輸入時實時驗證和回饋
- **多種驗證類型**: Email、電話、URL 等自動驗證
- **自定義驗證**: 支援自定義驗證邏輯

### 🔍 搜索功能
- **智能建議**: 支援搜索結果展示
- **鍵盤導航**: 完整的鍵盤操作支援
- **結果選擇**: 支援點擊和鍵盤選擇

### ♿ 無障礙支援
- **完整 ARIA**: 符合 WCAG 2.1 AA 標準
- **鍵盤導航**: 完整的鍵盤操作支援
- **螢幕閱讀器**: 優化的語義結構

## 🎯 使用場景
適用於所有表單輸入場景：登入表單、搜索框、設定頁面、資料輸入等。
        `,
      },
    },
  },
  decorators: [
    (Story) => (
      <TeslaThemeProvider defaultTheme="dark">
        <div style={{ padding: '40px', minWidth: '400px', maxWidth: '600px' }}>
          <Story />
        </div>
      </TeslaThemeProvider>
    ),
  ],
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'search', 'password', 'email', 'number', 'tel', 'url'],
      description: '輸入類型變體',
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl'],
      description: '組件尺寸',
    },
    label: {
      control: 'text',
      description: '輸入框標籤',
    },
    placeholder: {
      control: 'text',
      description: '佔位符文字',
    },
    helperText: {
      control: 'text',
      description: '輔助說明文字',
    },
    error: {
      control: 'text',
      description: '錯誤訊息',
    },
    success: {
      control: 'boolean',
      description: '成功狀態',
    },
    disabled: {
      control: 'boolean',
      description: '禁用狀態',
    },
    required: {
      control: 'boolean',
      description: '必填欄位',
    },
    isLoading: {
      control: 'boolean',
      description: '載入狀態',
    },
    enableAnimations: {
      control: 'boolean',
      description: '啟用動畫效果',
    },
    enableRipple: {
      control: 'boolean',
      description: '啟用波紋效果',
    },
    enableGlow: {
      control: 'boolean',
      description: '啟用發光效果',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// === 基本範例 ===

export const Default: Story = {
  args: {
    label: '基本輸入',
    placeholder: '請輸入內容...',
    helperText: '這是一個基本的 Tesla 輸入組件',
  },
};

export const Sizes: Story = {
  render: () => (
    <div className="space-y-6">
      <TeslaInput
        label="小尺寸 (sm)"
        placeholder="小尺寸輸入框"
        size="sm"
      />
      <TeslaInput
        label="中尺寸 (md)"
        placeholder="中尺寸輸入框"
        size="md"
      />
      <TeslaInput
        label="大尺寸 (lg)"
        placeholder="大尺寸輸入框"
        size="lg"
      />
      <TeslaInput
        label="特大尺寸 (xl)"
        placeholder="特大尺寸輸入框"
        size="xl"
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '展示 TeslaInput 的四種尺寸選項：sm、md、lg、xl。',
      },
    },
  },
};

// === 輸入類型變體 ===

export const InputVariants: Story = {
  render: () => (
    <div className="space-y-6">
      <TeslaInput
        variant="default"
        label="預設輸入"
        placeholder="一般文字輸入"
      />
      <TeslaInput
        variant="search"
        label="搜索輸入"
        placeholder="搜索內容..."
      />
      <TeslaInput
        variant="password"
        label="密碼輸入"
        placeholder="請輸入密碼"
        type="password"
      />
      <TeslaInput
        variant="email"
        label="電子郵件"
        placeholder="your@email.com"
        type="email"
      />
      <TeslaInput
        variant="number"
        label="數字輸入"
        placeholder="輸入數字"
        type="number"
      />
      <TeslaInput
        variant="tel"
        label="電話號碼"
        placeholder="0912-345-678"
        type="tel"
      />
      <TeslaInput
        variant="url"
        label="網址輸入"
        placeholder="https://example.com"
        type="url"
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '展示不同輸入類型的變體，每種都有對應的圖標和驗證邏輯。',
      },
    },
  },
};

// === 狀態展示 ===

export const States: Story = {
  render: () => (
    <div className="space-y-6">
      <TeslaInput
        label="正常狀態"
        placeholder="正常輸入狀態"
        helperText="這是正常的輸入狀態"
      />
      <TeslaInput
        label="成功狀態"
        placeholder="驗證成功"
        value="valid@email.com"
        success={true}
        helperText="驗證成功！"
      />
      <TeslaInput
        label="錯誤狀態"
        placeholder="驗證失敗"
        value="invalid-email"
        error="請輸入有效的電子郵件地址"
      />
      <TeslaInput
        label="載入狀態"
        placeholder="正在載入..."
        isLoading={true}
        helperText="正在驗證輸入內容"
      />
      <TeslaInput
        label="禁用狀態"
        placeholder="無法輸入"
        disabled={true}
        helperText="此欄位暫時無法使用"
      />
      <TeslaInput
        label="必填欄位"
        placeholder="必須填寫"
        required={true}
        helperText="此欄位為必填"
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '展示 TeslaInput 的各種狀態：正常、成功、錯誤、載入、禁用、必填。',
      },
    },
  },
};

// === 即時驗證範例 ===

export const ValidationExample: Story = {
  render: () => {
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [url, setUrl] = useState('');

    return (
      <div className="space-y-6">
        <TeslaInput
          variant="email"
          label="電子郵件驗證"
          placeholder="輸入您的電子郵件"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required={true}
          helperText="請輸入有效的電子郵件地址"
        />
        <TeslaInput
          variant="tel"
          label="電話號碼驗證"
          placeholder="輸入您的電話號碼"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required={true}
          helperText="請輸入有效的電話號碼"
        />
        <TeslaInput
          variant="url"
          label="網址驗證"
          placeholder="輸入網站網址"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          helperText="請輸入有效的網址 (例：https://example.com)"
        />
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story: '展示即時驗證功能：當輸入內容時自動驗證格式並提供視覺回饋。',
      },
    },
  },
};

// === 搜索功能範例 ===

export const SearchExample: Story = {
  render: () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<Array<{ id: string; label: string; value: string }>>([]);

    // 模擬搜索資料
    const mockData = [
      { id: '1', label: 'Tesla Model S', value: 'model-s' },
      { id: '2', label: 'Tesla Model 3', value: 'model-3' },
      { id: '3', label: 'Tesla Model X', value: 'model-x' },
      { id: '4', label: 'Tesla Model Y', value: 'model-y' },
      { id: '5', label: 'Tesla Cybertruck', value: 'cybertruck' },
      { id: '6', label: 'Tesla Semi', value: 'semi' },
      { id: '7', label: 'Tesla Roadster', value: 'roadster' },
    ];

    const handleSearchChange = useCallback((query: string) => {
      setSearchQuery(query);
      
      if (query.length > 0) {
        const filtered = mockData.filter(item =>
          item.label.toLowerCase().includes(query.toLowerCase())
        );
        setSearchResults(filtered);
      } else {
        setSearchResults([]);
      }
    }, []);

    const handleSelectResult = useCallback((result: { id: string; label: string; value: string }) => {
      setSearchQuery(result.label);
      setSearchResults([]);
    }, []);

    return (
      <div className="space-y-6">
        <TeslaInput
          variant="search"
          label="Tesla 車型搜索"
          placeholder="搜索 Tesla 車型..."
          value={searchQuery}
          searchResults={searchResults}
          onSearchChange={handleSearchChange}
          onSelectResult={handleSelectResult}
          helperText="輸入車型名稱進行搜索，支援鍵盤導航"
        />
        
        <div className="text-sm text-tesla-foreground/60">
          <p><strong>搜索提示：</strong></p>
          <ul className="list-disc list-inside space-y-1 mt-2">
            <li>輸入 "Model" 查看所有 Model 系列</li>
            <li>使用 ↑↓ 鍵導航搜索結果</li>
            <li>按 Enter 選擇，按 Esc 關閉</li>
            <li>也可以直接點擊選擇結果</li>
          </ul>
        </div>
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story: '展示搜索功能：支援即時搜索、鍵盤導航和結果選擇。',
      },
    },
  },
};

// === 前綴後綴組件 ===

export const PrefixSuffix: Story = {
  render: () => (
    <div className="space-y-6">
      <TeslaInput
        label="網站網址"
        placeholder="example"
        prefix={
          <span className="text-tesla-foreground/60 text-sm">https://</span>
        }
        suffix={
          <span className="text-tesla-foreground/60 text-sm">.com</span>
        }
        helperText="輸入您的網站域名"
      />
      
      <TeslaInput
        label="金額"
        placeholder="0.00"
        type="number"
        prefix={
          <span className="text-tesla-foreground/60">NT$</span>
        }
        suffix={
          <button className="text-tesla-electric-blue hover:text-tesla-electric-blue/80 text-sm">
            清除
          </button>
        }
        helperText="輸入金額（新台幣）"
      />
      
      <TeslaInput
        label="自定義圖標"
        placeholder="搜索..."
        prefix={
          <svg className="w-4 h-4 text-tesla-foreground/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        }
        suffix={
          <div className="flex items-center gap-1">
            <kbd className="px-2 py-1 text-xs bg-tesla-muted rounded border">⌘</kbd>
            <kbd className="px-2 py-1 text-xs bg-tesla-muted rounded border">K</kbd>
          </div>
        }
        helperText="支援自定義前綴和後綴內容"
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '展示前綴和後綴功能：支援文字、圖標、按鈕等各種內容。',
      },
    },
  },
};

// === 動畫效果展示 ===

export const AnimationDemo: Story = {
  render: () => (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-tesla-foreground">完整動畫效果</h3>
        <TeslaInput
          label="聚焦動畫"
          placeholder="點擊查看聚焦效果"
          enableAnimations={true}
          enableRipple={true}
          enableGlow={true}
          helperText="完整的 Tesla 動畫體驗"
        />
      </div>
      
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-tesla-foreground">簡化動畫（性能模式）</h3>
        <TeslaInput
          label="簡化動畫"
          placeholder="減少動畫效果"
          enableAnimations={true}
          enableRipple={false}
          enableGlow={false}
          helperText="適合低性能設備的簡化動畫"
        />
      </div>
      
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-tesla-foreground">無動畫模式</h3>
        <TeslaInput
          label="靜態模式"
          placeholder="無任何動畫效果"
          enableAnimations={false}
          enableRipple={false}
          enableGlow={false}
          helperText="完全靜態，適合無障礙需求"
        />
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '展示不同動畫模式：完整動畫、簡化動畫和無動畫模式，適應不同性能需求。',
      },
    },
  },
};

// === 表單範例 ===

export const FormExample: Story = {
  render: () => {
    const [formData, setFormData] = useState({
      name: '',
      email: '',
      phone: '',
      website: '',
      message: '',
    });

    const handleInputChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setFormData(prev => ({
        ...prev,
        [field]: e.target.value
      }));
    };

    return (
      <div className="space-y-6 max-w-md">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-tesla-foreground mb-2">聯絡表單</h2>
          <p className="text-tesla-foreground/60">請填寫以下資訊，我們會儘快與您聯繫</p>
        </div>
        
        <TeslaInput
          label="姓名"
          placeholder="請輸入您的姓名"
          value={formData.name}
          onChange={handleInputChange('name')}
          required={true}
        />
        
        <TeslaInput
          variant="email"
          label="電子郵件"
          placeholder="your@email.com"
          value={formData.email}
          onChange={handleInputChange('email')}
          required={true}
        />
        
        <TeslaInput
          variant="tel"
          label="電話號碼"
          placeholder="0912-345-678"
          value={formData.phone}
          onChange={handleInputChange('phone')}
        />
        
        <TeslaInput
          variant="url"
          label="網站"
          placeholder="https://yourwebsite.com"
          value={formData.website}
          onChange={handleInputChange('website')}
          helperText="選填：您的個人或公司網站"
        />
        
        <div className="pt-4">
          <button className="w-full px-6 py-3 bg-tesla-electric-blue text-white rounded-lg font-medium hover:bg-tesla-electric-blue/90 transition-colors">
            送出表單
          </button>
        </div>
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story: '完整的表單範例：展示 TeslaInput 在實際表單中的應用。',
      },
    },
  },
};

// === 響應式測試 ===

export const ResponsiveTest: Story = {
  render: () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <TeslaInput
          label="左側輸入"
          placeholder="響應式佈局測試"
          helperText="在不同螢幕尺寸下測試"
        />
        <TeslaInput
          label="右側輸入"
          placeholder="響應式佈局測試"
          helperText="自適應寬度調整"
        />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <TeslaInput
          label="第一欄"
          placeholder="三欄佈局"
          size="sm"
        />
        <TeslaInput
          label="第二欄"
          placeholder="三欄佈局"
          size="sm"
        />
        <TeslaInput
          label="第三欄"
          placeholder="三欄佈局"
          size="sm"
        />
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '響應式佈局測試：在不同螢幕尺寸下的自適應表現。',
      },
    },
  },
};

// === 性能與無障礙 ===

export const AccessibilityDemo: Story = {
  render: () => (
    <div className="space-y-6">
      <div className="p-4 bg-tesla-muted/20 rounded-lg">
        <h3 className="text-lg font-semibold text-tesla-foreground mb-3">無障礙特性</h3>
        <ul className="text-sm text-tesla-foreground/70 space-y-2">
          <li>✅ 完整的 ARIA 標籤和角色</li>
          <li>✅ 鍵盤導航支援（Tab、Arrow keys、Enter、Esc）</li>
          <li>✅ 螢幕閱讀器優化</li>
          <li>✅ 高對比度模式支援</li>
          <li>✅ 動畫減少模式（prefers-reduced-motion）</li>
          <li>✅ 焦點管理和視覺指示</li>
        </ul>
      </div>
      
      <TeslaInput
        label="無障礙示範"
        placeholder="試試使用 Tab 鍵導航"
        helperText="此組件完全支援鍵盤導航和螢幕閱讀器"
        required={true}
      />
      
      <div className="p-4 bg-tesla-electric-blue/10 rounded-lg">
        <h4 className="font-semibold text-tesla-foreground mb-2">鍵盤快捷鍵</h4>
        <div className="text-sm text-tesla-foreground/70 space-y-1">
          <div><kbd className="px-2 py-1 bg-tesla-muted rounded text-xs">Tab</kbd> 移動到下一個元素</div>
          <div><kbd className="px-2 py-1 bg-tesla-muted rounded text-xs">Shift+Tab</kbd> 移動到上一個元素</div>
          <div><kbd className="px-2 py-1 bg-tesla-muted rounded text-xs">↑↓</kbd> 搜索結果導航</div>
          <div><kbd className="px-2 py-1 bg-tesla-muted rounded text-xs">Enter</kbd> 選擇搜索結果</div>
          <div><kbd className="px-2 py-1 bg-tesla-muted rounded text-xs">Esc</kbd> 關閉搜索結果</div>
        </div>
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '無障礙功能展示：完整的鍵盤導航、螢幕閱讀器支援和 ARIA 標籤。',
      },
    },
  },
};