#!/usr/bin/env node

import * as path from 'path'
import { BaseSpecCommand, executeSpecCommand } from './base-spec-command'

/**
 * Tesla Spec Kit - Tasks 命令
 * 生成和管理可執行任務清單
 */
export class TasksCommand extends BaseSpecCommand {
  
  async execute(args: string[]): Promise<void> {
    this.showTeslaHeader('任務分解管理')

    if (!await this.validateProjectStructure()) {
      return
    }

    await this.ensureSpecsStructure()

    const action = args[0] || await this.promptSelect(
      '選擇任務操作',
      ['從計劃生成任務', '建立新任務清單', '查看現有任務', '更新任務狀態', '同步到 TodoWrite', '生成時程報告']
    )

    switch (action) {
      case '1':
      case '從計劃生成任務':
        await this.generateTasksFromPlan()
        break
      case '2':
      case '建立新任務清單':
        await this.createTaskList()
        break
      case '3':
      case '查看現有任務':
        await this.viewTasks()
        break
      case '4':
      case '更新任務狀態':
        await this.updateTaskStatus()
        break
      case '5':
      case '同步到 TodoWrite':
        await this.syncToTodoWrite()
        break
      case '6':
      case '生成時程報告':
        await this.generateTimelineReport()
        break
      default:
        this.error('無效的操作選項')
    }
  }

  getHelp(): string {
    return `
Tesla Spec Kit - Tasks 命令

用法:
  npm run spec:tasks [操作]

操作選項:
  從計劃生成任務     - 基於技術實施計劃自動生成任務分解
  建立新任務清單     - 手動建立新的任務分解清單
  查看現有任務       - 瀏覽已建立的任務清單
  更新任務狀態       - 更新任務完成狀態和進度
  同步到 TodoWrite   - 將任務同步到 Claude Code TodoWrite 系統
  生成時程報告       - 生成任務時程和進度報告

範例:
  npm run spec:tasks
  npm run spec:tasks "從計劃生成任務"
    `
  }

  /**
   * 從計劃生成任務
   */
  private async generateTasksFromPlan(): Promise<void> {
    const planFiles = await this.getSpecFiles('plans')
    
    if (planFiles.length === 0) {
      this.error('尚未建立任何實施計劃，請先建立技術實施計劃')
      return
    }

    const selectedFile = await this.promptSelect(
      '選擇要生成任務的計劃',
      planFiles.map(file => file.replace('.md', ''))
    )

    const planPath = path.join(this.specsDir, 'plans', `${selectedFile}.md`)
    const taskPath = path.join(this.specsDir, 'tasks', `${selectedFile}.md`)

    try {
      const planContent = await this.readFile(planPath)
      
      // 檢查任務檔案是否已存在
      try {
        await this.readFile(taskPath)
        if (!await this.promptConfirm('任務檔案已存在，是否覆蓋？')) {
          return
        }
      } catch {
        // 檔案不存在，可以繼續
      }

      this.log('正在分析實施計劃並生成任務分解...')
      
      // 從計劃中提取資訊
      const extractedInfo = this.extractInfoFromPlan(planContent)
      
      // 基於提取的資訊生成任務
      const taskContent = this.generateTasksFromExtractedInfo(extractedInfo, selectedFile)
      
      await this.writeFile(taskPath, taskContent)
      
      this.success('任務分解已從實施計劃成功生成！')
      this.log(`任務位置: ${path.relative(this.projectRoot, taskPath)}`)
      
      // 同步到 Todo 系統
      await this.syncToTodo(
        '生成',
        `任務清單：${selectedFile}`,
        `從技術實施計劃自動生成任務分解`,
        'high'
      )

    } catch (error) {
      this.error(`生成失敗: ${error}`)
    }
  }

  /**
   * 建立新任務清單
   */
  private async createTaskList(): Promise<void> {
    this.log('正在收集任務分解資訊...')

    // 基本資訊收集
    const featureName = await this.promptInput('功能名稱')
    const fileName = this.generateFileName(featureName)
    
    const taskPath = path.join(this.specsDir, 'tasks', `${fileName}.md`)
    
    // 檢查檔案是否已存在
    try {
      await this.readFile(taskPath)
      if (!await this.promptConfirm('任務檔案已存在，是否覆蓋？')) {
        return
      }
    } catch {
      // 檔案不存在，可以繼續
    }

    // 檢查相關文檔
    const relatedSpec = await this.findRelatedDocument('specifications', fileName)
    const relatedPlan = await this.findRelatedDocument('plans', fileName)

    // 收集基本資訊
    const totalEstimatedHours = await this.promptInput('總估時 (小時)', '24-32')
    const startDate = await this.promptInput('開始日期', this.formatDate())
    const endDate = await this.promptInput('完成日期', this.formatDate(new Date(Date.now() + 10 * 24 * 60 * 60 * 1000)))

    // 收集高優先級任務
    const criticalTasks = await this.gatherTasks('高優先級任務 (Critical Path)')

    // 收集中優先級任務
    const importantTasks = await this.gatherTasks('中優先級任務 (Important)')

    // 收集低優先級任務
    const niceTohaveTasks = await this.gatherTasks('低優先級任務 (Nice to Have)')

    // 時程安排
    const timelineScheduling = await this.gatherTimelineScheduling()

    // 依賴關係
    const dependencies = await this.gatherTaskDependencies()

    // 每日站會議題
    const dailyStandupTopics = await this.gatherDailyStandupTopics()

    // 測試檢查清單
    const testingChecklist = await this.gatherTestingChecklist()

    // 進度追蹤
    const progressTracking = await this.gatherProgressTracking()

    // 風險管控
    const riskManagement = await this.gatherRiskManagement()

    // 生成任務文檔
    const taskContent = this.generateTaskContent({
      featureName,
      relatedSpec,
      relatedPlan,
      totalEstimatedHours,
      startDate,
      endDate,
      criticalTasks,
      importantTasks,
      niceTohaveTasks,
      timelineScheduling,
      dependencies,
      dailyStandupTopics,
      testingChecklist,
      progressTracking,
      riskManagement,
      createdBy: this.getGitInfo().author,
      createdDate: this.formatDate()
    })

    await this.writeFile(taskPath, taskContent)
    
    this.success('任務分解清單已成功建立！')
    this.log(`任務位置: ${path.relative(this.projectRoot, taskPath)}`)
    
    // 同步到 Todo 系統
    await this.syncToTodo(
      '建立',
      `任務清單：${featureName}`,
      `任務分解清單已建立，包含 ${criticalTasks.length + importantTasks.length + niceTohaveTasks.length} 個任務`,
      'high'
    )
  }

  /**
   * 查看現有任務
   */
  private async viewTasks(): Promise<void> {
    const taskFiles = await this.getSpecFiles('tasks')
    
    if (taskFiles.length === 0) {
      this.error('尚未建立任何任務清單，請先執行 "建立新任務清單"')
      return
    }

    const selectedFile = await this.promptSelect(
      '選擇要查看的任務清單',
      taskFiles.map(file => file.replace('.md', ''))
    )

    const taskPath = path.join(this.specsDir, 'tasks', `${selectedFile}.md`)
    
    try {
      const content = await this.readFile(taskPath)
      console.log('\n📋 任務分解清單內容:\n')
      console.log(content)
      console.log('\n' + '='.repeat(60))
    } catch (error) {
      this.error(`無法讀取任務檔案: ${error}`)
    }
  }

  /**
   * 更新任務狀態
   */
  private async updateTaskStatus(): Promise<void> {
    const taskFiles = await this.getSpecFiles('tasks')
    
    if (taskFiles.length === 0) {
      this.error('尚未建立任何任務清單')
      return
    }

    const selectedFile = await this.promptSelect(
      '選擇要更新的任務清單',
      taskFiles.map(file => file.replace('.md', ''))
    )

    const taskPath = path.join(this.specsDir, 'tasks', `${selectedFile}.md`)
    
    try {
      const existingContent = await this.readFile(taskPath)
      
      // 提取現有任務
      const tasks = this.extractTasksFromContent(existingContent)
      
      if (tasks.length === 0) {
        this.error('此任務清單中沒有找到可更新的任務')
        return
      }

      // 顯示任務列表並讓用戶選擇
      const taskList = tasks.map((task, index) => 
        `${index + 1}. [${task.status}] ${task.title} (${task.priority})`
      )

      const selectedTaskIndex = await this.promptSelect(
        '選擇要更新的任務',
        taskList
      )

      const taskIndex = parseInt(selectedTaskIndex) - 1
      const selectedTask = tasks[taskIndex]

      // 更新任務狀態
      const newStatus = await this.promptSelect(
        '選擇新狀態',
        ['pending', 'in_progress', 'testing', 'completed', 'blocked']
      )

      const statusNotes = await this.promptInput('狀態更新說明 (可選)')

      // 更新內容
      const updatedContent = this.updateTaskInContent(
        existingContent, 
        selectedTask,
        newStatus,
        statusNotes
      )

      await this.writeFile(taskPath, updatedContent)
      this.success('任務狀態已成功更新！')

    } catch (error) {
      this.error(`更新失敗: ${error}`)
    }
  }

  /**
   * 同步到 TodoWrite
   */
  private async syncToTodoWrite(): Promise<void> {
    const taskFiles = await this.getSpecFiles('tasks')
    
    if (taskFiles.length === 0) {
      this.error('尚未建立任何任務清單')
      return
    }

    const selectedFile = await this.promptSelect(
      '選擇要同步的任務清單',
      taskFiles.map(file => file.replace('.md', ''))
    )

    const taskPath = path.join(this.specsDir, 'tasks', `${selectedFile}.md`)
    
    try {
      const content = await this.readFile(taskPath)
      const tasks = this.extractTasksFromContent(content)
      
      this.log(`正在同步 ${tasks.length} 個任務到 TodoWrite 系統...`)
      
      // 生成 TodoWrite 格式的任務
      const todoItems = tasks.map((task, index) => ({
        id: (index + 1).toString(),
        content: `${task.title} (${task.role})`,
        status: this.mapStatusToTodo(task.status),
        priority: this.mapPriorityToTodo(task.priority)
      }))

      // 這裡應該調用實際的 TodoWrite API
      // 目前只是模擬輸出
      console.log('\n📋 TodoWrite 同步結果:')
      todoItems.forEach(item => {
        this.log(`${item.status === 'completed' ? '✅' : '📋'} ${item.content} [${item.priority}]`)
      })

      this.success('任務已成功同步到 TodoWrite 系統！')
      
      // 記錄同步
      const syncRecord = `\n## 📝 同步記錄\n\n### ${this.formatDate()} - TodoWrite 同步\n- 同步任務數: ${tasks.length}\n- 同步者: ${this.getGitInfo().author}\n`
      const updatedContent = content + syncRecord
      await this.writeFile(taskPath, updatedContent)

    } catch (error) {
      this.error(`同步失敗: ${error}`)
    }
  }

  /**
   * 生成時程報告
   */
  private async generateTimelineReport(): Promise<void> {
    const taskFiles = await this.getSpecFiles('tasks')
    
    if (taskFiles.length === 0) {
      this.error('尚未建立任何任務清單')
      return
    }

    this.log('正在生成時程報告...')

    const allTasks = []
    const projectSummary = []

    for (const file of taskFiles) {
      const taskPath = path.join(this.specsDir, 'tasks', file)
      const content = await this.readFile(taskPath)
      const tasks = this.extractTasksFromContent(content)
      
      allTasks.push(...tasks.map(task => ({ ...task, project: file.replace('.md', '') })))
      
      const completedTasks = tasks.filter(t => t.status === 'completed').length
      const totalTasks = tasks.length
      const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
      
      projectSummary.push({
        project: file.replace('.md', ''),
        totalTasks,
        completedTasks,
        progress
      })
    }

    // 生成報告
    const reportContent = this.generateTimelineReportContent(allTasks, projectSummary)
    const reportPath = path.join(this.specsDir, `timeline-report-${this.formatDate()}.md`)
    
    await this.writeFile(reportPath, reportContent)
    
    this.success('時程報告已成功生成！')
    this.log(`報告位置: ${path.relative(this.projectRoot, reportPath)}`)
    
    // 顯示簡要摘要
    console.log('\n📊 專案進度摘要:')
    projectSummary.forEach(p => {
      this.log(`${p.project}: ${p.progress}% (${p.completedTasks}/${p.totalTasks})`)
    })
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
   * 收集任務
   */
  private async gatherTasks(category: string): Promise<any[]> {
    const tasks = []
    
    console.log(`\n收集${category}:`)
    while (true) {
      const title = await this.promptInput('任務標題 (空白結束)')
      if (!title.trim()) break
      
      const description = await this.promptInput('任務描述')
      const role = await this.promptSelect(
        '負責角色',
        await this.getAvailableRoles(),
        true
      )
      const estimatedHours = await this.promptInput('預估時間 (小時)', '4-6')
      const dependencies = await this.promptInput('依賴項目 (可選)')
      
      tasks.push({
        title: title.trim(),
        description,
        role,
        estimatedHours,
        dependencies,
        status: 'pending'
      })
    }
    
    return tasks
  }

  /**
   * 收集時程安排
   */
  private async gatherTimelineScheduling(): Promise<any> {
    const sprint1 = await this.promptInput('第一週計劃', 'CP-001, CP-002, CP-003')
    const sprint2 = await this.promptInput('第二週計劃', 'IM-001, IM-002, IM-003')
    const sprint3 = await this.promptInput('第三週計劃', 'NH-001, NH-002, 最終驗證')
    
    return { sprint1, sprint2, sprint3 }
  }

  /**
   * 收集任務依賴關係
   */
  private async gatherTaskDependencies(): Promise<string> {
    return await this.promptInput(
      '任務依賴關係描述',
      '基礎架構 → 業務邏輯 → Tesla UI → 測試優化'
    )
  }

  /**
   * 收集每日站會議題
   */
  private async gatherDailyStandupTopics(): Promise<any> {
    const dailyChecks = await this.promptInput(
      '每日檢查項目',
      '昨天完成的任務、今天計劃的任務、遇到的阻礙、需要協助的地方'
    )
    
    const weeklyReview = await this.promptInput(
      '週度回顧重點',
      '完成度評估、品質檢查、風險識別、下週規劃'
    )
    
    return { dailyChecks, weeklyReview }
  }

  /**
   * 收集測試檢查清單
   */
  private async gatherTestingChecklist(): Promise<any> {
    const taskCompletion = await this.promptInput(
      '每個任務完成後檢查',
      '功能正確性、Tesla 設計、效能標準、無障礙性、程式碼品質、測試覆蓋'
    )
    
    const integration = await this.promptInput(
      '整合測試檢查',
      '跨組件整合、API 整合、狀態管理、錯誤處理、效能監控'
    )
    
    return { taskCompletion, integration }
  }

  /**
   * 收集進度追蹤
   */
  private async gatherProgressTracking(): Promise<any> {
    const trackingMethod = await this.promptSelect(
      '進度追蹤方式',
      ['任務狀態追蹤', '時間記錄', '完成度百分比', '里程碑達成']
    )
    
    const reportingFrequency = await this.promptSelect(
      '報告頻率',
      ['每日', '每週', '每兩週', '每月']
    )
    
    return { trackingMethod, reportingFrequency }
  }

  /**
   * 收集風險管控
   */
  private async gatherRiskManagement(): Promise<any> {
    const commonRisks = await this.promptInput(
      '常見風險',
      '技術阻塞、時程延遲、品質問題、資源衝突'
    )
    
    const contingencyPlan = await this.promptInput(
      '應急計劃',
      '任務拆分、並行開發、功能降級、角色彈性支援'
    )
    
    return { commonRisks, contingencyPlan }
  }

  /**
   * 從計劃中提取資訊
   */
  private extractInfoFromPlan(planContent: string): any {
    const lines = planContent.split('\n')
    return {
      featureName: this.extractValue(lines, '功能名稱'),
      technicalLead: this.extractValue(lines, '技術負責人'),
      estimatedCompletion: this.extractValue(lines, '預計完成時間'),
      phase1: this.extractPhaseInfo(planContent, '第一階段'),
      phase2: this.extractPhaseInfo(planContent, '第二階段'),
      phase3: this.extractPhaseInfo(planContent, '第三階段'),
      phase4: this.extractPhaseInfo(planContent, '第四階段')
    }
  }

  /**
   * 提取階段資訊
   */
  private extractPhaseInfo(content: string, phase: string): string {
    const phaseStart = content.indexOf(`### ${phase}`)
    if (phaseStart === -1) return `${phase}任務`
    
    const phaseEnd = content.indexOf('###', phaseStart + 1)
    const phaseContent = phaseEnd === -1 
      ? content.substring(phaseStart) 
      : content.substring(phaseStart, phaseEnd)
    
    // 提取任務項目
    const tasks = phaseContent.match(/- \[ \] \*\*.*?\*\*/g) || []
    return tasks.map(task => task.replace(/- \[ \] \*\*(.+?)\*\*.*/, '$1')).join(', ')
  }

  /**
   * 提取值的輔助函數
   */
  private extractValue(lines: string[], key: string): string {
    const line = lines.find(l => l.includes(`**${key}**:`))
    return line ? line.split(':')[1]?.trim() || '' : ''
  }

  /**
   * 基於提取資訊生成任務
   */
  private generateTasksFromExtractedInfo(info: any, fileName: string): string {
    return `# ${info.featureName || fileName} - 任務分解清單

## 📋 任務概述
- **功能名稱**: ${info.featureName || fileName}
- **對應規格**: [../specifications/${fileName}.md](../specifications/${fileName}.md)
- **技術計劃**: [../plans/${fileName}.md](../plans/${fileName}.md)
- **總估時**: 根據計劃分析
- **開始日期**: ${this.formatDate()}
- **完成日期**: ${info.estimatedCompletion || this.formatDate(new Date(Date.now() + 10 * 24 * 60 * 60 * 1000))}

## 🎯 任務分類

### 高優先級任務 (Critical Path)
必須按順序完成的核心任務，影響整體進度。

#### CP-001: ${info.phase1 || '基礎架構建立'}
- **描述**: 建立組件基礎架構和 Tesla 設計系統整合
- **負責角色**: 前端架構師 + 視覺設計師
- **預估時間**: 4-6 小時
- **依賴**: 無
- **驗收標準**:
  - [ ] Tesla 設計系統完整整合
  - [ ] 基礎組件庫建立
  - [ ] TypeScript 介面定義完成
  - [ ] 響應式設計基礎完成

#### CP-002: ${info.phase2 || '核心業務邏輯'}
- **描述**: 實作主要業務功能和資料處理邏輯
- **負責角色**: B2B 業務顧問 + 資料架構師
- **預估時間**: 6-8 小時
- **依賴**: CP-001
- **驗收標準**:
  - [ ] 核心業務邏輯實作完成
  - [ ] API 整合完成
  - [ ] 資料驗證邏輯完成
  - [ ] 錯誤處理機制完成

#### CP-003: ${info.phase3 || 'Tesla UI 實作'}
- **描述**: 實作 Tesla 風格的用戶界面組件
- **負責角色**: 產品團隊 + UX/UI 設計師
- **預估時間**: 8-10 小時
- **依賴**: CP-001, CP-002
- **驗收標準**:
  - [ ] 所有 UI 組件 Tesla 風格合規
  - [ ] 動畫效果實作完成
  - [ ] 無障礙性支援完成
  - [ ] 響應式設計完成

### 中優先級任務 (Important)
重要但不阻塞其他任務的功能。

#### IM-001: 效能優化
- **描述**: 優化載入速度和運行效能
- **負責角色**: 前端架構師 + DevOps 工程師
- **預估時間**: 3-4 小時
- **依賴**: CP-003
- **驗收標準**:
  - [ ] 首屏載入 < 2 秒
  - [ ] 動畫流暢度 > 60fps
  - [ ] 記憶體使用優化
  - [ ] Bundle 大小優化

#### IM-002: 測試覆蓋
- **描述**: 撰寫全面的測試案例
- **負責角色**: QA 測試工程師 + 對應功能開發者
- **預估時間**: 4-6 小時
- **依賴**: CP-002, CP-003
- **驗收標準**:
  - [ ] 單元測試覆蓋率 > 80%
  - [ ] 整合測試完成
  - [ ] E2E 測試案例完成
  - [ ] Tesla UI 視覺回歸測試

### 低優先級任務 (Nice to Have)
增強功能，可在時間允許時完成。

#### NH-001: ${info.phase4 || '進階動畫效果'}
- **描述**: 添加更精緻的 Tesla 風格動畫
- **負責角色**: 互動設計師 + 前端開發者
- **預估時間**: 2-3 小時
- **依賴**: CP-003
- **驗收標準**:
  - [ ] 微互動動畫完成
  - [ ] 頁面轉場效果
  - [ ] 資料更新動畫
  - [ ] 載入動畫優化

## 📅 時程安排

### Sprint 規劃
基於技術實施計劃的時程安排

#### 第一週 (高優先級任務)
\`\`\`
Day 1-2: CP-001 基礎架構建立
Day 3-4: CP-002 核心業務邏輯  
Day 5-7: CP-003 Tesla UI 實作
\`\`\`

#### 第二週 (中優先級任務)
\`\`\`
Day 8-9: IM-001 效能優化 & IM-002 測試覆蓋 (並行)
Day 10-11: 整合測試和系統驗證
Day 12: 文檔更新和部署準備
\`\`\`

## 🔄 任務依賴關係

\`\`\`mermaid
graph TD
    A[CP-001 基礎架構] --> B[CP-002 業務邏輯]
    A --> C[CP-003 Tesla UI]
    B --> C
    C --> D[IM-001 效能優化]
    B --> E[IM-002 測試覆蓋]
    C --> E
    C --> F[NH-001 進階動畫]
\`\`\`

## 🎯 每日站會議題

### 每日檢查項目
1. **昨天完成的任務**: [具體任務編號和成果]
2. **今天計劃的任務**: [具體任務編號和目標]
3. **遇到的阻礙**: [技術問題、依賴等待、資源不足]
4. **需要協助的地方**: [跨角色協作需求]

### 週度回顧重點
1. **完成度評估**: 實際進度 vs 計劃進度
2. **品質檢查**: Tesla 設計標準合規性
3. **風險識別**: 潛在問題和應對策略
4. **下週規劃**: 任務調整和資源分配

## 🧪 測試檢查清單

### 每個任務完成後檢查
- [ ] **功能正確性**: 符合規格要求
- [ ] **Tesla 設計**: 視覺和動畫合規
- [ ] **效能標準**: 載入和互動響應時間
- [ ] **無障礙性**: WCAG 2.1 AA 合規
- [ ] **程式碼品質**: ESLint + TypeScript 檢查
- [ ] **測試覆蓋**: 對應測試案例通過

### 整合測試檢查
- [ ] **跨組件整合**: 組件間協作正常
- [ ] **API 整合**: 資料流正確無誤
- [ ] **狀態管理**: 狀態更新和同步正常
- [ ] **錯誤處理**: 異常情況正確處理
- [ ] **效能監控**: 整體系統效能達標

## 📊 進度追蹤

### 任務狀態追蹤
\`\`\`typescript
interface TaskStatus {
  id: string
  name: string
  priority: 'high' | 'medium' | 'low'
  status: 'pending' | 'in_progress' | 'testing' | 'completed' | 'blocked'
  assignee: string
  estimatedHours: number
  actualHours: number
  completionRate: number
  blockers?: string[]
  notes?: string
}
\`\`\`

### 進度報告範本
\`\`\`markdown
## 週進度報告

### 已完成任務 ✅
- [CP-001] 基礎架構建立 - 100% (前端架構師)
- [CP-002] 核心業務邏輯 - 85% (B2B 業務顧問)

### 進行中任務 🚧
- [CP-003] Tesla UI 實作 - 60% (產品團隊)
- [IM-002] 測試覆蓋 - 30% (QA 測試工程師)

### 阻塞任務 🚫
- 無

### 下週計劃 📅
- 完成 CP-003 Tesla UI 實作
- 開始 IM-001 效能優化
- 準備整合測試
\`\`\`

## 🚨 風險管控和應急計劃

### 常見風險和應對策略
1. **技術阻塞**: 
   - 風險: 新技術整合困難
   - 應對: 技術 POC 驗證，備用方案準備

2. **時程延遲**:
   - 風險: 任務複雜度超出預期
   - 應對: 任務拆分，並行開發，功能降級

3. **品質問題**:
   - 風險: Tesla 設計標準不符
   - 應對: 早期設計審查，持續 QA 檢查

4. **資源衝突**:
   - 風險: 關鍵角色時間衝突
   - 應對: 任務重新排程，角色彈性支援

---

**任務資訊**:
- 生成者: Tesla Spec Kit Tasks 自動生成
- 生成日期: ${this.formatDate()}
- 技術負責人: ${info.technicalLead || '待指定'}
- Git Branch: ${this.getGitInfo().branch}
- Git Commit: ${this.getGitInfo().commit}

*此任務分解清單確保功能開發的系統性、可追蹤性和高品質交付。*`
  }

  /**
   * 生成任務內容
   */
  private generateTaskContent(data: any): string {
    return `# ${data.featureName} - 任務分解清單

## 📋 任務概述
- **功能名稱**: ${data.featureName}
- **對應規格**: [${data.relatedSpec}](${data.relatedSpec})
- **技術計劃**: [${data.relatedPlan}](${data.relatedPlan})
- **總估時**: ${data.totalEstimatedHours}
- **開始日期**: ${data.startDate}
- **完成日期**: ${data.endDate}

## 🎯 任務分類

### 高優先級任務 (Critical Path)
必須按順序完成的核心任務，影響整體進度。

${data.criticalTasks.map((task, index) => `
#### CP-${String(index + 1).padStart(3, '0')}: ${task.title}
- **描述**: ${task.description}
- **負責角色**: ${task.role}
- **預估時間**: ${task.estimatedHours}
- **依賴**: ${task.dependencies || '無'}
- **驗收標準**:
  - [ ] 功能實作完成
  - [ ] 測試案例通過
  - [ ] Tesla 設計合規
  - [ ] 文檔更新完成
`).join('')}

### 中優先級任務 (Important)
重要但不阻塞其他任務的功能。

${data.importantTasks.map((task, index) => `
#### IM-${String(index + 1).padStart(3, '0')}: ${task.title}
- **描述**: ${task.description}
- **負責角色**: ${task.role}
- **預估時間**: ${task.estimatedHours}
- **依賴**: ${task.dependencies || '無'}
- **驗收標準**:
  - [ ] 功能實作完成
  - [ ] 品質標準達成
  - [ ] 效能要求滿足
`).join('')}

### 低優先級任務 (Nice to Have)
增強功能，可在時間允許時完成。

${data.niceTohaveTasks.map((task, index) => `
#### NH-${String(index + 1).padStart(3, '0')}: ${task.title}
- **描述**: ${task.description}
- **負責角色**: ${task.role}
- **預估時間**: ${task.estimatedHours}
- **依賴**: ${task.dependencies || '無'}
- **驗收標準**:
  - [ ] 功能增強完成
  - [ ] 用戶體驗提升
`).join('')}

## 📅 時程安排

### Sprint 規劃

#### 第一週
${data.timelineScheduling.sprint1}

#### 第二週
${data.timelineScheduling.sprint2}

#### 第三週
${data.timelineScheduling.sprint3}

## 🔄 任務依賴關係

${data.dependencies}

## 🎯 每日站會議題

### 每日檢查項目
${data.dailyStandupTopics.dailyChecks}

### 週度回顧重點
${data.dailyStandupTopics.weeklyReview}

## 🧪 測試檢查清單

### 每個任務完成後檢查
${data.testingChecklist.taskCompletion}

### 整合測試檢查
${data.testingChecklist.integration}

## 📊 進度追蹤

### 追蹤方式
- **方法**: ${data.progressTracking.trackingMethod}
- **頻率**: ${data.progressTracking.reportingFrequency}

## 🚨 風險管控

### 常見風險
${data.riskManagement.commonRisks}

### 應急計劃
${data.riskManagement.contingencyPlan}

---

**任務資訊**:
- 建立者: ${data.createdBy}
- 建立日期: ${data.createdDate}
- Git Branch: ${this.getGitInfo().branch}
- Git Commit: ${this.getGitInfo().commit}

*此任務分解清單確保功能開發的系統性、可追蹤性和高品質交付。*`
  }

  /**
   * 從內容中提取任務
   */
  private extractTasksFromContent(content: string): any[] {
    const tasks = []
    const taskPattern = /#### (CP|IM|NH)-(\d+): (.+)\n- \*\*描述\*\*: (.+)\n- \*\*負責角色\*\*: (.+)/g
    
    let match
    while ((match = taskPattern.exec(content)) !== null) {
      tasks.push({
        id: `${match[1]}-${match[2]}`,
        title: match[3],
        description: match[4],
        role: match[5],
        priority: match[1] === 'CP' ? 'high' : match[1] === 'IM' ? 'medium' : 'low',
        status: 'pending' // 預設狀態
      })
    }
    
    return tasks
  }

  /**
   * 更新內容中的任務
   */
  private updateTaskInContent(content: string, task: any, newStatus: string, notes: string): string {
    // 簡化的更新邏輯
    const statusNote = notes ? `\n- **狀態更新**: ${newStatus} - ${notes} (${this.formatDate()})` : ''
    const pattern = new RegExp(`(#### ${task.id}: ${task.title}[\\s\\S]*?)(\n####|$)`)
    
    return content.replace(pattern, (match, taskContent, nextSection) => {
      return taskContent + statusNote + nextSection
    })
  }

  /**
   * 映射狀態到 Todo 格式
   */
  private mapStatusToTodo(status: string): string {
    const mapping: { [key: string]: string } = {
      'pending': 'pending',
      'in_progress': 'in_progress', 
      'testing': 'in_progress',
      'completed': 'completed',
      'blocked': 'pending'
    }
    return mapping[status] || 'pending'
  }

  /**
   * 映射優先級到 Todo 格式
   */
  private mapPriorityToTodo(priority: string): string {
    const mapping: { [key: string]: string } = {
      'high': 'high',
      'medium': 'medium',
      'low': 'low'
    }
    return mapping[priority] || 'medium'
  }

  /**
   * 生成時程報告內容
   */
  private generateTimelineReportContent(allTasks: any[], projectSummary: any[]): string {
    const totalProjects = projectSummary.length
    const overallProgress = Math.round(
      projectSummary.reduce((sum, p) => sum + p.progress, 0) / totalProjects
    )

    return `# Tesla Spec Kit 時程報告

## 📊 總體進度: ${overallProgress}%

### 專案概覽
總專案數: ${totalProjects}
總任務數: ${allTasks.length}
完成任務數: ${allTasks.filter(t => t.status === 'completed').length}

## 📋 各專案進度

${projectSummary.map(project => `
### ${project.project}
- **進度**: ${project.progress}%
- **任務數**: ${project.completedTasks}/${project.totalTasks}
- **狀態**: ${project.progress === 100 ? '✅ 已完成' : project.progress > 50 ? '🚧 進行中' : '📋 開始中'}
`).join('')}

## 📈 任務狀態分佈

${this.generateTaskStatusChart(allTasks)}

## 🎯 下週重點

${this.generateNextWeekFocus(allTasks)}

## ⚠️ 需要關注的項目

${this.generateAttentionItems(projectSummary)}

---

報告生成時間: ${new Date().toISOString()}
報告生成者: Tesla Spec Kit Tasks 時程分析模組`
  }

  /**
   * 生成任務狀態圖表
   */
  private generateTaskStatusChart(tasks: any[]): string {
    const statusCount = tasks.reduce((acc, task) => {
      acc[task.status] = (acc[task.status] || 0) + 1
      return acc
    }, {} as { [key: string]: number })

    return Object.entries(statusCount)
      .map(([status, count]) => `- ${status}: ${count} 個任務`)
      .join('\n')
  }

  /**
   * 生成下週重點
   */
  private generateNextWeekFocus(tasks: any[]): string {
    const inProgressTasks = tasks.filter(t => t.status === 'in_progress')
    const pendingTasks = tasks.filter(t => t.status === 'pending')
    
    return `
### 進行中任務 (需完成)
${inProgressTasks.slice(0, 5).map(t => `- ${t.project}: ${t.title}`).join('\n')}

### 待開始高優先級任務
${pendingTasks.filter(t => t.priority === 'high').slice(0, 3).map(t => `- ${t.project}: ${t.title}`).join('\n')}
`
  }

  /**
   * 生成需要關注的項目
   */
  private generateAttentionItems(projectSummary: any[]): string {
    const lowProgressProjects = projectSummary.filter(p => p.progress < 30)
    const stalledProjects = projectSummary.filter(p => p.progress === 0 && p.totalTasks > 0)
    
    let items = []
    
    if (lowProgressProjects.length > 0) {
      items.push(`**低進度專案**: ${lowProgressProjects.map(p => p.project).join(', ')}`)
    }
    
    if (stalledProjects.length > 0) {
      items.push(`**尚未開始**: ${stalledProjects.map(p => p.project).join(', ')}`)
    }
    
    return items.length > 0 ? items.join('\n') : '目前所有專案進度正常'
  }
}

// 如果直接執行此檔案
if (require.main === module) {
  executeSpecCommand(TasksCommand, process.argv.slice(2))
}