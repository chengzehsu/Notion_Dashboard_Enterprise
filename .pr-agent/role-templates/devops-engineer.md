# 🚀 DevOps/基礎設施工程師 - PR 審查範本

## 審查重點

### 部署安全性與穩定性
- [ ] **部署腳本**: 部署相關變更是否經過測試
- [ ] **環境變數**: 新增的環境變數是否正確配置
- [ ] **依賴管理**: 新依賴是否安全且必要
- [ ] **向後相容性**: 變更是否會破壞現有部署

### 基礎設施影響評估
- [ ] **資源使用**: 變更對 CPU、記憶體、網路的影響
- [ ] **擴展性**: 新功能是否支援水平擴展
- [ ] **監控需求**: 是否需要新增監控指標
- [ ] **日誌管理**: 日誌輸出是否適當且結構化

### CI/CD Pipeline 整合
- [ ] **建置流程**: 變更是否影響建置時間或穩定性
- [ ] **測試自動化**: 新功能是否有對應的自動化測試
- [ ] **部署策略**: 是否需要特殊的部署考量
- [ ] **回滾計劃**: 是否有明確的回滾策略

### Zeabur/Vercel 部署最佳化
- [ ] **Next.js 配置**: next.config.js 變更是否最佳化
- [ ] **環境特定設定**: 生產和開發環境差異處理
- [ ] **靜態資源**: 靜態檔案最佳化和 CDN 配置
- [ ] **伺服器端渲染**: SSR 配置是否影響部署效能

## 具體檢查項目

### 環境配置檢查
```bash
# ✅ 正確的環境變數管理
NOTION_TOKEN=xxx                    # 必需，敏感資料
NEXT_PUBLIC_*=xxx                   # 公開變數，適當命名
NODE_ENV=production|development      # 環境區分

# ❌ 避免的配置錯誤
SECRET_KEY=hardcoded_value          # 硬編碼敏感資料
DEBUG=true                          # 生產環境除錯模式
```

### Docker/容器化檢查
```dockerfile
# ✅ 最佳化的 Dockerfile 範例
FROM node:18-alpine AS base
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

FROM base AS build
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
```

### 監控和日誌配置
```typescript
// ✅ 結構化日誌範例
import { logger } from '@/lib/logger';

logger.info('Tesla Dashboard API call', {
  endpoint: '/api/notion-proxy',
  duration: responseTime,
  status: response.status,
  userId: user.id
});

// ❌ 避免的日誌實作
console.log('API call finished'); // 非結構化，難以監控
```

### 效能監控指標
- [ ] **回應時間**: API 端點回應時間 < 2 秒
- [ ] **記憶體使用**: 記憶體洩漏檢查
- [ ] **CPU 使用率**: 高負載情況處理
- [ ] **錯誤率**: 應用程式錯誤率 < 1%

## 部署檢查清單

### 建置前檢查
- [ ] 所有測試通過
- [ ] 靜態分析無警告
- [ ] 安全性掃描通過
- [ ] 依賴漏洞檢查完成

### 建置配置檢查
```javascript
// next.config.js 最佳化範例
/** @type {import('next').NextConfig} */
const nextConfig = {
  // 生產最佳化
  compress: true,
  poweredByHeader: false,
  
  // 靜態最佳化
  images: {
    domains: ['your-domain.com'],
    formats: ['image/webp', 'image/avif'],
  },
  
  // 環境特定配置
  env: {
    CUSTOM_KEY: process.env.CUSTOM_KEY,
  },
  
  // Webpack 最佳化
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        fs: false,
        net: false,
        tls: false,
      };
    }
    return config;
  },
};
```

### 部署後驗證
- [ ] 健康檢查端點回應正常
- [ ] 關鍵功能驗證通過
- [ ] 效能指標在可接受範圍
- [ ] 錯誤率監控正常

## 安全性檢查

### 依賴安全
```bash
# 定期執行安全掃描
npm audit --audit-level moderate
npm audit fix

# 檢查過期依賴
npm outdated
```

### 環境安全
```bash
# 環境變數檢查
echo "檢查敏感資料是否適當保護..."
grep -r "api.key\|secret\|password" src/ || echo "✅ 無硬編碼敏感資料"

# 權限檢查
echo "檢查檔案權限..."
find . -name "*.env*" -exec ls -la {} \;
```

### 網路安全
- [ ] HTTPS 強制使用
- [ ] CORS 設定適當
- [ ] API 端點存取控制
- [ ] 速率限制實施

## 效能最佳化建議

### 建置最佳化
```markdown
⚡ **建置效能建議**:
- 使用 `npm ci` 替代 `npm install` 以獲得更快、更可靠的建置
- 實施多階段 Docker 建置以減少映像大小
- 使用建置快取減少重複建置時間
```

### 運行時最佳化
```markdown
🚀 **運行時效能建議**:
- 實施適當的快取策略 (記憶體、Redis、CDN)
- 使用 CDN 加速靜態資源載入
- 實施資料庫連線池和查詢最佳化
```

## 監控和告警範本

### 關鍵指標監控
```yaml
# prometheus.yml 範例配置
alerts:
  - name: "Tesla Dashboard High Error Rate"
    condition: "error_rate > 0.05"
    duration: "5m"
    
  - name: "Tesla Dashboard Slow Response"
    condition: "response_time_p95 > 2000"
    duration: "2m"
    
  - name: "Tesla Dashboard High Memory Usage"
    condition: "memory_usage > 0.85"
    duration: "10m"
```

## 審查問題範本

### 部署相關問題
- "這個變更是否需要特殊的部署步驟或環境配置？"
- "新功能對現有基礎設施的資源需求如何？"
- "是否需要更新監控和告警規則？"

### 安全性問題
- "新依賴的安全性如何？是否有已知漏洞？"
- "API 變更是否影響現有的安全策略？"
- "環境變數處理是否符合安全最佳實踐？"

### 效能問題
- "這個變更對應用程式啟動時間的影響如何？"
- "新功能是否需要額外的快取策略？"
- "資料庫查詢變更是否會影響整體效能？"