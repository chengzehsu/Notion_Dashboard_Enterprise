# Tesla Input 組件 - 完整實現指南

## 概述

TeslaInput 是一個具有卓越互動體驗的企業級輸入組件，專為 Tesla 風格的現代化業務儀表板設計。該組件集成了流暢動畫、智能驗證、設備性能適配等先進功能。

## 🚀 核心特性

### 1. Tesla 互動設計
- **流暢聚焦動畫**: 電光邊框效果，GPU 加速實現
- **電光邊框效果**: 動態發光邊框，支持多種狀態
- **微互動回饋機制**: 波紋效果、懸停動畫
- **錯誤狀態動畫**: 震動效果、視覺回饋

### 2. 動畫效能優化
- **GPU 加速邊框動畫**: 使用 `translateZ(0)` 觸發硬體加速
- **60fps 輸入回饋**: 高性能動畫，流暢用戶體驗
- **設備性能適配**: 自動檢測設備性能並調整動畫複雜度
- **動畫降級策略**: 支援 `prefers-reduced-motion` 和低性能設備

### 3. 表單整合
- **React Hook Form 支援**: 完全兼容 React Hook Form
- **完整的驗證狀態**: 內建驗證邏輯，支援多種驗證規則
- **多種輸入類型**: 支援 email, password, tel, url, search 等
- **搜索和過濾優化**: 內建搜索結果顯示和鍵盤導航

## 📁 文件結構

```
/src/components/ui/
├── TeslaInput.tsx              # 主要組件實現
├── TeslaInputExample.tsx       # 使用範例和演示
└── input.tsx                   # 原始 shadcn/ui 輸入組件

/src/hooks/
└── use-tesla-animations.ts     # Tesla 動畫 Hook 集合

/src/styles/
├── tesla-animations.css        # Tesla 動畫樣式定義
└── tesla-branding.css         # Tesla 品牌視覺系統
```

## 🎯 組件 API

### 基礎屬性

```typescript
interface TeslaInputProps {
  // 基礎屬性
  variant?: 'default' | 'search' | 'password' | 'email' | 'number' | 'tel' | 'url'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  
  // 狀態屬性
  isLoading?: boolean
  error?: string | boolean
  success?: boolean
  
  // 動畫屬性
  enableAnimations?: boolean
  enableRipple?: boolean
  enableGlow?: boolean
  
  // 標籤和輔助文字
  label?: string
  helperText?: string
  prefix?: React.ReactNode
  suffix?: React.ReactNode
  
  // 搜索和過濾
  searchResults?: Array<{ id: string; label: string; value: string }>
  onSearchChange?: (query: string) => void
  onSelectResult?: (result: { id: string; label: string; value: string }) => void
  
  // 事件回調
  onFocusIn?: (event: React.FocusEvent<HTMLInputElement>) => void
  onFocusOut?: (event: React.FocusEvent<HTMLInputElement>) => void
  onValidationChange?: (isValid: boolean) => void
}
```

## 🎨 視覺設計系統

### 顏色系統

```css
:root {
  /* Tesla Electric Blue 調色盤 */
  --tesla-electric-blue: #22d3ee;
  --tesla-electric-blue-50: #ecfeff;
  --tesla-electric-blue-100: #cffafe;
  --tesla-electric-blue-200: #a5f3fc;
  --tesla-electric-blue-300: #67e8f9;
  --tesla-electric-blue-400: #22d3ee;
  --tesla-electric-blue-500: #06b6d4;
  --tesla-electric-blue-600: #0891b2;
  --tesla-electric-blue-700: #0e7490;
  --tesla-electric-blue-800: #155e75;
  --tesla-electric-blue-900: #164e63;
  --tesla-electric-blue-950: #083344;
}
```

### 動畫系統

```css
/* 聚焦電光邊框效果 */
@keyframes tesla-input-electric-border {
  0% {
    box-shadow: 
      0 0 0 1px rgba(34, 211, 238, 0.3),
      0 0 20px rgba(34, 211, 238, 0.1);
  }
  50% {
    box-shadow: 
      0 0 0 2px rgba(34, 211, 238, 0.6),
      0 0 30px rgba(34, 211, 238, 0.3);
  }
  100% {
    box-shadow: 
      0 0 0 1px rgba(34, 211, 238, 0.3),
      0 0 20px rgba(34, 211, 238, 0.1);
  }
}

/* 錯誤震動動畫 */
@keyframes tesla-input-error-shake {
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); }
  20%, 40%, 60%, 80% { transform: translateX(4px); }
}
```

## 💡 使用範例

### 基礎用法

```tsx
import { TeslaInput } from '@/components/ui/TeslaInput'

function BasicExample() {
  return (
    <TeslaInput
      label="公司名稱"
      placeholder="請輸入公司名稱"
      helperText="輸入您的公司或組織名稱"
      required
    />
  )
}
```

### 搜索輸入

```tsx
function SearchExample() {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])

  const handleSearchChange = (query: string) => {
    setSearchQuery(query)
    // 執行搜索邏輯
    const filtered = data.filter(item => 
      item.name.toLowerCase().includes(query.toLowerCase())
    )
    setSearchResults(filtered)
  }

  return (
    <TeslaInput
      variant="search"
      label="公司搜索"
      placeholder="搜索公司..."
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
      searchResults={searchResults}
      onSearchChange={handleSearchChange}
      onSelectResult={(result) => {
        setSearchQuery(result.label)
        setSearchResults([])
      }}
    />
  )
}
```

### React Hook Form 整合

```tsx
import { useForm } from 'react-hook-form'

function FormExample() {
  const { register, handleSubmit, formState: { errors } } = useForm()

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <TeslaInput
        {...register('email', { 
          required: '電子郵件為必填',
          pattern: {
            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            message: '請輸入有效的電子郵件地址'
          }
        })}
        label="電子郵件"
        error={errors.email?.message}
        type="email"
        variant="email"
      />
    </form>
  )
}
```

### 驗證和錯誤處理

```tsx
function ValidationExample() {
  const [email, setEmail] = useState('')
  const [isValid, setIsValid] = useState(true)

  return (
    <TeslaInput
      type="email"
      label="電子郵件"
      value={email}
      onChange={(e) => setEmail(e.target.value)}
      error={!isValid ? '請輸入有效的電子郵件地址' : undefined}
      onValidationChange={setIsValid}
      required
    />
  )
}
```

## ⚡ 性能優化

### GPU 加速

```css
.tesla-input {
  transform: translateZ(0); /* 觸發 GPU 加速 */
  will-change: border-color, box-shadow;
}

.tesla-input:focus {
  will-change: border-color, box-shadow;
}

.tesla-input:not(:focus) {
  will-change: auto; /* 節省資源 */
}
```

### 設備性能適配

```typescript
// 自動檢測設備性能
const { shouldReduceAnimations } = useTeslaAnimationPerformance()

// 根據性能調整動畫
const inputClassName = cn(
  'tesla-input',
  {
    'tesla-electric': isFocused && !shouldReduceAnimations,
    'tesla-hover-glow': enableGlow && !shouldReduceAnimations
  }
)
```

### 動畫降級策略

```css
/* 無障礙設計 - 減少動畫 */
@media (prefers-reduced-motion: reduce) {
  .tesla-input-electric-focus,
  .tesla-input-error,
  .tesla-input-success {
    animation: none !important;
  }
}

/* 高對比度模式 */
@media (prefers-contrast: high) {
  .tesla-input {
    border-width: 2px;
  }
  
  .tesla-input:focus {
    border-width: 3px;
  }
}
```

## 🔧 自定義和擴展

### 添加新的輸入變體

```typescript
// 在 TeslaInputProps 中添加新變體
variant?: 'default' | 'search' | 'password' | 'email' | 'number' | 'tel' | 'url' | 'custom'

// 在組件中添加對應樣式
const variantStyles = {
  default: '',
  search: 'pl-10',
  password: 'pr-10',
  custom: 'your-custom-styles'
}
```

### 自定義動畫

```css
/* 添加新的動畫效果 */
@keyframes tesla-input-custom-effect {
  0% { /* 起始狀態 */ }
  100% { /* 結束狀態 */ }
}

.tesla-input-custom {
  animation: tesla-input-custom-effect 0.3s ease-out;
}
```

### 主題定制

```css
:root {
  /* 自定義 Tesla 顏色 */
  --tesla-electric-blue: #your-primary-color;
  --tesla-brand-success: #your-success-color;
  --tesla-brand-error: #your-error-color;
}
```

## 📱 響應式設計

### 移動設備優化

```css
@media (max-width: 768px) {
  .tesla-input {
    /* 簡化動畫以提升性能 */
    animation-duration: 0.2s !important;
  }
  
  .tesla-input-size-md {
    height: 2.75rem; /* 增加觸控目標大小 */
  }
}
```

### 觸控優化

```typescript
// 觸控設備檢測
const isTouchDevice = 'ontouchstart' in window

// 根據設備類型調整互動
<TeslaInput
  enableRipple={!isTouchDevice} // 觸控設備禁用波紋
  enableGlow={!isTouchDevice}   // 觸控設備禁用發光
/>
```

## 🧪 測試建議

### 單元測試

```typescript
// 測試基礎功能
test('renders with label and placeholder', () => {
  render(<TeslaInput label="Test Label" placeholder="Test Placeholder" />)
  expect(screen.getByLabelText('Test Label')).toBeInTheDocument()
  expect(screen.getByPlaceholderText('Test Placeholder')).toBeInTheDocument()
})

// 測試驗證邏輯
test('validates email input', () => {
  const onValidationChange = jest.fn()
  render(
    <TeslaInput 
      type="email" 
      value="invalid-email" 
      onValidationChange={onValidationChange}
    />
  )
  expect(onValidationChange).toHaveBeenCalledWith(false)
})
```

### 視覺測試

```typescript
// Storybook 故事
export const Default = {
  args: {
    label: 'Default Input',
    placeholder: 'Enter text...'
  }
}

export const WithError = {
  args: {
    label: 'Error State',
    error: 'This field is required',
    value: ''
  }
}
```

## 🔍 故障排除

### 常見問題

1. **動畫不流暢**
   - 檢查是否啟用了 GPU 加速
   - 確認 CSS `transform: translateZ(0)` 已應用
   - 檢查設備性能是否觸發了降級策略

2. **搜索結果不顯示**
   - 確認 `searchResults` 陣列格式正確
   - 檢查 `onSearchChange` 回調是否正確實現
   - 驗證 CSS 定位和 z-index 設定

3. **驗證不工作**
   - 檢查 `onValidationChange` 回調是否傳入
   - 確認輸入類型 (`type`) 設定正確
   - 驗證自定義驗證邏輯

### 性能問題

1. **動畫卡頓**
   ```css
   /* 確保 GPU 加速 */
   .tesla-input {
     transform: translateZ(0);
     will-change: transform, opacity;
   }
   ```

2. **記憶體洩漏**
   ```typescript
   // 清理事件監聽器
   useEffect(() => {
     return () => {
       if (timeoutRef.current) {
         clearTimeout(timeoutRef.current)
       }
     }
   }, [])
   ```

## 🚀 未來規劃

### 計劃功能
- [ ] 語音輸入支援
- [ ] 多語言標籤浮動
- [ ] 更多動畫變體
- [ ] A11y 增強功能
- [ ] 原生手機應用整合

### 技術改進
- [ ] Web Components 版本
- [ ] TypeScript 嚴格模式
- [ ] 更好的樹搖優化
- [ ] SSR 相容性改進

---

## 📄 授權

此組件遵循 MIT 授權條款，可自由使用於商業和非商業項目。

## 🤝 貢獻

歡迎提交 Issue 和 Pull Request 來改進這個組件。請遵循現有的代碼風格和測試標準。

---

**Tesla Input 組件** - 為現代化企業應用提供卓越的用戶互動體驗 ⚡