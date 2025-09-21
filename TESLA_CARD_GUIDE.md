# 🚗⚡ Tesla Card Component 使用指南

## 概述

TeslaCard 是一個基於 Tesla 設計語言的企業級卡片組件系統，專為現代化業務儀表板設計。它整合了 UX/UI 最佳實踐、完整的無障礙支援和流暢的微互動。

## 🎨 設計特色

### UX/UI 設計原則
- **響應式設計模式**: Mobile-first approach，自適應所有設備
- **Tesla 品牌一致性**: Electric Blue 主色調和完整視覺系統
- **優化的視覺層次**: 清晰的信息架構和內容組織
- **流暢的微互動**: 60fps 動畫和平滑過渡效果

### 無障礙支援 (WCAG 2.1 AA)
- **語義化 HTML**: 正確的標籤結構和角色定義
- **鍵盤導航**: 完整的 Tab 鍵和 Enter/Space 支援
- **螢幕閱讀器友好**: ARIA 標籤和描述
- **高對比度模式**: 自動適應系統偏好
- **動畫減少偏好**: 尊重使用者的動畫偏好設定

## 📦 組件結構

```typescript
import {
  TeslaCard,
  TeslaCardHeader,
  TeslaCardTitle,
  TeslaCardDescription,
  TeslaCardContent,
  TeslaCardFooter,
  TeslaKPICard,
  TeslaChartCard,
} from '@/components/ui/TeslaCard'
```

## 🚀 基本使用

### 基礎卡片
```tsx
<TeslaCard>
  <TeslaCardHeader>
    <TeslaCardTitle>卡片標題</TeslaCardTitle>
    <TeslaCardDescription>卡片描述文字</TeslaCardDescription>
  </TeslaCardHeader>
  <TeslaCardContent>
    <p>卡片內容區域</p>
  </TeslaCardContent>
  <TeslaCardFooter>
    <button>行動按鈕</button>
  </TeslaCardFooter>
</TeslaCard>
```

### 互動式卡片
```tsx
<TeslaCard
  variant="interactive"
  interactive
  onCardClick={() => console.log('卡片被點擊')}
  aria-label="點擊查看詳細資訊"
>
  <TeslaCardContent>
    點擊我開始互動
  </TeslaCardContent>
</TeslaCard>
```

## 🎭 變體選項

### 視覺變體
- `default`: 標準企業級外觀
- `glow`: 發光效果，適合重要內容
- `success`: 成功狀態，綠色主題
- `warning`: 警告狀態，橙色主題
- `error`: 錯誤狀態，紅色主題
- `glass`: 玻璃擬態效果
- `minimal`: 簡約設計
- `elevated`: 高架效果，重要卡片
- `business`: 商務變體，漸層背景
- `interactive`: 互動式卡片
- `kpi`: KPI 數據展示專用

### 尺寸選項
- `xs`: 極小間距 (12px)
- `sm`: 小間距 (16px)
- `default`: 標準間距 (24px)
- `lg`: 大間距 (32px)
- `xl`: 極大間距 (40px)

### 動畫選項
- `none`: 無動畫
- `pulse`: 脈動效果
- `glow`: 發光動畫
- `entrance`: 入場動畫
- `bounce`: 彈跳效果
- `magnetic`: 磁性吸引效果

### 圓角選項
- `none`: 無圓角
- `sm`: 小圓角 (2px)
- `default`: 標準圓角 (12px)
- `lg`: 大圓角 (16px)
- `xl`: 超大圓角 (24px)
- `full`: 超級圓角 (24px)

## 🎯 專用組件

### KPI 卡片
```tsx
<TeslaKPICard
  label="月度營收"
  value="2,500,000"
  trend="up"
  changePercent={15.3}
  formatter={(value) => `NT$ ${value.toLocaleString()}`}
  icon={<DollarSign />}
/>
```

### 圖表卡片
```tsx
<TeslaChartCard
  title="銷售趨勢"
  description="過去 12 個月的銷售數據"
  chartHeight="400px"
  toolbar={<RefreshButton />}
>
  <YourChartComponent />
</TeslaChartCard>
```

## 📱 響應式設計

### 自適應間距
卡片會根據螢幕尺寸自動調整間距：
- 手機: 緊湊間距
- 平板: 中等間距
- 桌面: 寬鬆間距

### 觸控優化
- 最小觸控目標: 44x44px (符合 Apple 和 Google 標準)
- 觸控反饋: 即時視覺回應
- 手勢支援: 點擊和長按

## ♿ 無障礙最佳實踐

### 鍵盤導航
```tsx
<TeslaCard
  interactive
  role="button"
  tabIndex={0}
  aria-label="開啟設定面板"
  onKeyDown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      // 處理鍵盤啟動
    }
  }}
>
  內容
</TeslaCard>
```

### 語義化結構
```tsx
<TeslaCard role="region" aria-labelledby="card-title">
  <TeslaCardHeader>
    <TeslaCardTitle id="card-title" level={2}>
      重要通知
    </TeslaCardTitle>
  </TeslaCardHeader>
  <TeslaCardContent>
    <p>通知內容</p>
  </TeslaCardContent>
</TeslaCard>
```

### 螢幕閱讀器支援
```tsx
<TeslaCard aria-describedby="card-help">
  <TeslaCardContent>
    卡片內容
    <div id="card-help" className="sr-only">
      此卡片包含重要的系統狀態資訊
    </div>
  </TeslaCardContent>
</TeslaCard>
```

## 🎨 主題和自訂

### 主題覆蓋
```tsx
<TeslaCard themeOverride="dark">
  強制使用暗色主題
</TeslaCard>
```

### 動畫延遲
```tsx
<TeslaCard
  animation="entrance"
  animationDelay={200}
>
  延遲 200ms 後開始動畫
</TeslaCard>
```

### 載入狀態
```tsx
<TeslaCard loading>
  載入中時會顯示 Tesla 風格的載入動畫
</TeslaCard>
```

## 🔧 進階功能

### 狀態管理
```tsx
const [selected, setSelected] = useState(false)
const [focused, setFocused] = useState(false)

<TeslaCard
  selected={selected}
  focused={focused}
  onCardClick={() => setSelected(!selected)}
>
  狀態控制卡片
</TeslaCard>
```

### 條件式渲染
```tsx
<TeslaCard
  variant={hasError ? 'error' : 'default'}
  glow={isImportant}
  animation={isNew ? 'entrance' : 'none'}
>
  動態樣式卡片
</TeslaCard>
```

### 組合模式
```tsx
<div className="tesla-grid tesla-grid-cols-1 md:tesla-grid-cols-2 lg:tesla-grid-cols-3">
  {data.map((item, index) => (
    <TeslaCard
      key={item.id}
      variant="business"
      animation="entrance"
      animationDelay={index * 100}
    >
      <TeslaCardContent>
        {item.content}
      </TeslaCardContent>
    </TeslaCard>
  ))}
</div>
```

## 🌟 最佳實踐

### 性能優化
1. **懶載入**: 大量卡片時使用虛擬滾動
2. **動畫減少**: 尊重使用者的 `prefers-reduced-motion` 設定
3. **圖片優化**: 使用 Next.js Image 組件

### UX 設計
1. **視覺層次**: 重要內容使用 `elevated` 或 `glow` 變體
2. **操作反饋**: 互動元素提供即時視覺回應
3. **錯誤處理**: 錯誤狀態使用 `error` 變體並提供清晰說明

### 無障礙
1. **語義標記**: 正確使用 HTML5 語義元素
2. **焦點管理**: 確保鍵盤焦點順序合理
3. **色彩對比**: 確保文字與背景對比度 ≥ 4.5:1

## 🔗 相關資源

- [Tesla 設計系統文件](./tesla-design-system.css)
- [Tesla 動畫系統](./tesla-animations.css)
- [Tesla 色彩系統](./tesla-colors.css)
- [Tesla 無障礙指南](./tesla-accessibility.css)

## 📝 版本更新

### v2.0.0 (最新)
- ✨ 全新 UX/UI 設計
- ♿ WCAG 2.1 AA 無障礙支援
- 📱 完整響應式設計
- 🎭 新增 KPI 和圖表專用組件
- 🎨 Tesla 品牌色彩系統整合
- ⚡ 性能優化和 GPU 加速