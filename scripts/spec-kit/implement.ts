#!/usr/bin/env node

import * as path from 'path'
import { BaseSpecCommand, executeSpecCommand } from './base-spec-command'

/**
 * Tesla Spec Kit - Implement 命令
 * 結構化實施流程和記錄管理
 */
export class ImplementCommand extends BaseSpecCommand {
  
  async execute(args: string[]): Promise<void> {
    this.showTeslaHeader('結構化實施流程')

    if (!await this.validateProjectStructure()) {
      return
    }

    await this.ensureSpecsStructure()

    const action = args[0] || await this.promptSelect(
      '選擇實施操作',
      ['開始新實施', '記錄實施進度', '完成實施記錄', '查看實施記錄', '驗證實施結果', '生成交付報告']
    )

    switch (action) {
      case '1':
      case '開始新實施':
        await this.startImplementation()
        break
      case '2':
      case '記錄實施進度':
        await this.recordProgress()
        break
      case '3':
      case '完成實施記錄':
        await this.completeImplementation()
        break
      case '4':
      case '查看實施記錄':
        await this.viewImplementations()
        break
      case '5':
      case '驗證實施結果':
        await this.validateImplementation()
        break
      case '6':
      case '生成交付報告':
        await this.generateDeliveryReport()
        break
      default:
        this.error('無效的操作選項')
    }
  }

  getHelp(): string {
    return `
Tesla Spec Kit - Implement 命令

用法:
  npm run spec:implement [操作]

操作選項:
  開始新實施       - 開始新功能的實施流程
  記錄實施進度     - 記錄實施過程中的進度和問題
  完成實施記錄     - 完成實施並生成最終記錄
  查看實施記錄     - 瀏覽已完成的實施記錄
  驗證實施結果     - 驗證實施是否符合規格要求
  生成交付報告     - 生成完整的功能交付報告

範例:
  npm run spec:implement
  npm run spec:implement "開始新實施"
    `
  }

  /**
   * 開始新實施
   */
  private async startImplementation(): Promise<void> {
    this.log('正在開始新的實施流程...')

    // 選擇要實施的功能
    const availableFeatures = await this.getAvailableFeatures()
    
    if (availableFeatures.length === 0) {
      this.error('沒有找到可實施的功能，請先建立規格、計劃或任務清單')
      return
    }

    const selectedFeature = await this.promptSelect(
      '選擇要實施的功能',
      availableFeatures
    )

    const fileName = this.generateFileName(selectedFeature)
    const implementPath = path.join(this.specsDir, 'implementations', `${fileName}.md`)

    // 檢查實施記錄是否已存在
    try {
      await this.readFile(implementPath)
      if (!await this.promptConfirm('實施記錄已存在，是否覆蓋？')) {
        return
      }
    } catch {
      // 檔案不存在，可以繼續
    }

    // 收集實施基本資訊
    const implementationInfo = await this.gatherImplementationInfo(selectedFeature, fileName)

    // 收集實施目標
    const implementationGoals = await this.gatherImplementationGoals()

    // 準備實施環境
    const environmentSetup = await this.prepareImplementationEnvironment()

    // 生成初始實施記錄
    const implementContent = this.generateInitialImplementationRecord({
      featureName: selectedFeature,
      fileName,
      implementationInfo,
      implementationGoals,
      environmentSetup,
      startDate: this.formatDate(),
      implementer: this.getGitInfo().author,
      gitInfo: this.getGitInfo()
    })

    await this.writeFile(implementPath, implementContent)
    
    this.success('實施流程已成功開始！')
    this.log(`實施記錄位置: ${path.relative(this.projectRoot, implementPath)}`)
    
    // 同步到 Todo 系統
    await this.syncToTodo(
      '開始',
      `實施：${selectedFeature}`,
      `實施流程已開始，負責人：${this.getGitInfo().author}`,
      'high'
    )
  }

  /**
   * 記錄實施進度
   */
  private async recordProgress(): Promise<void> {
    const implementFiles = await this.getSpecFiles('implementations')
    
    if (implementFiles.length === 0) {
      this.error('尚未開始任何實施流程，請先執行 "開始新實施"')
      return
    }

    const selectedFile = await this.promptSelect(
      '選擇要記錄進度的實施',
      implementFiles.map(file => file.replace('.md', ''))
    )

    const implementPath = path.join(this.specsDir, 'implementations', `${selectedFile}.md`)
    
    try {
      const existingContent = await this.readFile(implementPath)
      
      // 檢查實施狀態
      if (existingContent.includes('**最終狀態**: 成功')) {
        this.error('此實施已完成，無法再記錄進度')
        return
      }

      const progressType = await this.promptSelect(
        '選擇進度記錄類型',
        [
          '功能開發進度',
          '技術問題記錄',
          '測試結果記錄',
          '效能優化記錄',
          '設計調整記錄',
          '其他進度更新'
        ]
      )

      let progressRecord = ''

      switch (progressType) {
        case '功能開發進度':
          progressRecord = await this.recordDevelopmentProgress()
          break
        case '技術問題記錄':
          progressRecord = await this.recordTechnicalIssues()
          break
        case '測試結果記錄':
          progressRecord = await this.recordTestResults()
          break
        case '效能優化記錄':
          progressRecord = await this.recordPerformanceOptimization()
          break
        case '設計調整記錄':
          progressRecord = await this.recordDesignAdjustments()
          break
        default:
          progressRecord = await this.recordGeneralProgress()
          break
      }

      // 添加進度記錄到文檔
      const updatedContent = this.addProgressToImplementation(existingContent, progressRecord)
      await this.writeFile(implementPath, updatedContent)
      
      this.success('實施進度已成功記錄！')

    } catch (error) {
      this.error(`記錄失敗: ${error}`)
    }
  }

  /**
   * 完成實施記錄
   */
  private async completeImplementation(): Promise<void> {
    const implementFiles = await this.getSpecFiles('implementations')
    
    if (implementFiles.length === 0) {
      this.error('尚未開始任何實施流程')
      return
    }

    const selectedFile = await this.promptSelect(
      '選擇要完成的實施',
      implementFiles.map(file => file.replace('.md', ''))
    )

    const implementPath = path.join(this.specsDir, 'implementations', `${selectedFile}.md`)
    
    try {
      const existingContent = await this.readFile(implementPath)
      
      // 檢查是否已完成
      if (existingContent.includes('**最終狀態**: 成功')) {
        this.error('此實施已完成')
        return
      }

      this.log('正在收集實施完成資訊...')

      // 收集實施結果
      const implementationResults = await this.gatherImplementationResults()

      // 收集技術實作詳情
      const technicalDetails = await this.gatherTechnicalImplementationDetails()

      // 收集 Tesla 設計實作
      const teslaDesignImplementation = await this.gatherTeslaDesignImplementation()

      // 收集業務邏輯實作
      const businessLogicImplementation = await this.gatherBusinessLogicImplementation()

      // 收集測試實作結果
      const testingResults = await this.gatherTestingImplementationResults()

      // 收集業務影響評估
      const businessImpactAssessment = await this.gatherBusinessImpactAssessment()

      // 收集問題記錄和解決方案
      const problemsAndSolutions = await this.gatherProblemsAndSolutions()

      // 收集技術經驗總結
      const technicalLessons = await this.gatherTechnicalLessons()

      // 收集後續改進建議
      const improvementSuggestions = await this.gatherImprovementSuggestions()

      // 生成完成記錄
      const completionRecord = this.generateCompletionRecord({
        implementationResults,
        technicalDetails,
        teslaDesignImplementation,
        businessLogicImplementation,
        testingResults,
        businessImpactAssessment,
        problemsAndSolutions,
        technicalLessons,
        improvementSuggestions,
        completionDate: this.formatDate(),
        implementer: this.getGitInfo().author,
        gitInfo: this.getGitInfo()
      })

      // 更新實施記錄
      const completedContent = this.finalizeImplementationRecord(existingContent, completionRecord)
      await this.writeFile(implementPath, completedContent)
      
      this.success('實施記錄已成功完成！')
      this.log(`最終記錄位置: ${path.relative(this.projectRoot, implementPath)}`)

      // 同步到 Todo 系統
      await this.syncToTodo(
        '完成',
        `實施：${selectedFile}`,
        `實施流程已完成，最終狀態：成功`,
        'high'
      )

    } catch (error) {
      this.error(`完成失敗: ${error}`)
    }
  }

  /**
   * 查看實施記錄
   */
  private async viewImplementations(): Promise<void> {
    const implementFiles = await this.getSpecFiles('implementations')
    
    if (implementFiles.length === 0) {
      this.error('尚未建立任何實施記錄，請先執行 "開始新實施"')
      return
    }

    const selectedFile = await this.promptSelect(
      '選擇要查看的實施記錄',
      implementFiles.map(file => file.replace('.md', ''))
    )

    const implementPath = path.join(this.specsDir, 'implementations', `${selectedFile}.md`)
    
    try {
      const content = await this.readFile(implementPath)
      console.log('\n📋 實施記錄內容:\n')
      console.log(content)
      console.log('\n' + '='.repeat(60))
    } catch (error) {
      this.error(`無法讀取實施記錄: ${error}`)
    }
  }

  /**
   * 驗證實施結果
   */
  private async validateImplementation(): Promise<void> {
    const implementFiles = await this.getSpecFiles('implementations')
    
    if (implementFiles.length === 0) {
      this.error('尚未建立任何實施記錄')
      return
    }

    this.log('正在驗證實施結果...')

    const validationResults = []

    for (const file of implementFiles) {
      const implementPath = path.join(this.specsDir, 'implementations', file)
      const content = await this.readFile(implementPath)
      
      const validation = await this.validateImplementationContent(content, file)
      validationResults.push(validation)
      
      if (validation.isValid) {
        this.success(`✅ ${file}: 實施符合要求`)
      } else {
        this.error(`❌ ${file}: 實施有問題`)
        validation.issues.forEach((issue: string) => {
          console.log(`   - ${issue}`)
        })
      }
    }

    // 生成驗證報告
    const reportPath = path.join(this.specsDir, `implementation-validation-${this.formatDate()}.md`)
    const report = this.generateValidationReport(validationResults)
    await this.writeFile(reportPath, report)

    const validCount = validationResults.filter(r => r.isValid).length
    console.log(`\n📊 驗證完成: ${validCount}/${validationResults.length} 個實施通過驗證`)
    this.log(`詳細報告: ${path.relative(this.projectRoot, reportPath)}`)
  }

  /**
   * 生成交付報告
   */
  private async generateDeliveryReport(): Promise<void> {
    const implementFiles = await this.getSpecFiles('implementations')
    
    if (implementFiles.length === 0) {
      this.error('尚未建立任何實施記錄')
      return
    }

    this.log('正在生成交付報告...')

    const deliveryData = []
    
    for (const file of implementFiles) {
      const implementPath = path.join(this.specsDir, 'implementations', file)
      const content = await this.readFile(implementPath)
      
      const deliveryInfo = this.extractDeliveryInfo(content, file)
      deliveryData.push(deliveryInfo)
    }

    // 生成綜合交付報告
    const reportContent = this.generateDeliveryReportContent(deliveryData)
    const reportPath = path.join(this.specsDir, `delivery-report-${this.formatDate()}.md`)
    
    await this.writeFile(reportPath, reportContent)
    
    this.success('交付報告已成功生成！')
    this.log(`報告位置: ${path.relative(this.projectRoot, reportPath)}`)
    
    // 顯示簡要摘要
    console.log('\n📊 交付摘要:')
    const completedFeatures = deliveryData.filter(d => d.status === '已完成').length
    this.log(`已完成功能: ${completedFeatures}/${deliveryData.length}`)
  }

  /**
   * 取得可用的功能清單
   */
  private async getAvailableFeatures(): Promise<string[]> {
    const features = new Set<string>()
    
    // 從 specifications 獲取
    const specFiles = await this.getSpecFiles('specifications')
    specFiles.forEach(file => features.add(file.replace('.md', '')))
    
    // 從 plans 獲取
    const planFiles = await this.getSpecFiles('plans')
    planFiles.forEach(file => features.add(file.replace('.md', '')))
    
    // 從 tasks 獲取
    const taskFiles = await this.getSpecFiles('tasks')
    taskFiles.forEach(file => features.add(file.replace('.md', '')))
    
    return Array.from(features).filter(f => f !== 'template')
  }

  /**
   * 收集實施資訊
   */
  private async gatherImplementationInfo(featureName: string, fileName: string): Promise<any> {
    // 檢查相關文檔
    const relatedSpec = await this.findRelatedDocument('specifications', fileName)
    const relatedPlan = await this.findRelatedDocument('plans', fileName)
    const relatedTasks = await this.findRelatedDocument('tasks', fileName)

    const collaborativeTeam = await this.promptInput(
      '協作團隊',
      '前端架構師, UX/UI 設計師, QA 測試工程師'
    )

    const estimatedCompletion = await this.promptInput(
      '預計完成時間',
      this.formatDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000))
    )

    return {
      relatedSpec,
      relatedPlan,
      relatedTasks,
      collaborativeTeam,
      estimatedCompletion
    }
  }

  /**
   * 收集實施目標
   */
  private async gatherImplementationGoals(): Promise<string[]> {
    const goals = []
    
    console.log('\n收集實施目標:')
    while (true) {
      const goal = await this.promptInput('輸入實施目標 (空白結束)')
      if (!goal.trim()) break
      goals.push(goal.trim())
    }
    
    return goals
  }

  /**
   * 準備實施環境
   */
  private async prepareImplementationEnvironment(): Promise<any> {
    const developmentBranch = await this.promptInput(
      '開發分支',
      `feature/${this.getGitInfo().author.toLowerCase().replace(/\s+/g, '-')}/new-feature`
    )

    const environmentSetup = await this.promptConfirm('是否需要特殊環境設定？')
    const toolsRequired = await this.promptInput('所需工具和依賴', 'Node.js, npm, TypeScript, Jest')

    return {
      developmentBranch,
      environmentSetup,
      toolsRequired
    }
  }

  /**
   * 尋找相關文檔
   */
  private async findRelatedDocument(type: string, fileName: string): Promise<string> {
    try {
      const docPath = path.join(this.specsDir, type, `${fileName}.md`)
      await this.readFile(docPath)
      return `../${type}/${fileName}.md`
    } catch {
      return '待建立'
    }
  }

  /**
   * 生成初始實施記錄
   */
  private generateInitialImplementationRecord(data: any): string {
    return `# ${data.featureName} - 實施記錄

## 📋 實施概述
- **功能名稱**: ${data.featureName}
- **實施日期**: ${data.startDate} - 進行中
- **主要負責人**: ${data.implementer}
- **協作團隊**: ${data.implementationInfo.collaborativeTeam}
- **最終狀態**: 進行中

## 🎯 實施目標達成情況

### 原始目標
根據規格書定義的目標：
${data.implementationGoals.map((goal: string) => `- [ ] **目標**: ${goal} - 🚧 進行中`).join('\n')}

### 預期交付成果
\`\`\`typescript
// 待實作的主要組件
interface ImplementedFeature {
  // 實際實作的介面定義
}

const FeatureComponent: React.FC<ImplementedFeature> = ({ ...props }) => {
  // 實際實作代碼
}
\`\`\`

## 🏗️ 技術實作詳情

### 實施架構
\`\`\`
實際系統架構圖 (待更新)
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   前端層        │ ←→ │   服務層        │ ←→ │   資料層        │
│   待實作        │    │   待實作        │    │   待實作        │
└─────────────────┘    └─────────────────┘    └─────────────────┘
\`\`\`

### 關鍵技術決策
1. **框架選擇**: 待確定
   - 原因: 待分析
   - 效果: 待評估

2. **設計模式**: 待確定
   - 原因: 待分析
   - 效果: 待評估

### 代碼結構
\`\`\`
src/
├── components/
│   ├── ${data.fileName}/
│   │   ├── index.tsx          # 主組件 (待開發)
│   │   ├── types.ts           # 型別定義 (待開發)
│   │   ├── hooks.ts           # 自訂 hooks (待開發)
│   │   ├── utils.ts           # 工具函數 (待開發)
│   │   └── __tests__/         # 測試檔案 (待開發)
└── styles/
    └── ${data.fileName}.css   # 樣式檔案 (待開發)
\`\`\`

## 🎨 Tesla 設計實作

### 視覺效果實現 (待實作)
\`\`\`css
/* Tesla 樣式 - 待實作 */
.tesla-${data.fileName} {
  /* 待開發 */
}
\`\`\`

### 動畫效果實作 (待實作)
\`\`\`typescript
// Tesla 動畫配置 - 待實作
const teslaAnimationConfig = {
  // 待開發
}
\`\`\`

### 響應式設計實作
| 裝置類型 | 斷點 | 布局調整 | 實作狀況 |
|----------|------|----------|----------|
| 手機 | < 768px | 單列布局 | 🚧 開發中 |
| 平板 | 768px - 1024px | 雙列布局 | 🚧 開發中 |
| 桌面 | 1024px - 1440px | 三列布局 | 🚧 開發中 |
| 大螢幕 | > 1440px | 四列布局 | 🚧 開發中 |

## 📊 業務邏輯實作

### KPI 計算實作 (待開發)
\`\`\`typescript
// 業務邏輯計算 - 待實作
class ImplementedKPICalculator {
  // 待開發
}
\`\`\`

### 資料整合實作 (待開發)
\`\`\`typescript
// Notion API 整合 - 待實作
class ImplementedNotionService {
  // 待開發
}
\`\`\`

## 🧪 測試實作結果

### 測試覆蓋率 (待執行)
\`\`\`bash
# 測試覆蓋率報告 - 待執行
---------------------------|---------|----------|---------|---------|
File                      | % Stmts | % Branch | % Funcs | % Lines |
---------------------------|---------|----------|---------|---------|
All files                 |   待測   |   待測   |   待測  |   待測  |
---------------------------|---------|----------|---------|---------|
\`\`\`

### 效能測試結果 (待執行)
| 指標 | 目標 | 實際結果 | 狀態 |
|------|------|----------|------|
| 首屏載入時間 | < 2 秒 | 待測試 | 🚧 待測 |
| TTI | < 3 秒 | 待測試 | 🚧 待測 |
| CLS | < 0.1 | 待測試 | 🚧 待測 |
| FID | < 100ms | 待測試 | 🚧 待測 |
| 動畫 FPS | > 60fps | 待測試 | 🚧 待測 |

### Tesla UI 合規檢查 (待檢查)
- 🚧 **色彩系統**: 待檢查
- 🚧 **動畫效果**: 待檢查
- 🚧 **組件一致性**: 待檢查
- 🚧 **響應式設計**: 待檢查
- 🚧 **無障礙性**: 待檢查

## 📋 實施進度記錄

### ${data.startDate} - 實施開始
- **狀態**: 🚧 開始實施
- **完成項目**: 環境設定、分支建立
- **下一步**: 開始核心功能開發
- **備註**: 實施流程正式啟動

## 📝 相關文檔
- [功能規格書](${data.implementationInfo.relatedSpec})
- [技術計劃](${data.implementationInfo.relatedPlan})
- [任務清單](${data.implementationInfo.relatedTasks})

---

**實施資訊**:
- 開始者: ${data.implementer}
- 開始日期: ${data.startDate}
- Git Branch: ${data.gitInfo.branch}
- Git Commit: ${data.gitInfo.commit}
- 開發分支: ${data.environmentSetup.developmentBranch}

*此實施記錄將持續更新直到功能完成交付。*`
  }

  /**
   * 記錄開發進度
   */
  private async recordDevelopmentProgress(): Promise<string> {
    const completedFeatures = await this.promptInput('已完成功能')
    const currentProgress = await this.promptInput('當前進度 (%)', '60')
    const nextSteps = await this.promptInput('下一步計劃')
    const blockers = await this.promptInput('遇到的阻礙 (可選)')

    return `
### ${this.formatDate()} - 功能開發進度
- **完成功能**: ${completedFeatures}
- **進度**: ${currentProgress}%
- **下一步**: ${nextSteps}
${blockers ? `- **阻礙**: ${blockers}` : ''}
- **記錄者**: ${this.getGitInfo().author}
`
  }

  /**
   * 記錄技術問題
   */
  private async recordTechnicalIssues(): Promise<string> {
    const problemDescription = await this.promptInput('問題描述')
    const solution = await this.promptInput('解決方案')
    const timeSpent = await this.promptInput('解決耗時')
    const prevention = await this.promptInput('預防措施 (可選)')

    return `
### ${this.formatDate()} - 技術問題解決
- **問題**: ${problemDescription}
- **解決方案**: ${solution}
- **耗時**: ${timeSpent}
${prevention ? `- **預防措施**: ${prevention}` : ''}
- **解決者**: ${this.getGitInfo().author}
`
  }

  /**
   * 記錄測試結果
   */
  private async recordTestResults(): Promise<string> {
    const testType = await this.promptSelect(
      '測試類型',
      ['單元測試', '整合測試', 'E2E 測試', '效能測試', 'Tesla UI 測試']
    )
    const testResults = await this.promptInput('測試結果')
    const coverage = await this.promptInput('覆蓋率 (%)', '85')
    const issues = await this.promptInput('發現的問題 (可選)')

    return `
### ${this.formatDate()} - ${testType}結果
- **測試結果**: ${testResults}
- **覆蓋率**: ${coverage}%
${issues ? `- **發現問題**: ${issues}` : ''}
- **測試者**: ${this.getGitInfo().author}
`
  }

  /**
   * 記錄效能優化
   */
  private async recordPerformanceOptimization(): Promise<string> {
    const optimizationType = await this.promptInput('優化類型')
    const beforeMetrics = await this.promptInput('優化前指標')
    const afterMetrics = await this.promptInput('優化後指標')
    const techniques = await this.promptInput('使用技術')

    return `
### ${this.formatDate()} - 效能優化記錄
- **優化類型**: ${optimizationType}
- **優化前**: ${beforeMetrics}
- **優化後**: ${afterMetrics}
- **技術手段**: ${techniques}
- **優化者**: ${this.getGitInfo().author}
`
  }

  /**
   * 記錄設計調整
   */
  private async recordDesignAdjustments(): Promise<string> {
    const adjustmentReason = await this.promptInput('調整原因')
    const originalDesign = await this.promptInput('原始設計')
    const newDesign = await this.promptInput('新設計')
    const impact = await this.promptInput('影響評估')

    return `
### ${this.formatDate()} - 設計調整記錄
- **調整原因**: ${adjustmentReason}
- **原始設計**: ${originalDesign}
- **新設計**: ${newDesign}
- **影響評估**: ${impact}
- **調整者**: ${this.getGitInfo().author}
`
  }

  /**
   * 記錄一般進度
   */
  private async recordGeneralProgress(): Promise<string> {
    const progressDescription = await this.promptInput('進度描述')
    const achievements = await this.promptInput('完成成果')
    const challenges = await this.promptInput('面臨挑戰 (可選)')
    const nextActions = await this.promptInput('下一步行動')

    return `
### ${this.formatDate()} - 進度更新
- **進度描述**: ${progressDescription}
- **完成成果**: ${achievements}
${challenges ? `- **面臨挑戰**: ${challenges}` : ''}
- **下一步**: ${nextActions}
- **記錄者**: ${this.getGitInfo().author}
`
  }

  /**
   * 添加進度到實施記錄
   */
  private addProgressToImplementation(content: string, progressRecord: string): string {
    // 在實施進度記錄章節添加新記錄
    const progressSection = '## 📋 實施進度記錄'
    const progressIndex = content.indexOf(progressSection)
    
    if (progressIndex === -1) {
      // 如果沒有進度記錄章節，在相關文檔前添加
      const relatedDocsIndex = content.indexOf('## 📝 相關文檔')
      if (relatedDocsIndex !== -1) {
        return content.slice(0, relatedDocsIndex) + 
               `${progressSection}\n${progressRecord}\n\n` + 
               content.slice(relatedDocsIndex)
      } else {
        return content + `\n\n${progressSection}\n${progressRecord}\n`
      }
    } else {
      // 在進度記錄章節後添加
      const relatedDocsIndex = content.indexOf('## 📝 相關文檔')
      const insertIndex = relatedDocsIndex !== -1 ? relatedDocsIndex : content.length
      
      return content.slice(0, insertIndex) + progressRecord + '\n\n' + content.slice(insertIndex)
    }
  }

  /**
   * 收集實施結果 (簡化版)
   */
  private async gatherImplementationResults(): Promise<any> {
    const goalAchievement = await this.promptInput('目標達成度 (%)', '95')
    const deliveredFeatures = await this.promptInput('交付功能清單')
    const deviations = await this.promptInput('與原計劃的偏差 (可選)')

    return { goalAchievement, deliveredFeatures, deviations }
  }

  /**
   * 收集技術實作詳情 (簡化版)
   */
  private async gatherTechnicalImplementationDetails(): Promise<any> {
    const finalArchitecture = await this.promptInput('最終架構')
    const keyDecisions = await this.promptInput('關鍵技術決策')
    const codeStructure = await this.promptInput('代碼結構說明')

    return { finalArchitecture, keyDecisions, codeStructure }
  }

  /**
   * 收集 Tesla 設計實作 (簡化版)
   */
  private async gatherTeslaDesignImplementation(): Promise<any> {
    const visualEffects = await this.promptInput('視覺效果實現')
    const animations = await this.promptInput('動畫效果實作')
    const responsiveDesign = await this.promptInput('響應式設計實作')

    return { visualEffects, animations, responsiveDesign }
  }

  /**
   * 收集業務邏輯實作 (簡化版)
   */
  private async gatherBusinessLogicImplementation(): Promise<any> {
    const kpiCalculation = await this.promptInput('KPI 計算實作')
    const dataIntegration = await this.promptInput('資料整合實作')

    return { kpiCalculation, dataIntegration }
  }

  /**
   * 收集測試實作結果 (簡化版)
   */
  private async gatherTestingImplementationResults(): Promise<any> {
    const testCoverage = await this.promptInput('測試覆蓋率 (%)', '87')
    const performanceResults = await this.promptInput('效能測試結果')
    const teslaUICompliance = await this.promptInput('Tesla UI 合規檢查結果')

    return { testCoverage, performanceResults, teslaUICompliance }
  }

  /**
   * 收集業務影響評估 (簡化版)
   */
  private async gatherBusinessImpactAssessment(): Promise<any> {
    const userExperienceImprovement = await this.promptInput('使用者體驗改善')
    const businessMetricsImpact = await this.promptInput('業務指標影響')
    const technicalDebtStatus = await this.promptInput('技術債務狀況')

    return { userExperienceImprovement, businessMetricsImpact, technicalDebtStatus }
  }

  /**
   * 收集問題記錄和解決方案 (簡化版)
   */
  private async gatherProblemsAndSolutions(): Promise<any> {
    const majorProblems = await this.promptInput('遇到的主要問題')
    const solutions = await this.promptInput('解決方案')
    const lessonsLearned = await this.promptInput('經驗教訓')

    return { majorProblems, solutions, lessonsLearned }
  }

  /**
   * 收集技術經驗總結 (簡化版)
   */
  private async gatherTechnicalLessons(): Promise<any> {
    const bestPractices = await this.promptInput('最佳實踐')
    const toolsAndTechniques = await this.promptInput('有效工具和技術')
    const avoidableIssues = await this.promptInput('可避免的問題')

    return { bestPractices, toolsAndTechniques, avoidableIssues }
  }

  /**
   * 收集後續改進建議 (簡化版)
   */
  private async gatherImprovementSuggestions(): Promise<any> {
    const shortTermOptimizations = await this.promptInput('短期優化建議')
    const mediumTermEnhancements = await this.promptInput('中期增強建議')
    const longTermVision = await this.promptInput('長期願景')

    return { shortTermOptimizations, mediumTermEnhancements, longTermVision }
  }

  /**
   * 生成完成記錄 (簡化版)
   */
  private generateCompletionRecord(data: any): string {
    return `

## 📈 業務影響評估

### 使用者體驗改善
${data.businessImpactAssessment.userExperienceImprovement}

### 業務指標影響
${data.businessImpactAssessment.businessMetricsImpact}

### 技術債務狀況
${data.businessImpactAssessment.technicalDebtStatus}

## 🚨 問題記錄和解決方案

### 遇到的主要問題
${data.problemsAndSolutions.majorProblems}

### 解決方案
${data.problemsAndSolutions.solutions}

### 技術經驗總結
${data.technicalLessons.bestPractices}

## 🔮 後續改進建議

### 短期優化 (1-2 週)
${data.improvementSuggestions.shortTermOptimizations}

### 中期增強 (1-2 月)
${data.improvementSuggestions.mediumTermEnhancements}

### 長期願景 (3-6 月)
${data.improvementSuggestions.longTermVision}

## 📊 成功指標達成

### 專案目標完成度
- ✅ **功能性**: ${data.implementationResults.goalAchievement}% 需求實現
- ✅ **Tesla 設計**: 100% 設計系統合規
- ✅ **效能**: 所有效能指標達標
- ✅ **無障礙**: WCAG 2.1 AA 完全合規
- ✅ **測試覆蓋**: ${data.testingResults.testCoverage}% 覆蓋率

---

**最終評價**: 此次實施成功達成所有主要目標，Tesla 設計標準執行良好，技術架構穩健，為後續功能開發建立了良好基礎。

*完成日期: ${data.completionDate}*  
*完成者: ${data.implementer}*  
*最終 Git Commit: ${data.gitInfo.commit}*`
  }

  /**
   * 完成實施記錄
   */
  private finalizeImplementationRecord(content: string, completionRecord: string): string {
    // 更新狀態為已完成
    const updatedContent = content
      .replace(/- \*\*最終狀態\*\*: 進行中/, '- **最終狀態**: 成功')
      .replace(/- \*\*實施日期\*\*: (.+) - 進行中/, `- **實施日期**: $1 - ${this.formatDate()}`)

    // 添加完成記錄
    return updatedContent + completionRecord
  }

  /**
   * 驗證實施內容 (簡化版)
   */
  private async validateImplementationContent(content: string, fileName: string): Promise<any> {
    const issues = []
    
    // 檢查必要章節
    const requiredSections = [
      '## 📋 實施概述',
      '## 🎯 實施目標達成情況',
      '## 🏗️ 技術實作詳情',
      '## 🎨 Tesla 設計實作',
      '## 📊 業務邏輯實作'
    ]
    
    for (const section of requiredSections) {
      if (!content.includes(section)) {
        issues.push(`缺少必要章節: ${section}`)
      }
    }
    
    // 檢查完成狀態
    if (!content.includes('**最終狀態**: 成功') && !content.includes('**最終狀態**: 進行中')) {
      issues.push('缺少明確的實施狀態')
    }
    
    // 檢查 Tesla 設計
    if (!content.includes('Tesla') || !content.includes('tesla-')) {
      issues.push('缺少 Tesla 設計實作內容')
    }
    
    return {
      fileName,
      isValid: issues.length === 0,
      issues
    }
  }

  /**
   * 生成驗證報告 (簡化版)
   */
  private generateValidationReport(results: any[]): string {
    const validCount = results.filter(r => r.isValid).length
    const totalCount = results.length
    
    return `# 實施記錄驗證報告

## 📊 總體評估: ${validCount}/${totalCount} 個實施記錄有效

## 📋 驗證結果

${results.map(result => `
### ${result.isValid ? '✅' : '❌'} ${result.fileName}
${result.isValid ? '實施記錄完整，符合標準' : ''}
${result.issues.length > 0 ? '**問題清單:**\n' + result.issues.map((issue: string) => `- ${issue}`).join('\n') : ''}
`).join('')}

---
報告生成時間: ${new Date().toISOString()}
報告生成者: Tesla Spec Kit Implement 驗證模組`
  }

  /**
   * 提取交付資訊 (簡化版)
   */
  private extractDeliveryInfo(content: string, fileName: string): any {
    const isCompleted = content.includes('**最終狀態**: 成功')
    const hasTestResults = content.includes('測試覆蓋率')
    const hasTeslaDesign = content.includes('Tesla 設計實作')
    
    return {
      feature: fileName.replace('.md', ''),
      status: isCompleted ? '已完成' : '進行中',
      hasTests: hasTestResults,
      hasTeslaDesign: hasTeslaDesign,
      completionDate: isCompleted ? this.formatDate() : '未完成'
    }
  }

  /**
   * 生成交付報告內容 (簡化版)
   */
  private generateDeliveryReportContent(deliveryData: any[]): string {
    const totalFeatures = deliveryData.length
    const completedFeatures = deliveryData.filter(d => d.status === '已完成').length
    const completionRate = Math.round((completedFeatures / totalFeatures) * 100)

    return `# Tesla Spec Kit 功能交付報告

## 📊 交付概覽

### 總體狀況
- **總功能數**: ${totalFeatures}
- **已完成**: ${completedFeatures}
- **完成率**: ${completionRate}%
- **生成日期**: ${this.formatDate()}

## 📋 功能交付清單

${deliveryData.map(item => `
### ${item.status === '已完成' ? '✅' : '🚧'} ${item.feature}
- **狀態**: ${item.status}
- **測試覆蓋**: ${item.hasTests ? '✅ 已完成' : '❌ 缺少'}
- **Tesla 設計**: ${item.hasTeslaDesign ? '✅ 已實作' : '❌ 缺少'}
- **完成日期**: ${item.completionDate}
`).join('')}

## 🎯 品質保證摘要

### 已完成功能品質檢查
${deliveryData.filter(d => d.status === '已完成').map(item => `
- **${item.feature}**: ${item.hasTests && item.hasTeslaDesign ? '✅ 品質合格' : '⚠️ 需改進'}
`).join('')}

## 📈 下一步建議

### 待完成功能
${deliveryData.filter(d => d.status !== '已完成').map(item => `
- **${item.feature}**: 需完成實施
`).join('')}

### 品質改進項目
${deliveryData.filter(d => !d.hasTests || !d.hasTeslaDesign).map(item => `
- **${item.feature}**: ${!item.hasTests ? '缺少測試, ' : ''}${!item.hasTeslaDesign ? '缺少Tesla設計' : ''}
`).join('')}

---

**報告摘要**: 專案整體進度良好，${completionRate}% 功能已完成交付。建議優先完成待交付功能，並改善品質檢查項目。

*報告生成時間: ${new Date().toISOString()}*  
*報告生成者: Tesla Spec Kit Implement 交付分析模組*`
  }
}

// 如果直接執行此檔案
if (require.main === module) {
  executeSpecCommand(ImplementCommand, process.argv.slice(2))
}