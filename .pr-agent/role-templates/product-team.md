# 🎨 產品團隊成員 - PR 審查範本

## 審查重點

### Tesla 設計系統合規性
- [ ] **色彩變數使用**: 是否使用 Tesla 色彩變數 (`--tesla-electric-blue`, `--tesla-neon-green` 等)
- [ ] **組件命名規範**: 組件是否遵循 Tesla 命名規範 (如 `TeslaCard`, `TeslaButton`)
- [ ] **CSS 類別規範**: 是否使用正確的 Tesla CSS 類別 (`.tesla-card`, `.tesla-glow`, `.animate-tesla-*`)
- [ ] **視覺層次**: 設計是否符合 Tesla 視覺層次系統

### UI/UX 組件品質
- [ ] **響應式設計**: 組件在不同設備上的顯示效果
- [ ] **使用者體驗**: 互動流程是否直覺且符合 Tesla 標準
- [ ] **載入狀態**: 是否有適當的 `TeslaSkeleton` 和載入動畫
- [ ] **錯誤狀態**: 錯誤處理 UI 是否清晰且有用

### Tesla 動畫實作
- [ ] **動畫流暢度**: Tesla 動畫是否達到 60fps 標準
- [ ] **動畫目的性**: 動畫是否有助於用戶理解而非純裝飾
- [ ] **效能影響**: 動畫是否對整體效能造成負面影響
- [ ] **降級策略**: 是否考慮了 `prefers-reduced-motion` 設定

### 可維護性
- [ ] **組件重用**: 新組件是否可重用且模組化
- [ ] **依賴管理**: 是否避免了不必要的依賴
- [ ] **文檔完整**: 組件是否有適當的 JSDoc 註釋

## 具體檢查項目

### 代碼結構檢查
```typescript
// ✅ 正確的 Tesla 組件結構
interface TeslaComponentProps {
  className?: string;
  loading?: boolean;
  teslaVariant?: 'glow' | 'card' | 'button';
}

export const TeslaComponent = ({ 
  className, 
  loading = false, 
  teslaVariant = 'card' 
}: TeslaComponentProps) => {
  return (
    <div className={cn(
      'tesla-card tesla-glow',
      className
    )}>
      {loading ? <TeslaSkeleton /> : children}
    </div>
  );
};
```

### 樣式檢查清單
- [ ] 使用 CSS 變數而非硬編碼顏色
- [ ] 適當的間距系統 (`tesla-spacing-*`)
- [ ] 正確的字體層次 (`visual-hierarchy-*`)
- [ ] 無障礙對比度符合 WCAG 2.1 AA

### 效能檢查
- [ ] 圖片是否優化和懶加載
- [ ] 組件是否使用 `React.memo()` 當適當時
- [ ] 動態導入是否正確實施

## 改善建議範本

### 設計系統建議
```markdown
🎨 **Tesla 設計系統建議**:
- 建議使用 `hsl(var(--tesla-electric-blue))` 替代硬編碼的 `#00d4ff`
- 考慮添加 `tesla-glow` 效果增強視覺體驗
- 建議使用 `TeslaMotion` 組件包裝以獲得一致的動畫效果
```

### UX 改善建議
```markdown
💡 **使用者體驗建議**:
- 建議添加載入狀態以改善用戶體驗
- 考慮添加微互動回饋增強互動性
- 建議實施漸進式揭露減少認知負荷
```

## 審查問題範本

### 設計相關問題
- "這個組件的 Tesla 視覺風格是否與其他組件保持一致？"
- "載入和錯誤狀態的處理是否符合 Tesla 設計標準？"
- "這個變更是否會影響現有的 Tesla 動畫效果？"

### 技術相關問題
- "這個組件是否可以重用於其他類似場景？"
- "效能影響如何？是否需要優化？"
- "是否考慮了無障礙使用者的需求？"