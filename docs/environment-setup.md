# 環境變數設定指南

此文件說明如何為 Notion Dashboard 專案設定本地開發、GitHub Actions CI/CD 和 Zeabur 部署所需的環境變數。

## 📋 必要環境變數清單

### 🔑 Notion API 配置
- `NOTION_TOKEN` - Notion API token (格式: `ntn_xxx`)

### 🏢 企業級業務資料庫 IDs (主要系統)
- `NEXT_PUBLIC_NOTION_PROJECTS_DB_ID` - 專案總表
- `NEXT_PUBLIC_NOTION_ACCOUNTS_DB_ID` - 客戶總表  
- `NEXT_PUBLIC_NOTION_ACTIVITIES_DB_ID` - 業務推進
- `NEXT_PUBLIC_NOTION_CONTACTS_DB_ID` - 利害關係人
- `NEXT_PUBLIC_NOTION_PAYMENTS_DB_ID` - 款項進度

### 📊 兼容性資料庫 IDs (選擇性)
- `NEXT_PUBLIC_NOTION_TASKS_DB_ID` - 任務資料庫
- `NEXT_PUBLIC_NOTION_SALES_DB_ID` - 銷售資料庫 (已廢棄)
- `NEXT_PUBLIC_NOTION_DEALS_DB_ID` - 交易資料庫 (已廢棄)

### ⚙️ API 設定 (選擇性)
- `API_RATE_LIMIT` - API 速率限制 (預設: 3)
- `API_RATE_WINDOW` - API 速率視窗毫秒 (預設: 1000)

### 🔧 系統設定
- `NODE_ENV` - 環境模式 (development/production)
- `MCP_ENABLED` - MCP 功能開關 (true/false)

---

## 🏠 本地開發環境設定

### 1. 建立 .env.local 檔案

```bash
# 複製範例檔案
cp .env.local.example .env.local
```

### 2. 填入您的 Notion 資訊

```bash
# .env.local 檔案內容
NOTION_TOKEN=ntn_your_notion_token_here

# 企業級資料庫 IDs
NEXT_PUBLIC_NOTION_PROJECTS_DB_ID=your_projects_db_id
NEXT_PUBLIC_NOTION_ACCOUNTS_DB_ID=your_accounts_db_id  
NEXT_PUBLIC_NOTION_ACTIVITIES_DB_ID=your_activities_db_id
NEXT_PUBLIC_NOTION_CONTACTS_DB_ID=your_contacts_db_id
NEXT_PUBLIC_NOTION_PAYMENTS_DB_ID=your_payments_db_id

# 選擇性資料庫
NEXT_PUBLIC_NOTION_TASKS_DB_ID=your_tasks_db_id

# 開發環境設定
NODE_ENV=development
API_RATE_LIMIT=3
API_RATE_WINDOW=1000
```

### 3. 驗證設定

```bash
# 執行測試腳本驗證連線
npm run test
```

---

## 🚀 GitHub Actions CI/CD 設定

### 1. 在 GitHub Repository 設定 Secrets

前往 GitHub Repository → Settings → Secrets and variables → Actions

### 2. 必須設定的 Secrets

| Secret 名稱 | 描述 | 範例 |
|------------|------|------|
| `NOTION_TOKEN` | Notion API token | `ntn_abc123...` |
| `NEXT_PUBLIC_NOTION_PROJECTS_DB_ID` | 專案總表 ID | `1f27cb1a-9ac9-8065...` |
| `NEXT_PUBLIC_NOTION_ACCOUNTS_DB_ID` | 客戶總表 ID | `1ec7cb1a-9ac9-81f5...` |
| `NEXT_PUBLIC_NOTION_ACTIVITIES_DB_ID` | 業務推進 ID | `21e7cb1a-9ac9-8138...` |
| `NEXT_PUBLIC_NOTION_CONTACTS_DB_ID` | 利害關係人 ID | `2377cb1a-9ac9-8006...` |
| `NEXT_PUBLIC_NOTION_PAYMENTS_DB_ID` | 款項進度 ID | `21f7cb1a-9ac9-803c...` |
| `NEXT_PUBLIC_NOTION_TASKS_DB_ID` | 任務資料庫 ID | `2397cb1a-9ac9-810d...` |
| `ZEABUR_TOKEN` | Zeabur 部署 token | `zbr_xxx...` |

### 3. 選擇性 Secrets

| Secret 名稱 | 描述 | 預設值 |
|------------|------|--------|
| `API_RATE_LIMIT` | API 速率限制 | `3` |
| `API_RATE_WINDOW` | API 速率視窗 | `1000` |
| `SLACK_WEBHOOK_URL` | Slack 通知 webhook | (選擇性) |

### 4. 設定步驟

1. **複製環境變數值**
   ```bash
   # 從 .env.local 複製所有變數值
   cat .env.local
   ```

2. **在 GitHub 新增 Secrets**
   - Repository → Settings → Secrets and variables → Actions
   - 點擊 "New repository secret"
   - 逐一新增上述所有 secrets

3. **驗證 CI/CD 設定**
   - 推送程式碼到 main 分支
   - 檢查 GitHub Actions 是否正常執行

---

## ☁️ Zeabur 部署設定

### 方法 1: 透過 GitHub Actions 自動部署 (推薦)

當您正確設定 GitHub Secrets 後，每次推送到 main 分支會自動觸發部署。

### 方法 2: 在 Zeabur 控制台手動設定

1. **登入 Zeabur 控制台**
2. **選擇您的專案**
3. **設定環境變數**

在 Zeabur 專案設定中加入以下環境變數：

```bash
NODE_ENV=production
NOTION_TOKEN=ntn_your_notion_token_here
NEXT_PUBLIC_NOTION_PROJECTS_DB_ID=your_projects_db_id
NEXT_PUBLIC_NOTION_ACCOUNTS_DB_ID=your_accounts_db_id
NEXT_PUBLIC_NOTION_ACTIVITIES_DB_ID=your_activities_db_id
NEXT_PUBLIC_NOTION_CONTACTS_DB_ID=your_contacts_db_id
NEXT_PUBLIC_NOTION_PAYMENTS_DB_ID=your_payments_db_id
NEXT_PUBLIC_NOTION_TASKS_DB_ID=your_tasks_db_id
API_RATE_LIMIT=3
API_RATE_WINDOW=1000
```

---

## 🔍 環境變數取得方法

### 1. 取得 Notion Token

1. 前往 [Notion Integrations](https://www.notion.so/my-integrations)
2. 點擊 "+ New integration"
3. 填入基本資訊並建立
4. 複製 "Internal Integration Token" (格式: `ntn_xxx`)

### 2. 取得資料庫 ID

1. **方法 1: 從瀏覽器 URL**
   ```
   https://notion.so/username/database-name-{DATABASE_ID}?v=...
   # 取得 DATABASE_ID 部分
   ```

2. **方法 2: 從分享連結**
   ```bash
   # 分享資料庫後從 URL 取得 ID
   https://notion.so/{DATABASE_ID}?v=...
   ```

3. **方法 3: 使用自動配置腳本**
   ```bash
   # 執行自動掃描腳本 (如果可用)
   node auto-configure-databases.js
   ```

### 3. 授權整合存取資料庫

⚠️ **重要**: 為每個資料庫授權 Notion 整合

1. 開啟每個資料庫頁面
2. 點擊右上角 "..." → "Add connections"
3. 選擇您建立的整合
4. 確認授權

---

## ✅ 驗證設定

### 1. 本地驗證

```bash
# 完整功能測試
npm run test:final

# CI/CD 整合測試
npm run test:ci

# 快速連線測試
npm run test
```

### 2. CI/CD 驗證

```bash
# 觸發 GitHub Actions 測試
git push origin main

# 檢查 Actions 日誌
# Repository → Actions → 查看最新 workflow
```

### 3. 部署驗證

```bash
# 檢查 Zeabur 部署狀態
# Zeabur 控制台 → 專案 → 部署日誌
```

---

## 🚨 常見問題排除

### 1. Notion API 錯誤

**錯誤**: `unauthorized`
- **解決**: 檢查 NOTION_TOKEN 是否正確
- **解決**: 確認整合已被授權存取資料庫

**錯誤**: `object_not_found`
- **解決**: 檢查資料庫 ID 是否正確
- **解決**: 確認資料庫未被刪除或移動

### 2. GitHub Actions 失敗

**錯誤**: 環境變數未定義
- **解決**: 檢查 GitHub Secrets 設定
- **解決**: 確認 Secret 名稱大小寫正確

**錯誤**: 建置失敗
- **解決**: 檢查 TypeScript 類型錯誤
- **解決**: 確認所有相依套件已安裝

### 3. Zeabur 部署問題

**錯誤**: 環境變數缺失
- **解決**: 在 Zeabur 控制台設定環境變數
- **解決**: 確認 zeabur.yaml 配置正確

**錯誤**: 部署超時
- **解決**: 檢查 Notion API 連線狀況
- **解決**: 確認資料庫回應速度

---

## 📞 需要協助？

1. **檢查 CLAUDE.md** - 查看專案架構說明
2. **執行診斷腳本** - `npm run test` 進行完整檢查
3. **查看日誌** - GitHub Actions 或 Zeabur 部署日誌
4. **驗證權限** - 確認 Notion 整合擁有所有資料庫的存取權限

記住：所有環境變數設定正確後，您的 Dashboard 就能顯示真實的 Notion 業務資料！🎉