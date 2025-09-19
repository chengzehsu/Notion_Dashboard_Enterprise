# Zeabur 部署指南

## 部署前準備

### 1. Notion 設定完成
- ✅ Notion 整合已建立
- ✅ API Token 已取得
- ✅ 三個資料庫已建立並授權

### 2. 程式碼準備
- ✅ 專案建置成功 (`npm run build`)
- ✅ 所有 TypeScript 錯誤已修復
- ✅ 環境變數設定完成

## Zeabur 部署步驟

### 第一步：建立 Git 倉庫

```bash
# 初始化 git 倉庫
git init

# 加入所有檔案
git add .

# 建立初始提交
git commit -m "Initial commit: Notion Dashboard"

# 推送到 GitHub (請替換為你的倉庫)
git remote add origin https://github.com/your-username/notion-dashboard.git
git branch -M main
git push -u origin main
```

### 第二步：Zeabur 專案設定

1. 前往 [Zeabur Console](https://zeabur.com/dashboard)
2. 建立新專案
3. 連接你的 GitHub 倉庫
4. 選擇 `notion-dashboard` 倉庫

### 第三步：環境變數設定

在 Zeabur 專案設定中加入以下環境變數：

```env
NODE_ENV=production
NOTION_TOKEN=your_actual_notion_token_here
NEXT_PUBLIC_NOTION_SALES_DB_ID=your_sales_database_id
NEXT_PUBLIC_NOTION_TASKS_DB_ID=your_tasks_database_id  
NEXT_PUBLIC_NOTION_DEALS_DB_ID=your_deals_database_id
API_RATE_LIMIT=3
API_RATE_WINDOW=1000
```

### 第四步：部署設定

1. Zeabur 會自動檢測這是一個 Next.js 專案
2. 建置指令：`npm run build` (自動檢測)
3. 啟動指令：`npm start` (自動檢測)
4. 點擊「Deploy」開始部署

### 第五步：驗證部署

1. 等待部署完成 (通常 2-3 分鐘)
2. 開啟分配的域名
3. 檢查是否能正常載入儀表板
4. 驗證 Notion 數據是否正確顯示

## 故障排除

### 常見問題

1. **部署失敗 - 環境變數錯誤**
   - 檢查 `NOTION_TOKEN` 是否正確
   - 確保資料庫 ID 正確無誤
   
2. **資料無法載入**
   - 驗證 Notion 資料庫權限
   - 檢查資料庫欄位名稱是否匹配
   
3. **建置失敗**
   - 檢查 package.json 依賴
   - 確保 TypeScript 無錯誤

### 日誌查看

在 Zeabur 控制台的「Logs」頁面可以查看：
- 建置日誌
- 運行時日誌  
- 錯誤訊息

## 自訂域名 (選用)

1. 在 Zeabur 專案設定中點擊「Domain」
2. 加入你的自訂域名
3. 按照指示設定 DNS 記錄

## 監控與維護

### 效能監控
- Zeabur 提供內建的效能監控
- 可查看 CPU、記憶體使用狀況
- 追蹤 API 回應時間

### 自動部署
- 推送到 `main` 分支會自動觸發部署
- 建議使用 PR 流程進行程式碼審查

### 成本估算
- 基本用量通常在免費額度內
- 高流量時可能產生少量費用
- 詳見 Zeabur 價格頁面

## 備份與恢復

### 程式碼備份
- GitHub 儲存庫即為主要備份
- 建議定期建立 release 標籤

### 環境變數備份  
- 將環境變數複製到安全的地方
- 考慮使用密碼管理器儲存敏感資訊

## 擴展性考量

### 流量增長
- Zeabur 支援自動擴縮容
- 可在設定中調整資源限制

### 功能擴展
- 可透過 PR 加入新功能
- 自動部署系統會處理更新

---

完成部署後，你的業務總監儀表板就已經上線，可以開始使用了！🎉