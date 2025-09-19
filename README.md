# 業務總監儀表板 - Notion Dashboard

基於 Notion API 的即時業務數據可視化儀表板，專為業務總監設計。

## 功能特色

- 📊 **即時數據同步** - 每 30 秒自動更新 Notion 數據
- 📈 **豐富的圖表** - 銷售漏斗、營收趨勢、團隊績效分析
- 📱 **響應式設計** - 支援桌面和移動設備
- 🔄 **智能緩存** - 5分鐘本地緩存，提升加載速度
- 🎨 **現代 UI** - 基於 Tailwind CSS 和 shadcn/ui

## 技術棧

- **前端**: Next.js 14, React, TypeScript
- **樣式**: Tailwind CSS, shadcn/ui
- **圖表**: Recharts
- **部署**: Zeabur
- **數據源**: Notion API

## 快速開始

### 1. 克隆專案

\`\`\`bash
git clone https://github.com/your-username/notion-dashboard.git
cd notion-dashboard
\`\`\`

### 2. 安裝依賴

\`\`\`bash
npm install
\`\`\`

### 3. 設定環境變數

複製 \`.env.local.example\` 為 \`.env.local\` 並填入你的配置：

\`\`\`bash
cp .env.local.example .env.local
\`\`\`

編輯 \`.env.local\`：

\`\`\`env
NOTION_TOKEN=ntn_your_notion_api_token
NEXT_PUBLIC_NOTION_SALES_DB_ID=your_sales_database_id
NEXT_PUBLIC_NOTION_TASKS_DB_ID=your_tasks_database_id
NEXT_PUBLIC_NOTION_DEALS_DB_ID=your_deals_database_id
\`\`\`

### 4. 啟動開發服務器

\`\`\`bash
npm run dev
\`\`\`

開啟瀏覽器訪問 [http://localhost:3000](http://localhost:3000)

## Notion 設置

### 1. 建立 Notion 整合

1. 前往 [Notion Developers](https://www.notion.so/my-integrations)
2. 點擊「New integration」
3. 填寫整合名稱（如：Dashboard Integration）
4. 選擇工作區
5. 複製 API Token

### 2. 準備資料庫

你需要建立三個 Notion 資料庫：

#### 銷售機會資料庫 (Sales Database)
必要欄位：
- 階段 (Select): 潛在客戶、初步接觸、需求確認、提案、議價、成交
- 狀態 (Select): 進行中、已完成、已取消
- 預期金額 (Number)

#### 任務資料庫 (Tasks Database)  
必要欄位：
- 負責人 (People)
- 狀態 (Select): 待辦、進行中、已完成
- 完成日期 (Date)

#### 交易資料庫 (Deals Database)
必要欄位：
- 階段 (Select): 進行中、議價、成交、失效
- 交易金額 (Number)
- 成交日期 (Date)

### 3. 授權資料庫存取

為每個資料庫授權給你的整合：
1. 開啟資料庫頁面
2. 點擊右上角「...」選單
3. 選擇「Connect to」
4. 選擇你的整合

## 部署到 Zeabur

### 1. 準備部署

確保你的程式碼已推送到 Git 倉庫。

### 2. 建立 Zeabur 專案

1. 前往 [Zeabur](https://zeabur.com)
2. 建立新專案
3. 連接你的 Git 倉庫

### 3. 設定環境變數

在 Zeabur 控制台中設定：

\`\`\`
NOTION_TOKEN=your_notion_token
NOTION_SALES_DB_ID=your_sales_db_id
NOTION_TASKS_DB_ID=your_tasks_db_id
NOTION_DEALS_DB_ID=your_deals_db_id
NODE_ENV=production
\`\`\`

### 4. 部署

Zeabur 會自動檢測 Next.js 專案並部署。

## 專案結構

\`\`\`
src/
├── app/                    # Next.js App Router
│   ├── api/               # API 路由
│   ├── globals.css        # 全域樣式
│   ├── layout.tsx         # 根佈局
│   └── page.tsx          # 首頁
├── components/            # React 組件
│   ├── charts/           # 圖表組件
│   ├── dashboard/        # 儀表板組件
│   └── ui/              # 基礎 UI 組件
├── hooks/                # Custom Hooks
├── lib/                  # 工具函數
└── types/               # TypeScript 類型
\`\`\`

## 開發指南

### 新增圖表

1. 在 \`src/components/charts/\` 建立新組件
2. 使用 Recharts 建立圖表
3. 在 \`src/app/page.tsx\` 中引入使用

### 修改數據處理

編輯 \`src/lib/dashboard-data.ts\` 中的 \`DashboardDataProcessor\` 類別。

### 自定義樣式

使用 Tailwind CSS 類別或修改 \`src/app/globals.css\`。

## 常見問題

### 1. API 速率限制

Notion API 有速率限制（每秒 3 次請求）。本專案已實現智能速率限制和緩存機制。

### 2. 資料不顯示

檢查：
- Notion API Token 是否正確
- 資料庫 ID 是否正確
- 資料庫是否已授權給整合
- 資料庫欄位名稱是否匹配

### 3. 部署問題

檢查環境變數是否正確設定，特別是 \`NOTION_TOKEN\`。

## 貢獻

歡迎提交 Issue 和 Pull Request！

## 授權

MIT License