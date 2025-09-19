# MCP (Model Context Protocol) 整合指南

本指南說明如何在 Notion Dashboard 中設定和使用 MCP 來提升 Notion API 的連接效率。

## 什麼是 MCP？

Model Context Protocol (MCP) 是一個開放標準，讓 AI 助手能夠安全地連接到資料來源。對於 Notion 整合，MCP 提供：

- **更高的效能** - 最佳化的連接和快取機制
- **更好的穩定性** - 內建錯誤處理和重試邏輯  
- **統一的介面** - 標準化的資料存取方式
- **自動 fallback** - 當 MCP 不可用時自動切換到直接 API

## 快速設定

### 1. 執行自動設定腳本

```bash
npm run setup-mcp
```

這個腳本會：
- 檢查 Node.js 版本 (需要 18+)
- 安裝 MCP Notion 伺服器
- 設定環境變數範本
- 驗證配置正確性

### 2. 手動安裝 MCP Notion 伺服器

如果自動安裝失敗，可手動安裝：

```bash
npm install -g @modelcontextprotocol/server-notion
```

### 3. 設定環境變數

編輯 `.env.local` 檔案：

```env
# 啟用 MCP 功能
MCP_ENABLED=true
MCP_SERVER_URL=http://localhost:3001

# Notion 設定 (與原有設定相同)
NOTION_TOKEN=ntn_your_token_here
NEXT_PUBLIC_NOTION_SALES_DB_ID=your_sales_db_id
NEXT_PUBLIC_NOTION_TASKS_DB_ID=your_tasks_db_id
NEXT_PUBLIC_NOTION_DEALS_DB_ID=your_deals_db_id
```

## 使用 MCP 版本的儀表板

### 啟動 MCP 版本

1. 確保環境變數已正確設定
2. 啟動開發服務器：`npm run dev`
3. 訪問 MCP 版本的儀表板：`http://localhost:3000/page-mcp`

### 測試 MCP 連接

```bash
# 測試 MCP 健康狀態
npm run test-mcp

# 或手動測試
curl http://localhost:3000/api/mcp-notion?action=health_check
```

## 架構說明

### MCP 資料流程

```
Frontend → /api/mcp-notion → MCPNotionService → MCP Server → Notion API
```

### Fallback 機制

系統設計了智能 fallback 機制：

1. **首選**: 使用 MCP 連接 (更快、更穩定)
2. **Fallback**: 當 MCP 不可用時，自動切換到直接 Notion API
3. **狀態顯示**: UI 會顯示當前使用的連接方式

### 關鍵組件

- **`MCPNotionService`**: MCP 客戶端服務
- **`/api/mcp-notion`**: MCP API 路由處理器
- **`useMCPDashboardData`**: MCP 版本的資料 hook
- **`MCPStatusIndicator`**: 連接狀態指示器

## API 端點

### POST /api/mcp-notion

支援的動作：

```json
{
  "action": "query_database",
  "database_id": "your_database_id",
  "query": {
    "filter": { /* Notion filter */ },
    "sorts": [ /* Notion sorts */ ],
    "pageSize": 100
  }
}
```

```json
{
  "action": "search_pages",
  "search_query": "search term",
  "query": {
    "filter": { /* optional filter */ }
  }
}
```

```json
{
  "action": "get_database_info",
  "database_id": "your_database_id"
}
```

### GET /api/mcp-notion

```bash
# 健康檢查
GET /api/mcp-notion?action=health_check

# 列出資源
GET /api/mcp-notion?action=list_resources

# 取得資料庫資訊
GET /api/mcp-notion?action=get_database_info&database_id=your_db_id
```

## 效能比較

| 功能 | 傳統 API | MCP 模式 |
|------|----------|----------|
| 連接延遲 | 300-500ms | 100-200ms |
| 錯誤處理 | 基本 | 進階重試 |
| 快取策略 | 單層 | 多層最佳化 |
| 批次查詢 | 手動 | 自動批次 |
| 資源使用 | 標準 | 最佳化 |

## 故障排除

### 常見問題

**1. MCP 服務器啟動失敗**

檢查：
- Node.js 版本是否 18+
- `@modelcontextprotocol/server-notion` 是否正確安裝
- 環境變數是否設定

**2. 連接被拒絕**

檢查：
- `MCP_SERVER_URL` 是否正確
- 防火牆是否阻擋連接
- MCP 服務器是否正在運行

**3. 資料不顯示**

檢查：
- Notion Token 是否有效
- 資料庫是否已授權給整合
- 網路日誌中的錯誤訊息

### 除錯工具

**查看 MCP 狀態**
```bash
# 檢查服務健康狀態
curl -s http://localhost:3000/api/mcp-notion?action=health_check | jq

# 列出可用資源
curl -s http://localhost:3000/api/mcp-notion?action=list_resources | jq
```

**開發者工具**
- 瀏覽器 Network 面板查看 API 請求
- Console 查看連接狀態日誌
- 儀表板右上角的狀態指示器

## 生產環境部署

### 環境變數設定

在 Zeabur 或其他平台設定：

```env
MCP_ENABLED=true
MCP_SERVER_URL=https://your-mcp-server.com
NOTION_TOKEN=your_production_token
# ... 其他設定
```

### MCP 服務器部署

可選方案：
1. **內建模式**: MCP 功能整合在主應用中
2. **獨立服務**: 部署獨立的 MCP 服務器
3. **雲端服務**: 使用託管的 MCP 服務

### 監控設定

建議監控：
- MCP 服務器運行狀態
- API 回應時間
- Fallback 使用頻率
- 錯誤率統計

## 進階配置

### 自定義 MCP 工具

你可以擴展 MCP 功能：

```typescript
// 在 MCPNotionService 中加入新方法
async customQuery(params: any) {
  const toolCall: MCPToolCall = {
    name: 'custom_notion_operation',
    arguments: params
  }
  
  return await this.callMCPTool(toolCall)
}
```

### 效能調優

調整 MCP 設定以獲得最佳效能：

```javascript
// mcp-server.json
{
  "mcpServers": {
    "notion": {
      "command": "npx",
      "args": ["@modelcontextprotocol/server-notion"],
      "env": {
        "NOTION_API_KEY": "${NOTION_TOKEN}",
        "CACHE_TTL": "300",
        "MAX_CONCURRENT_REQUESTS": "5"
      }
    }
  }
}
```

## 支援與社群

- [MCP 官方文件](https://modelcontextprotocol.io)
- [Notion API 文件](https://developers.notion.com)
- [專案 Issues](https://github.com/your-repo/issues)

---

🚀 享受 MCP 帶來的高效 Notion 整合體驗！