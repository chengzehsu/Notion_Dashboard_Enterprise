# 🚀 部署指南

本指南說明如何將 Notion Dashboard 專案部署到 Zeabur 雲端平台，包含自動化 CI/CD 流程設定。

## 📋 部署前準備

### 1. 環境需求
- ✅ Notion API token 和資料庫已設定
- ✅ GitHub repository 已建立
- ✅ Zeabur 帳號已註冊
- ✅ 本地開發環境測試通過

### 2. 檢查清單
```bash
# 執行完整檢查
npm run test:final

# 確認建置正常
npm run build

# 檢查程式碼品質
npm run lint
```

---

## 🔄 自動化部署流程 (推薦)

我們的專案已配置完整的 CI/CD 流程，每次推送到 main 分支會自動部署。

### 1. GitHub Actions 工作流程

```mermaid
graph LR
    A[推送到 main] --> B[代碼品質檢查]
    B --> C[TypeScript 類型檢查]
    C --> D[應用程式建置]
    D --> E[CI/CD 整合測試]
    E --> F[部署到 Zeabur]
    F --> G[部署後健康檢查]
    G --> H[效能檢測]
```

### 2. 設定 GitHub Secrets

前往 GitHub Repository → Settings → Secrets and variables → Actions

**必要 Secrets:**
```bash
NOTION_TOKEN=ntn_your_token_here
NEXT_PUBLIC_NOTION_PROJECTS_DB_ID=your_projects_db_id
NEXT_PUBLIC_NOTION_ACCOUNTS_DB_ID=your_accounts_db_id
NEXT_PUBLIC_NOTION_ACTIVITIES_DB_ID=your_activities_db_id
NEXT_PUBLIC_NOTION_CONTACTS_DB_ID=your_contacts_db_id
NEXT_PUBLIC_NOTION_PAYMENTS_DB_ID=your_payments_db_id
NEXT_PUBLIC_NOTION_TASKS_DB_ID=your_tasks_db_id
ZEABUR_TOKEN=zbr_your_zeabur_token_here
```

**選擇性 Secrets:**
```bash
API_RATE_LIMIT=3
API_RATE_WINDOW=1000
SLACK_WEBHOOK_URL=your_slack_webhook_url
```

### 3. 取得 Zeabur Token

1. 登入 [Zeabur Dashboard](https://zeabur.com)
2. 前往 Account Settings → API Tokens
3. 點擊 "Generate New Token"
4. 複製 token 並加入 GitHub Secrets

### 4. 觸發自動部署

```bash
# 推送到 main 分支觸發部署
git add .
git commit -m "🚀 Deploy to production"
git push origin main
```

### 5. 監控部署進度

1. **GitHub Actions**: Repository → Actions → 查看 workflow 進度
2. **Zeabur Dashboard**: 查看服務部署狀態
3. **部署通知**: 可選的 Slack 通知

---

## 📦 手動部署 (Zeabur)

如果您偏好手動部署或需要更多控制：

### 1. 建立 Zeabur 專案

1. 登入 [Zeabur Dashboard](https://zeabur.com)
2. 點擊 "New Project"
3. 選擇 GitHub repository
4. 選擇 "notion-dashboard" repository

### 2. 配置部署設定

Zeabur 會自動檢測到 `zeabur.yaml` 配置檔案：

```yaml
name: notion-dashboard
region: tokyo

services:
  - name: notion-dashboard
    source:
      git:
        repo: https://github.com/username/notion-dashboard.git
        branch: main
    
    runtime:
      node:
        version: '18'
    
    build:
      buildCommand: npm ci && npm run build
      outputDir: .next
```

### 3. 設定環境變數

在 Zeabur 專案設定中新增環境變數：

1. 選擇您的服務
2. 前往 "Environment Variables"
3. 新增所有必要的環境變數

### 4. 觸發部署

1. 點擊 "Deploy" 按鈕
2. 等待建置和部署完成
3. 存取提供的 URL

---

## 🔧 部署配置詳解

### 1. zeabur.yaml 配置

```yaml
# 基本設定
name: notion-dashboard
region: tokyo  # 選擇最近的地區

# 服務配置
services:
  - name: notion-dashboard
    
    # 建置設定
    build:
      buildCommand: npm ci && npm run build
      outputDir: .next
      installCommand: npm ci
    
    # 運行時環境
    runtime:
      node:
        version: '18'
    
    # 自動擴展
    scale:
      min: 1
      max: 5
      targetCPU: 70
      targetMemory: 80
    
    # 資源限制
    resources:
      cpu: 1
      memory: 1Gi
    
    # 健康檢查
    healthCheck:
      httpGet:
        path: /
        port: 3000
      initialDelaySeconds: 30
      periodSeconds: 10
```

### 2. 環境變數管理

**生產環境變數:**
```bash
NODE_ENV=production
NOTION_TOKEN=${NOTION_TOKEN}
NEXT_PUBLIC_NOTION_PROJECTS_DB_ID=${NEXT_PUBLIC_NOTION_PROJECTS_DB_ID}
# ... 其他環境變數
```

**開發 vs 生產環境差異:**

| 設定項目 | 開發環境 | 生產環境 |
|---------|---------|---------|
| `NODE_ENV` | `development` | `production` |
| API 快取 | 較短 (1分鐘) | 較長 (5分鐘) |
| 錯誤顯示 | 詳細錯誤 | 簡化錯誤 |
| 效能最佳化 | 關閉 | 開啟 |

### 3. 自動擴展策略

```yaml
scale:
  min: 1          # 最少實例數
  max: 5          # 最多實例數  
  targetCPU: 70   # CPU 使用率達 70% 時擴展
  targetMemory: 80 # 記憶體使用率達 80% 時擴展
```

---

## 📊 部署監控和維護

### 1. 健康檢查

**自動健康檢查:**
- **路徑**: `/` (首頁)
- **間隔**: 每 10 秒
- **超時**: 5 秒
- **失敗門檻**: 連續 3 次失敗

**手動健康檢查:**
```bash
# 檢查應用程式狀態
curl -I https://your-app.zeabur.app/

# 檢查 API 端點
curl https://your-app.zeabur.app/api/notion-proxy
```

### 2. 效能監控

**重要指標:**
- **回應時間**: < 2 秒
- **可用性**: > 99.9%
- **記憶體使用**: < 80%
- **CPU 使用**: < 70%

**監控工具:**
```bash
# 載入時間測試
curl -o /dev/null -s -w '%{time_total}\n' https://your-app.zeabur.app/

# 批次健康檢查
for i in {1..5}; do curl -I https://your-app.zeabur.app/; done
```

### 3. 日誌管理

**查看部署日誌:**
1. Zeabur Dashboard → 選擇服務 → Logs
2. 過濾日誌級別 (Error, Warn, Info)
3. 下載日誌檔案 (如需要)

**重要日誌模式:**
```bash
# API 錯誤
ERROR: Notion API failed

# 建置錯誤  
BUILD ERROR: TypeScript compilation failed

# 記憶體警告
WARN: Memory usage high
```

---

## 🚨 故障排除

### 1. 常見部署問題

**問題**: 建置失敗
```bash
# 解決步驟
1. 檢查 package.json 依賴
2. 驗證 TypeScript 錯誤
3. 確認 Node.js 版本相容性
4. 檢查環境變數設定
```

**問題**: 部署後無法存取
```bash
# 檢查清單
□ 健康檢查是否通過
□ 環境變數是否正確
□ Notion API 連線是否正常
□ 資料庫權限是否足夠
```

**問題**: 效能問題
```bash
# 最佳化步驟
1. 檢查 API 回應時間
2. 啟用快取機制
3. 最佳化資料庫查詢
4. 調整實例配置
```

### 2. 回滾策略

**自動回滾:**
- GitHub Actions 建置失敗時自動停止部署
- 健康檢查失敗時保持前一個版本

**手動回滾:**
```bash
# 透過 GitHub
1. 前往 Repository → Releases
2. 選擇穩定版本
3. 建立新的 tag 觸發重新部署

# 透過 Zeabur
1. Zeabur Dashboard → Deployments
2. 選擇穩定的部署版本
3. 點擊 "Rollback"
```

### 3. 緊急處理

**服務中斷:**
1. 檢查 Zeabur 狀態頁面
2. 查看 GitHub Actions 狀態
3. 驗證 Notion API 狀態
4. 聯繫 Zeabur 支援 (如需要)

**資料問題:**
1. 檢查 Notion 資料庫狀態
2. 驗證 API token 有效性
3. 確認資料庫權限設定
4. 執行資料同步腳本

---

## 🔄 持續改進

### 1. 效能最佳化

**快取策略:**
```javascript
// API 層快取 (5 分鐘)
const CACHE_DURATION = 5 * 60 * 1000;

// 瀏覽器快取
Cache-Control: public, max-age=300
```

**資料庫最佳化:**
- 實作分頁查詢
- 使用批次 API 呼叫
- 啟用 Notion API 快取

### 2. 安全強化

**環境變數安全:**
- 定期輪換 API tokens
- 使用最小權限原則
- 監控異常存取

**應用程式安全:**
```javascript
// API 速率限制
rateLimitConfig: {
  windowMs: 15 * 60 * 1000, // 15 分鐘
  max: 100 // 最多 100 次請求
}
```

### 3. 監控改進

**新增監控項目:**
- 使用者體驗指標 (Core Web Vitals)
- 錯誤率追蹤
- API 回應時間分布
- 資料更新頻率

---

## ✅ 部署檢查清單

部署前請確認以下項目：

### 🔧 技術檢查
- [ ] 本地建置成功 (`npm run build`)
- [ ] 所有測試通過 (`npm run test`)
- [ ] 程式碼品質檢查通過 (`npm run lint`)
- [ ] TypeScript 編譯無錯誤

### 🔑 環境配置
- [ ] 所有環境變數已設定
- [ ] Notion API token 有效
- [ ] 資料庫權限已授權
- [ ] GitHub Secrets 已配置

### 🚀 部署設定
- [ ] zeabur.yaml 配置正確
- [ ] GitHub Actions workflow 測試通過
- [ ] Zeabur token 已設定
- [ ] 目標地區已選擇

### 📊 監控準備
- [ ] 健康檢查端點可用
- [ ] 日誌級別適當
- [ ] 錯誤通知已設定
- [ ] 效能基準已建立

### 📋 文件更新
- [ ] README 已更新
- [ ] 環境變數文件已更新
- [ ] API 文件已同步
- [ ] 部署指南已驗證

---

## 🎉 部署成功後

恭喜！您的 Notion Dashboard 已成功部署。

**下一步:**
1. 🌐 存取您的應用程式 URL
2. 📊 驗證資料顯示正確
3. 🔍 進行完整功能測試
4. 📈 設定監控和警報
5. 👥 與團隊分享存取連結

**持續改進:**
- 定期檢查效能指標
- 更新 Notion 資料庫結構
- 新增功能和圖表
- 收集使用者回饋

記住：良好的部署只是開始，持續的監控和改進才能確保服務品質！🚀