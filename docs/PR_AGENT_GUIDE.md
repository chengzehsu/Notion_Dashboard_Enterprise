# 🤖 Tesla Dashboard PR Agent 使用指南

## 📖 概述

Tesla Dashboard PR Agent 是專為本專案設計的 AI 驅動程式碼審查系統，基於 11 個專業角色提供全面且智能的 PR 分析和改善建議。

## 🚀 快速開始

### 自動審查
每當您建立或更新 PR 時，PR Agent 會自動：
1. 等待基礎檢查通過
2. 執行 AI 程式碼審查
3. 進行 Tesla 設計系統合規性檢查
4. 生成整合分析報告

### 手動指令
在 PR 評論中使用以下指令：

```bash
/review      # 執行完整程式碼審查
/describe    # 生成/更新 PR 描述
/improve     # 獲得程式碼改善建議
/ask [問題]  # 詢問具體問題
```

## 🎯 基於角色的審查系統

### 11 個專業角色覆蓋

我們的 PR Agent 整合了 AGENTS.md 中定義的 11 個專業角色：

#### 🎨 **產品團隊角色**
- **產品團隊成員**: Tesla 設計系統、UI/UX 組件品質
- **UX/UI 設計師**: 使用者體驗、無障礙設計
- **互動設計師**: Tesla 動畫、微互動設計
- **視覺設計師**: 品牌一致性、視覺層次

#### 🔧 **技術團隊角色**
- **前端架構師**: 架構設計、程式碼品質
- **DevOps 工程師**: 部署安全、基礎設施影響
- **QA 測試工程師**: 測試覆蓋、品質保證

#### 💼 **業務團隊角色**
- **B2B 業務顧問**: 業務邏輯、KPI 計算
- **B2B 資料架構師**: 資料模型、API 整合
- **KPI 策略分析師**: 指標體系、預測分析

#### 📋 **管理角色**
- **產品經理**: 需求分析、產品策略

## 🔄 工作流程說明

### 1. PR 建立階段
```mermaid
graph TD
    A[建立 PR] --> B[基礎檢查]
    B --> C{檢查通過?}
    C -->|是| D[PR Agent 審查]
    C -->|否| E[修正後重新檢查]
    D --> F[Tesla 設計檢查]
    F --> G[整合報告生成]
```

### 2. 審查執行流程
1. **⏳ 等待基礎檢查**: 確保 ESLint、TypeScript、建置測試通過
2. **🧠 AI 程式碼審查**: 使用 OpenAI GPT-4 進行深度分析
3. **🚗 Tesla 設計檢查**: 驗證設計系統合規性
4. **📊 業務邏輯檢查**: 驗證 KPI 計算和 Notion API 整合
5. **📋 整合報告**: 生成綜合分析和建議

### 3. 角色指派建議
AI 會根據變更類型自動建議適合的審查角色：

```typescript
// 範例：根據變更內容建議角色
const suggestReviewers = (changes: FileChange[]) => {
  const roles = [];
  
  if (changes.some(f => f.path.includes('/components/ui/'))) {
    roles.push('🎨 UI/UX 設計師', '🏗️ 前端架構師');
  }
  
  if (changes.some(f => f.path.includes('/lib/business-'))) {
    roles.push('💼 業務顧問', '📊 KPI 策略分析師');
  }
  
  if (changes.some(f => f.path.includes('workflow') || f.path.includes('docker'))) {
    roles.push('🚀 DevOps 工程師');
  }
  
  return roles;
};
```

## 🎨 Tesla 設計系統檢查

### 自動檢查項目

#### 色彩變數使用
```css
/* ✅ 正確使用 */
.component {
  background: hsl(var(--tesla-electric-blue));
  border: 1px solid hsl(var(--tesla-neon-green));
}

/* ❌ 避免硬編碼 */
.component {
  background: #00d4ff;
  border: 1px solid #00ff88;
}
```

#### 組件命名規範
```typescript
// ✅ 正確命名
export const TeslaButton = () => { ... };
export const TeslaCard = () => { ... };
export const TeslaLoadingSpinner = () => { ... };

// ❌ 不符合規範
export const CustomButton = () => { ... };
export const MyCard = () => { ... };
```

#### CSS 類別檢查
```html
<!-- ✅ 正確使用 Tesla 類別 -->
<div className="tesla-card tesla-glow">
  <div className="tesla-spacing-md">
    <h3 className="visual-hierarchy-2">標題</h3>
  </div>
</div>

<!-- ❌ 未使用 Tesla 系統 -->
<div className="custom-card my-glow">
  <div className="p-4">
    <h3 className="text-xl">標題</h3>
  </div>
</div>
```

## 💼 業務邏輯驗證

### KPI 計算檢查
PR Agent 會自動驗證業務指標計算的正確性：

```typescript
// ✅ 符合《The Model》標準的計算
const calculateConversionRate = (
  currentStage: BusinessStage, 
  nextStage: BusinessStage,
  activities: Activity[]
) => {
  const currentCount = activities.filter(a => a.stage === currentStage).length;
  const nextCount = activities.filter(a => a.stage === nextStage).length;
  
  // 邊界檢查
  if (currentCount === 0) return 0;
  
  // 標準轉化率計算
  return (nextCount / currentCount) * 100;
};
```

### Notion API 整合檢查
- 資料權限驗證
- 速率限制遵循
- 錯誤處理完整性
- 快取策略合理性

## 🧪 測試與品質保證

### 測試覆蓋率要求
- **單元測試**: 70% 覆蓋率
- **整合測試**: 20% 覆蓋率  
- **E2E 測試**: 10% 覆蓋率
- **總體覆蓋率**: 80% 以上

### Tesla UI 視覺回歸
```typescript
// 自動視覺測試範例
test('Tesla 卡片視覺一致性', async ({ page }) => {
  await page.goto('/');
  const teslaCard = page.locator('[data-testid="tesla-card"]');
  await expect(teslaCard).toHaveScreenshot('tesla-card.png');
});
```

## 📊 監控與指標

### PR Agent 效能指標
- **平均審查時間**: < 5 分鐘
- **審查準確性**: > 85%
- **改善建議採用率**: > 60%
- **Tesla 設計合規率**: > 90%

### 使用統計
```bash
# 檢視 PR Agent 使用統計
gh api repos/:owner/:repo/actions/workflows/pr-agent.yml/runs \
  --jq '.workflow_runs | length'
```

## 🔧 自訂配置

### 調整審查重點
在 `.pr_agent.toml` 中自訂審查偏好：

```toml
[pr_reviewer]
# 強調 Tesla 設計檢查
extra_instructions = """
特別關注：
- Tesla 色彩變數使用
- 組件命名規範
- 動畫效能影響
- 無障礙設計標準
"""

# 自訂標籤
custom_labels = [
    "🎨 Tesla Design",
    "💼 Business Logic", 
    "⚡ Performance"
]
```

### 角色特定配置
針對不同角色調整審查範本：

```bash
# 查看可用的角色範本
ls .pr-agent/role-templates/

# 範本檔案
- product-team.md          # 產品團隊審查重點
- business-consultant.md   # 業務顧問審查重點  
- devops-engineer.md       # DevOps 審查重點
- qa-test-engineer.md      # QA 測試審查重點
- frontend-architect.md    # 前端架構審查重點
```

## 🚨 常見問題與解決方案

### Q: PR Agent 沒有執行？
**A:** 檢查以下項目：
1. 基礎檢查是否通過
2. `ANTHROPIC_API_KEY` 是否正確設定
3. GitHub Token 權限是否足夠

```bash
# 檢查工作流程狀態
gh run list --workflow=pr-agent.yml
```

### Q: AI 建議不準確？
**A:** 優化策略：
1. 提供更詳細的 PR 描述
2. 使用 `/ask` 指令詢問具體問題
3. 查看角色特定範本調整期望

### Q: Tesla 設計檢查失誤？
**A:** 確認以下項目：
1. 使用正確的 Tesla CSS 變數
2. 組件命名符合規範
3. 參考 `TESLA_CARD_GUIDE.md` 最新標準

### Q: 業務邏輯審查錯誤？
**A:** 驗證步驟：
1. 確認 KPI 計算符合《The Model》標準
2. 檢查 Notion API 整合邏輯
3. 參考 `AGENTS.md` 業務顧問角色要求

## 🎯 最佳實踐

### 1. PR 描述最佳化
```markdown
## 🎯 變更類型
- [x] 🎨 Tesla UI 組件
- [ ] 💼 業務邏輯
- [ ] 🚀 DevOps 配置

## 📋 變更摘要
- 新增 TeslaProgressChart 組件
- 實施《The Model》8階段分析
- 優化 Notion API 快取策略

## 🧪 測試計劃
- [x] 單元測試覆蓋率 > 80%
- [x] Tesla 視覺回歸測試
- [x] 業務邏輯驗證測試

## 🎨 Tesla 設計檢查
- [x] 使用 Tesla 色彩變數
- [x] 遵循組件命名規範
- [x] 實施適當動畫效果
```

### 2. 與 AI 互動技巧
```bash
# 具體的問題詢問
/ask 這個 KPI 計算方式是否符合《The Model》標準？

# 針對性改善建議
/improve 請重點關注 Tesla 設計系統合規性

# 完整審查要求
/review 請從前端架構師角度進行深度審查
```

### 3. 團隊協作最佳化
- **明確角色分工**: 根據 AI 建議指派適當審查者
- **及時回饋**: 對 AI 建議提供回饋改善準確性  
- **知識分享**: 使用 PR Agent 學習最佳實踐

## 🔄 持續改善

### 回饋機制
1. **審查準確性評分**: 對 AI 建議進行評分
2. **建議採用追蹤**: 監控改善建議的實施情況
3. **範本優化**: 根據使用情況更新角色範本

### 版本更新
```bash
# 更新 PR Agent 配置
git pull origin main
cp .pr_agent.toml.example .pr_agent.toml

# 檢查最新功能
cat docs/PR_AGENT_CHANGELOG.md
```

## 📞 支援與協助

### 技術支援
- **配置問題**: 查看 `.pr_agent.toml` 註釋
- **工作流程問題**: 檢查 `.github/workflows/pr-agent.yml`
- **角色範本**: 參考 `.pr-agent/role-templates/`

### 學習資源
- 📖 [AGENTS.md](../AGENTS.md) - 11 個專業角色詳細說明
- 🎨 [TESLA_CARD_GUIDE.md](../TESLA_CARD_GUIDE.md) - Tesla 設計系統指南
- 🚀 [CLAUDE.md](../CLAUDE.md) - 專案整體架構和最佳實踐

---

**🤖 Tesla Dashboard PR Agent** - 讓 AI 成為您團隊的智能審查夥伴！