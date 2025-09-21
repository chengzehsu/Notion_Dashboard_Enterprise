# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 🚀 Tesla 風格企業級業務總監儀表板

這是一個基於 **《The Model》方法論** 打造的現代化業務分析平台，採用 Tesla 設計語言和企業級架構模式。

### 系統狀態
- ✅ **生產就緒**: 已修復所有 Webpack 模塊加載錯誤和 SSR 水合問題
- ✅ **性能優化**: 混合渲染模式，首屏載入 < 5 秒
- ✅ **數據完整**: 5 個企業級 Notion 資料庫全面整合
- ✅ **Tesla 設計**: 完整的品牌視覺系統和動畫引擎

## 常用指令

### 開發指令
- `npm run dev` - 啟動開發服務器 (localhost:3000) **⚡ 已優化**
- `npm run build` - 建置生產版本
- `npm run start` - 啟動生產服務器
- `npm run lint` - 執行 ESLint 檢查

### 測試指令
- `npm run test` - 執行單元測試
- `npm run test:e2e` - 執行端到端測試
- `npm run test:ci` - CI/CD 測試流程

### Tesla Spec Kit 指令 🚗
基於 GitHub Spec Kit 方法論，為 Tesla 風格企業級開發提供結構化工作流程：

#### 核心命令
- `npm run spec` - 顯示 Spec Kit 主選單和幫助
- `npm run spec:constitution` - 建立和管理專案憲章原則
- `npm run spec:specify` - 定義和管理功能需求規格
- `npm run spec:plan` - 創建和管理技術實施計劃
- `npm run spec:tasks` - 生成和管理可執行任務清單
- `npm run spec:implement` - 結構化實施流程和記錄管理

#### 規格驅動開發工作流程
```
1️⃣ Constitution → 2️⃣ Specify → 3️⃣ Plan → 4️⃣ Tasks → 5️⃣ Implement
```

**工作流程說明:**
1. **Constitution** (憲章): 建立專案核心原則、Tesla 設計標準、效能要求
2. **Specify** (規格): 定義功能需求、用戶故事、Tesla UI/UX 規格
3. **Plan** (計劃): 創建技術實施計劃、架構設計、Tesla 設計系統整合
4. **Tasks** (任務): 生成可執行任務分解、管理依賴關係、同步 TodoWrite
5. **Implement** (實施): 記錄實施進度、驗證結果、生成交付報告

#### 常用範例
```bash
# 開始新功能開發流程
npm run spec:constitution "建立新憲章"  # 設定專案標準
npm run spec:specify "建立新功能規格"    # 定義功能需求
npm run spec:plan "從規格生成計劃"       # 生成技術計劃
npm run spec:tasks "從計劃生成任務"      # 分解執行任務
npm run spec:implement "開始新實施"      # 開始結構化實施

# 進度管理和追蹤
npm run spec:tasks "更新任務狀態"        # 更新任務進度
npm run spec:tasks "同步到 TodoWrite"    # 同步到 Claude Code 系統
npm run spec:implement "記錄實施進度"    # 記錄開發進度

# 驗證和報告
npm run spec:constitution "驗證憲章合規性"  # 檢查專案合規
npm run spec:plan "驗證計劃可行性"          # 驗證技術可行性
npm run spec:implement "生成交付報告"       # 生成最終交付報告
```

#### Specs 目錄結構
```
specs/
├── constitution.md           # 專案憲章 (核心原則和標準)
├── specifications/          # 功能規格文檔
│   ├── template.md         # 規格模板
│   └── [feature-name].md   # 具體功能規格
├── plans/                  # 技術實施計劃
│   ├── template.md         # 計劃模板
│   └── [feature-name].md   # 具體實施計劃
├── tasks/                  # 任務分解清單
│   ├── template.md         # 任務模板
│   └── [feature-name].md   # 具體任務清單
└── implementations/        # 實施記錄
    ├── template.md         # 實施模板
    └── [feature-name].md   # 具體實施記錄
```

#### Tesla Spec Kit 特色
- **Tesla 設計整合**: 所有規格都包含 Tesla 設計系統要求
- **企業級標準**: 支援 WCAG 2.1 AA、效能標準、安全要求
- **角色化協作**: 整合 AGENTS.md 中的 11 個專業角色
- **TodoWrite 同步**: 自動同步任務到 Claude Code 系統
- **中文友善**: 完整支援中文規格文檔和互動介面

### 環境設定
複製 `.env.local.example` 為 `.env.local` 並設定：
```bash
cp .env.local.example .env.local
```

必需環境變數：

**核心配置：**
- `NOTION_TOKEN` - Notion API token (ntn_xxx 格式) **必需**

**企業級業務資料庫（主要系統）：**
- `NEXT_PUBLIC_NOTION_PROJECTS_DB_ID` - 專案總表 (1ec7cb1a9ac981ab96f7d762f4044a9c) ✅ 已驗證
- `NEXT_PUBLIC_NOTION_ACCOUNTS_DB_ID` - 客戶總表 (1ec7cb1a-9ac9-81f5-a101-d46e285cfe93) ✅ 已驗證
- `NEXT_PUBLIC_NOTION_ACTIVITIES_DB_ID` - 業務推進 (1ec7cb1a9ac98156887bf79c232f3a11) ✅ 已驗證
- `NEXT_PUBLIC_NOTION_CONTACTS_DB_ID` - 利害關係人 (2377cb1a-9ac9-8006-bfc1-c92f522b8bd4) ✅ 已驗證
- `NEXT_PUBLIC_NOTION_PAYMENTS_DB_ID` - 款項進度 (21f7cb1a-9ac9-803c-8158-cac54827c214) ✅ 已驗證

## 🏗️ 系統架構

### 核心架構模式
這是一個 **現代化混合架構** 的 Tesla 風格企業級業務儀表板：

#### 🎯 **四層企業級架構**

1. **🔧 基礎設施層 (Infrastructure Layer)**
   - **Next.js 14** - 混合渲染模式 (SSR + CSR)
   - **Webpack 優化配置** - 修復模塊加載和水合問題
   - **Tesla 動畫引擎** - 流暢的視覺體驗
   - **無障礙支援** - WCAG 2.1 AA 兼容

2. **📊 資料層 (Data Layer)**
   - `src/lib/business-notion-service.ts` - 企業級 Notion API 服務
   - `src/lib/business-api-client.ts` - API 客戶端，處理 CORS 和緩存
   - `src/app/api/notion-proxy/route.ts` - API 路由代理
   - **智能緩存系統** - 5分鐘多層緩存，避免重複 API 呼叫

3. **🧠 業務邏輯層 (Business Logic Layer)**  
   - `src/lib/business-kpi-calculator.ts` - KPI 計算引擎
   - `src/lib/kpi/business-analytics.ts` - 《The Model》方法論實現
   - `src/hooks/use-business-dashboard-data.ts` - 企業級資料管理 Hook
   - **8階段業務分析** - BD → 初次拜訪 → 場勘 → 提案 → 報價 → 議價 → 簽約 → 結案

4. **🎨 展示層 (Presentation Layer)**
   - `src/app/page.tsx` - 混合渲染主頁面 (SEO 優化)
   - `src/components/dashboard/DashboardClient.tsx` - 客戶端組件
   - `src/components/charts/` - Tesla 風格圖表組件
   - `src/components/loading/` - 智能載入系統和漸進式載入
   - `src/components/ui/` - shadcn/ui + Tesla 自定義組件

### 🔄 企業級資料流程
```
Notion API (5個企業DB) 
    ↓ 
BusinessNotionService (智能緩存/速率限制) 
    ↓ 
API Proxy (CORS解決/錯誤處理)
    ↓ 
useBusinessDashboardData Hook (狀態管理/30秒自動更新)
    ↓ 
BusinessAnalyticsEngine (KPI計算/The Model方法論)
    ↓ 
Tesla 風格圖表組件 (Recharts + 動畫)
```

### 🎯 關鍵設計模式

**🔒 單例模式**: `BusinessNotionService` 確保全域共享緩存和速率限制器

**🏭 工廠模式**: `BusinessKPICalculator` 根據不同業務場景產生對應 KPI 計算

**👀 觀察者模式**: `useBusinessDashboardData` 的 `onDataUpdate` 和 `onError` 回調

**🎲 策略模式**: 不同圖表類型使用不同的 Tesla 動畫策略

**🧩 組合模式**: 漸進式載入系統，按優先級載入組件

**🎭 代理模式**: API 代理層處理 Notion API 的複雜性

### 🚀 Tesla 設計系統集成

**動畫引擎**: `src/components/animations/TeslaAnimationEngine.tsx`
- `teslaEntrance` - 入場動畫
- `teslaGlow` - 發光效果  
- `dataUpdate` - 數據更新動畫
- `teslaCounter` - 數字計數動畫

**視覺組件**: 
- `src/styles/tesla-animations.css` - Tesla 動畫樣式
- `src/styles/tesla-branding.css` - 品牌視覺系統
- `src/components/ui/tesla-*.tsx` - Tesla 風格組件

**載入體驗**:
- `TeslaLoadingSystem` - 智能載入介面
- `ProgressiveLoader` - 漸進式內容載入
- `TeslaSkeleton` - 骨架屏動畫

## Notion 資料庫結構

### 必要欄位對應
系統依賴特定的 Notion 資料庫欄位名稱，修改時需同步更新：

### 企業級業務資料庫（主要系統）

**專案總表 (Projects) - 核心 Opportunity 資料庫:**
- `專案名稱` (Title): 專案標題 ✅
- `客戶名稱` (Text): 客戶名稱（暫用文字格式）✅
- `營收規模` (Select): 特小型、小型、中型、大型、巨型
- `成案率（作廢）` (Number): 成功機率百分比 ✅
- `實際收入(未稅)` (Number): 已確認收入 ✅
- `預期金額` (Number): 預期收入金額 ✅
- `來源` (Select): 新客戶-主動開發、新客戶-轉介等 ✅
- `責任業務` (People): 主負責業務人員 ✅
- `業務推進階段` (Relation): 關聯到業務推進階段 ✅
- `專案狀態` (Select): 專案當前狀態 ✅

**客戶總表 (Accounts):**
- `名稱` (Title): 公司名稱 ✅
- `產業` (Select): 金融業、製造業、服務業等 ✅
- `年營收` (Number): 客戶年度營收 ✅
- `員工人數` (Number): 公司規模 
- `決策影響力` (Select): 高、中、低 ✅
- `負責業務` (People): 主負責業務人員 ✅
- `專案` (Relation): 關聯專案列表 ✅

**業務推進 (Activities) - 日常業務活動:**
- `業務階段` (Select): 🔍 BD、📊 提供方案等（使用表情符號標識）✅
- `名稱` (Title): 活動名稱 ✅
- `專案名稱` (Relation): 關聯到專案總表 ✅
- `客戶名稱` (Relation): 關聯到客戶總表 ✅
- `開始日期` (Date): 活動開始時間 ✅
- `實際結束日期` (Date): 活動完成時間 ✅
- `花費時數` (Number): 投入時間統計 ✅
- `業務名稱` (People): 執行業務人員 ✅

**利害關係人 (Contacts):**
- `姓名` (Title): 聯絡人名稱
- `所屬客戶` (Relation): 關聯到客戶總表
- `職稱` (Text): 在公司內的職務
- `決策影響力` (Select): 決策者、影響者、使用者、推薦者

**款項進度 (Payments):**
- `關聯專案` (Relation): 關聯到專案總表
- `款項階段` (Select): 簽約款、進度款、尾款
- `應收金額` (Number): 預期收款金額
- `實收金額` (Number): 已實際收到金額
- `預期收款日` (Date): 預計收款日期
- `實際收款日` (Date): 實際入帳日期

**向下相容性支援（可選）：**
- `NEXT_PUBLIC_NOTION_SALES_DB_ID` - 舊版銷售資料庫（可選，若未設定會優雅降級）
- `NEXT_PUBLIC_NOTION_TASKS_DB_ID` - 任務資料庫（可選）
- `NEXT_PUBLIC_NOTION_DEALS_DB_ID` - 舊版交易資料庫（可選，若未設定會優雅降級）

---

### 舊版資料庫（向下相容性）

**銷售資料庫 (Sales) - 可選:**
- `階段` (Select): 潛在客戶、初步接觸、需求確認、提案、議價、成交
- `狀態` (Select): 進行中、已完成、已取消  
- `預期金額` (Number)

**任務資料庫 (Tasks) - 可選:**
- `負責人` (People) 
- `狀態` (Select): 待辦、進行中、已完成
- `完成日期` (Date)

**交易資料庫 (Deals) - 可選:**
- `階段` (Select): 進行中、議價、成交、失效
- `交易金額` (Number)
- `成交日期` (Date)

**注意：** 舊版資料庫為可選配置。若 SALES 或 DEALS 資料庫未設定，系統會使用企業級專案總表提供相同功能。

## ⚡ 效能與快取策略

### 🎯 企業級多層快取架構
1. **BusinessNotionService 記憶體快取** (5分鐘) - 避免重複 API 呼叫
2. **Next.js API 路由快取** (5分鐘) - HTTP 層快取  
3. **瀏覽器快取** - 靜態資源快取
4. **Tesla 動畫快取** - 動畫狀態和樣式快取

### 🚦 智能速率限制
- **Notion API**: 每秒最多 3 次請求
- **滑動視窗演算法**: 智能流量控制
- **自動重試機制**: 避免 429 錯誤，指數退避策略
- **並發控制**: 批量查詢優化

### 📊 效能監控與最佳化
`src/lib/performance.ts` 提供企業級監控：
- **API 回應時間測量**: 平均 < 2 秒
- **快取命中率統計**: 目標 > 80%
- **記憶化裝飾器**: 計算結果快取
- **批次處理工具**: 減少網路請求
- **Tesla 動畫性能**: FPS 監控和優化

### 🔄 SSR/CSR 混合渲染優化
- **服務器端渲染**: SEO 友好的初始結構
- **客戶端水合**: 動態功能和互動
- **動態導入**: 按需載入，減少初始包大小
- **漸進式載入**: 高優先級內容優先顯示

### 📱 響應式和設備優化
- **設備性能檢測**: 自動調整動畫複雜度
- **網路狀況適應**: 根據連線速度調整載入策略
- **記憶體管理**: 防止記憶體洩漏和過度佔用

## 🔧 組件擴展

### 🎨 新增 Tesla 風格圖表組件
1. 在 `src/components/charts/` 建立新組件
2. 使用 `TeslaSkeleton` 處理載入狀態
3. 在 `BusinessAnalyticsEngine` 新增對應 KPI 計算方法
4. 在 `DashboardClient.tsx` 中使用 `ProgressiveLoader` 包裝
5. 套用 Tesla 動畫和視覺風格

### 🎯 Tesla 圖表組件模式
```typescript
import { TeslaMotion } from '@/components/animations/TeslaAnimationEngine'
import { useTeslaAnimation } from '@/hooks/use-tesla-animations'

interface TeslaChartProps {
  data: ChartDataType[]
  loading?: boolean
  className?: string
}

export function TeslaCustomChart({ data, loading = false, className }: TeslaChartProps) {
  const { ref: chartRef, isAnimating } = useTeslaAnimation({
    variant: 'teslaEntrance',
    duration: 800,
    delay: 200
  })

  if (loading) return <TeslaSkeleton variant="chart" className={className} />
  if (!data?.length) return <TeslaEmptyState />
  
  return (
    <TeslaMotion variant="teslaEntrance">
      <Card ref={chartRef} className={`tesla-card ${className}`}>
        <CardHeader>
          <CardTitle className="text-tesla-electric-blue">圖表標題</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            {/* Recharts 組件 + Tesla 樣式 */}
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </TeslaMotion>
  )
}
```

### 🚀 新增業務邏輯模組
1. 在 `src/lib/kpi/` 建立新的 KPI 計算模組
2. 實現《The Model》方法論的新指標
3. 在 `BusinessAnalyticsEngine` 中整合
4. 提供 TypeScript 型別定義

### 🎭 動畫和互動擴展
1. 在 `src/components/animations/` 新增動畫變體
2. 更新 `tesla-animations.css` 樣式定義
3. 在 `useTeslaAnimation` Hook 中新增配置
4. 測試無障礙兼容性

## 🚀 部署注意事項

### 🌐 生產環境部署 (Zeabur/Vercel)
- ✅ **自動檢測 Next.js 專案**
- ✅ **混合渲染模式優化**: SSR + CSR 最佳化
- ✅ **Webpack 配置已優化**: 無模塊加載錯誤
- ✅ **建置指令**: `npm run build` (自動執行)

### 📋 環境變數檢查清單
部署前確認：
- [ ] `NOTION_TOKEN` 已設定且有效 (**必需**)
- [ ] **企業級資料庫 (必需):**
  - [ ] `NEXT_PUBLIC_NOTION_PROJECTS_DB_ID` - 專案總表 ✅
  - [ ] `NEXT_PUBLIC_NOTION_ACCOUNTS_DB_ID` - 客戶總表 ✅  
  - [ ] `NEXT_PUBLIC_NOTION_ACTIVITIES_DB_ID` - 業務推進 ✅
  - [ ] `NEXT_PUBLIC_NOTION_CONTACTS_DB_ID` - 利害關係人 ✅
  - [ ] `NEXT_PUBLIC_NOTION_PAYMENTS_DB_ID` - 款項進度 ✅
- [ ] **舊版資料庫 (可選):** Sales, Tasks, Deals
- [ ] **Notion 整合權限**: 已授權給所有設定的資料庫
- [ ] **欄位名稱對應**: 符合預期格式
- [ ] **關聯欄位設定**: Relation 欄位正確關聯

### ⚡ 效能最佳化檢查
- [ ] **首屏載入時間** < 5 秒
- [ ] **Webpack 編譯** 無錯誤 (1826+ modules)
- [ ] **快取命中率** > 80%
- [ ] **API 回應時間** < 2 秒
- [ ] **Tesla 動畫** FPS > 30

### 🔧 常見部署問題解決方案

**❌ Webpack 模塊加載錯誤**
```bash
# 已修復：移除 output: 'standalone'，優化模塊解析
npm run build  # 應該成功編譯
```

**❌ SSR 水合錯誤**
```bash
# 已修復：使用混合渲染模式
# 檢查瀏覽器控制台，應該無 hydration 錯誤
```

**❌ 圖表不顯示**
```bash
# 已修復：動態導入客戶端組件
# 檢查 /api/notion-proxy 是否返回數據
curl http://localhost:3000/api/notion-proxy?database_id=1ec7cb1a9ac981ab96f7d762f4044a9c&page_size=1
```

**❌ Tesla 動畫性能問題**
```bash
# 檢查設備性能適配
# 系統會自動根據設備性能調整動畫複雜度
```

## 🔍 故障排除

### 🌐 API 相關問題
- **步驟 1**: 檢查瀏覽器 Network 面板的 `/api/notion-proxy` 請求
- **步驟 2**: 查看 Next.js 開發服務器控制台 (`tail -f dev.log`)
- **步驟 3**: 驗證 Notion 資料庫權限和數據格式
- **步驟 4**: 測試 API 端點：`curl http://localhost:3000/api/notion-proxy?database_id={DB_ID}&page_size=1`

### ⚡ 效能問題診斷
```typescript
// 在瀏覽器控制台執行
const monitor = PerformanceMonitor.getInstance()
console.log(monitor.getAllMetrics())

// 檢查關鍵指標：
// - 快取命中率應 > 80%
// - API 回應時間應 < 2 秒  
// - 內存使用量應穩定
```

### 🎨 Tesla 動畫問題
```css
/* 檢查 CSS 變數是否正確載入 */
:root {
  --tesla-electric-blue: #00d4ff;
  --tesla-neon-green: #00ff88;
  --tesla-deep-space: #0a0a0a;
}

/* 確認動畫類別存在 */
.tesla-motion[data-tesla-motion="teslaEntrance"] {
  /* 應該有動畫定義 */
}
```

### 🔄 重啟和清理指令
```bash
# 完全重啟開發環境
pkill -f "next dev"
rm -rf .next
npm run dev

# 清理緩存
rm -rf node_modules/.cache
npm run build
```