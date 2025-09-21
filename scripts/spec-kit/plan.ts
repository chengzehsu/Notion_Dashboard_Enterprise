#!/usr/bin/env node

import * as path from 'path'
import { BaseSpecCommand, executeSpecCommand } from './base-spec-command'

/**
 * Tesla Spec Kit - Plan 命令
 * 創建和管理技術實施計劃
 */
export class PlanCommand extends BaseSpecCommand {
  
  async execute(args: string[]): Promise<void> {
    this.showTeslaHeader('技術實施計劃')

    if (!await this.validateProjectStructure()) {
      return
    }

    await this.ensureSpecsStructure()

    const action = args[0] || await this.promptSelect(
      '選擇計劃操作',
      ['建立新實施計劃', '查看現有計劃', '更新計劃', '從規格生成計劃', '驗證計劃可行性']
    )

    switch (action) {
      case '1':
      case '建立新實施計劃':
        await this.createImplementationPlan()
        break
      case '2':
      case '查看現有計劃':
        await this.viewPlans()
        break
      case '3':
      case '更新計劃':
        await this.updatePlan()
        break
      case '4':
      case '從規格生成計劃':
        await this.generatePlanFromSpec()
        break
      case '5':
      case '驗證計劃可行性':
        await this.validatePlanFeasibility()
        break
      default:
        this.error('無效的操作選項')
    }
  }

  getHelp(): string {
    return `
Tesla Spec Kit - Plan 命令

用法:
  npm run spec:plan [操作]

操作選項:
  建立新實施計劃   - 創建新功能的技術實施計劃
  查看現有計劃     - 瀏覽已建立的實施計劃
  更新計劃         - 更新現有實施計劃
  從規格生成計劃   - 基於功能規格自動生成實施計劃
  驗證計劃可行性   - 檢查實施計劃的技術可行性

範例:
  npm run spec:plan
  npm run spec:plan "建立新實施計劃"
    `
  }

  /**
   * 建立新實施計劃
   */
  private async createImplementationPlan(): Promise<void> {
    this.log('正在收集技術實施計劃資訊...')

    // 基本資訊收集
    const featureName = await this.promptInput('功能名稱')
    const fileName = this.generateFileName(featureName)
    
    const planPath = path.join(this.specsDir, 'plans', `${fileName}.md`)
    
    // 檢查檔案是否已存在
    try {
      await this.readFile(planPath)
      if (!await this.promptConfirm('計劃檔案已存在，是否覆蓋？')) {
        return
      }
    } catch {
      // 檔案不存在，可以繼續
    }

    // 檢查是否有對應的規格文檔
    const hasSpecification = await this.checkSpecificationExists(fileName)
    const specificationDoc = hasSpecification ? `../specifications/${fileName}.md` : '待建立'

    // 收集基本資訊
    const technicalLead = await this.promptInput(
      '技術負責人',
      this.getGitInfo().author
    )

    const estimatedCompletion = await this.promptInput(
      '預計完成時間',
      this.formatDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)) // 7天後
    )

    const dependencies = await this.gatherDependencies()

    // 技術架構設計
    const architectureDesign = await this.gatherArchitectureDesign()

    // 技術棧選擇
    const techStackSelection = await this.gatherTechStackSelection()

    // 設計模式
    const designPatterns = await this.gatherDesignPatterns()

    // 組件設計
    const componentDesign = await this.gatherComponentDesign()

    // Tesla 設計實作
    const teslaDesignImplementation = await this.gatherTeslaDesignImplementation()

    // 資料流設計
    const dataFlowDesign = await this.gatherDataFlowDesign()

    // 測試策略
    const testingStrategy = await this.gatherTestingStrategy()

    // 部署策略
    const deploymentStrategy = await this.gatherDeploymentStrategy()

    // 實施時程
    const implementationTimeline = await this.gatherImplementationTimeline()

    // 品質保證
    const qualityAssurance = await this.gatherQualityAssurance()

    // 風險管控
    const riskManagement = await this.gatherRiskManagement()

    // 生成計劃文檔
    const planContent = this.generatePlanContent({
      featureName,
      specificationDoc,
      technicalLead,
      estimatedCompletion,
      dependencies,
      architectureDesign,
      techStackSelection,
      designPatterns,
      componentDesign,
      teslaDesignImplementation,
      dataFlowDesign,
      testingStrategy,
      deploymentStrategy,
      implementationTimeline,
      qualityAssurance,
      riskManagement,
      createdBy: this.getGitInfo().author,
      createdDate: this.formatDate()
    })

    await this.writeFile(planPath, planContent)
    
    this.success('技術實施計劃已成功建立！')
    this.log(`計劃位置: ${path.relative(this.projectRoot, planPath)}`)
    
    // 同步到 Todo 系統
    await this.syncToTodo(
      '建立',
      `實施計劃：${featureName}`,
      `技術實施計劃已建立，負責人：${technicalLead}`,
      'high'
    )
  }

  /**
   * 查看現有計劃
   */
  private async viewPlans(): Promise<void> {
    const planFiles = await this.getSpecFiles('plans')
    
    if (planFiles.length === 0) {
      this.error('尚未建立任何實施計劃，請先執行 "建立新實施計劃"')
      return
    }

    const selectedFile = await this.promptSelect(
      '選擇要查看的計劃',
      planFiles.map(file => file.replace('.md', ''))
    )

    const planPath = path.join(this.specsDir, 'plans', `${selectedFile}.md`)
    
    try {
      const content = await this.readFile(planPath)
      console.log('\n📋 技術實施計劃內容:\n')
      console.log(content)
      console.log('\n' + '='.repeat(60))
    } catch (error) {
      this.error(`無法讀取計劃檔案: ${error}`)
    }
  }

  /**
   * 更新現有計劃
   */
  private async updatePlan(): Promise<void> {
    const planFiles = await this.getSpecFiles('plans')
    
    if (planFiles.length === 0) {
      this.error('尚未建立任何實施計劃')
      return
    }

    const selectedFile = await this.promptSelect(
      '選擇要更新的計劃',
      planFiles.map(file => file.replace('.md', ''))
    )

    const planPath = path.join(this.specsDir, 'plans', `${selectedFile}.md`)
    
    try {
      const existingContent = await this.readFile(planPath)
      
      const updateType = await this.promptSelect(
        '選擇更新類型',
        [
          '更新時程安排',
          '更新技術架構',
          '更新依賴項目',
          '更新風險評估',
          '更新測試策略',
          '添加進度記錄'
        ]
      )

      let updatedContent = existingContent

      switch (updateType) {
        case '更新時程安排':
          updatedContent = await this.updateTimeline(existingContent)
          break
        case '更新技術架構':
          updatedContent = await this.updateArchitecture(existingContent)
          break
        case '更新依賴項目':
          updatedContent = await this.updateDependencies(existingContent)
          break
        case '更新風險評估':
          updatedContent = await this.updateRiskAssessment(existingContent)
          break
        case '更新測試策略':
          updatedContent = await this.updateTestingStrategy(existingContent)
          break
        case '添加進度記錄':
          updatedContent = await this.addProgressRecord(existingContent)
          break
        default:
          this.log('功能開發中...')
          return
      }

      await this.writeFile(planPath, updatedContent)
      this.success('實施計劃已成功更新！')

    } catch (error) {
      this.error(`更新失敗: ${error}`)
    }
  }

  /**
   * 從規格生成計劃
   */
  private async generatePlanFromSpec(): Promise<void> {
    const specFiles = await this.getSpecFiles('specifications')
    
    if (specFiles.length === 0) {
      this.error('尚未建立任何功能規格，請先建立功能規格')
      return
    }

    const selectedFile = await this.promptSelect(
      '選擇要生成計劃的規格',
      specFiles.map(file => file.replace('.md', ''))
    )

    const specPath = path.join(this.specsDir, 'specifications', `${selectedFile}.md`)
    const planPath = path.join(this.specsDir, 'plans', `${selectedFile}.md`)

    try {
      const specContent = await this.readFile(specPath)
      
      // 檢查計劃檔案是否已存在
      try {
        await this.readFile(planPath)
        if (!await this.promptConfirm('計劃檔案已存在，是否覆蓋？')) {
          return
        }
      } catch {
        // 檔案不存在，可以繼續
      }

      this.log('正在分析功能規格並生成實施計劃...')
      
      // 從規格中提取資訊
      const extractedInfo = this.extractInfoFromSpecification(specContent)
      
      // 基於提取的資訊生成計劃
      const planContent = this.generatePlanFromExtractedInfo(extractedInfo, selectedFile)
      
      await this.writeFile(planPath, planContent)
      
      this.success('實施計劃已從功能規格成功生成！')
      this.log(`計劃位置: ${path.relative(this.projectRoot, planPath)}`)

    } catch (error) {
      this.error(`生成失敗: ${error}`)
    }
  }

  /**
   * 驗證計劃可行性
   */
  private async validatePlanFeasibility(): Promise<void> {
    const planFiles = await this.getSpecFiles('plans')
    
    if (planFiles.length === 0) {
      this.error('尚未建立任何實施計劃')
      return
    }

    this.log('正在驗證實施計劃可行性...')

    const validationResults = []

    for (const file of planFiles) {
      const planPath = path.join(this.specsDir, 'plans', file)
      const content = await this.readFile(planPath)
      
      const validation = await this.validatePlanContent(content, file)
      validationResults.push(validation)
      
      if (validation.feasible) {
        this.success(`✅ ${file}: 計劃可行`)
      } else {
        this.error(`❌ ${file}: 計劃有問題`)
        validation.issues.forEach(issue => {
          console.log(`   - ${issue}`)
        })
      }
    }

    // 生成可行性報告
    const reportPath = path.join(this.specsDir, `plan-feasibility-${this.formatDate()}.md`)
    const report = this.generateFeasibilityReport(validationResults)
    await this.writeFile(reportPath, report)

    const feasibleCount = validationResults.filter(r => r.feasible).length
    console.log(`\n📊 可行性驗證完成: ${feasibleCount}/${validationResults.length} 個計劃可行`)
    this.log(`詳細報告: ${path.relative(this.projectRoot, reportPath)}`)
  }

  /**
   * 檢查規格是否存在
   */
  private async checkSpecificationExists(fileName: string): Promise<boolean> {
    try {
      const specPath = path.join(this.specsDir, 'specifications', `${fileName}.md`)
      await this.readFile(specPath)
      return true
    } catch {
      return false
    }
  }

  /**
   * 收集依賴項目
   */
  private async gatherDependencies(): Promise<string[]> {
    const dependencies = []
    
    console.log('\n收集依賴項目:')
    while (true) {
      const dependency = await this.promptInput('輸入依賴項目 (空白結束)')
      if (!dependency.trim()) break
      dependencies.push(dependency.trim())
    }
    
    return dependencies
  }

  /**
   * 收集架構設計
   */
  private async gatherArchitectureDesign(): Promise<any> {
    const pattern = await this.promptSelect(
      '系統架構模式',
      ['三層架構 (展示層/業務層/資料層)', 'MVC 架構', 'MVVM 架構', '微服務架構', '自訂架構']
    )

    const frontend = await this.promptInput(
      '前端架構',
      'Next.js 14 + TypeScript + Tesla 設計系統'
    )

    const backend = await this.promptInput(
      '後端架構',
      'API 層 + Notion 資料庫整合'
    )

    const database = await this.promptInput(
      '資料層架構',
      'Notion 企業級資料庫 (5個核心資料庫)'
    )

    return { pattern, frontend, backend, database }
  }

  /**
   * 收集技術棧選擇
   */
  private async gatherTechStackSelection(): Promise<any> {
    const framework = await this.promptSelect(
      '前端框架',
      ['Next.js 14', 'React 18', 'Vue 3', 'Angular', '其他']
    )

    const language = await this.promptSelect(
      '程式語言',
      ['TypeScript', 'JavaScript', '其他']
    )

    const styling = await this.promptSelect(
      '樣式系統',
      ['Tailwind CSS + Tesla 設計系統', 'Styled Components', 'CSS Modules', 'Emotion', '其他']
    )

    const stateManagement = await this.promptSelect(
      '狀態管理',
      ['Zustand', 'Redux Toolkit', 'React Query', 'SWR', '其他']
    )

    const testing = await this.promptSelect(
      '測試框架',
      ['Jest + Testing Library + Playwright', 'Vitest + Cypress', '其他']
    )

    return { framework, language, styling, stateManagement, testing }
  }

  /**
   * 收集設計模式
   */
  private async gatherDesignPatterns(): Promise<any> {
    const architectural = await this.promptSelect(
      '架構模式',
      ['Atomic Design', 'Feature-based', 'Layer-based', '自訂模式']
    )

    const component = await this.promptSelect(
      '組件模式',
      ['Compound Components', 'Render Props', 'Custom Hooks', 'Higher-Order Components']
    )

    const dataFlow = await this.promptSelect(
      '資料流模式',
      ['Unidirectional Data Flow', 'Flux Pattern', 'Observer Pattern', '自訂模式']
    )

    return { architectural, component, dataFlow }
  }

  /**
   * 收集組件設計
   */
  private async gatherComponentDesign(): Promise<any> {
    const hierarchy = await this.promptInput(
      '組件層次架構',
      'Atoms → Molecules → Organisms → Templates → Pages'
    )

    const stateStrategy = await this.promptInput(
      '狀態管理策略',
      'Local State + Global State (Zustand) + Server State (React Query)'
    )

    const propsDesign = await this.promptInput(
      'Props 設計模式',
      'TypeScript 介面 + 預設值 + 驗證'
    )

    return { hierarchy, stateStrategy, propsDesign }
  }

  /**
   * 收集 Tesla 設計實作
   */
  private async gatherTeslaDesignImplementation(): Promise<any> {
    const colorSystem = await this.promptInput(
      'Tesla 色彩系統',
      'CSS 變數 + HSL 色彩空間 + 動態主題'
    )

    const animations = await this.promptInput(
      'Tesla 動畫系統',
      'Framer Motion + CSS Animations + GPU 加速'
    )

    const components = await this.promptInput(
      'Tesla 組件庫',
      'shadcn/ui + Tesla 自訂組件 + 設計 Tokens'
    )

    const responsive = await this.promptInput(
      '響應式設計',
      'Mobile First + Breakpoint 系統 + 容器查詢'
    )

    return { colorSystem, animations, components, responsive }
  }

  /**
   * 收集資料流設計
   */
  private async gatherDataFlowDesign(): Promise<any> {
    const fetchStrategy = await this.promptInput(
      '資料獲取策略',
      'React Query + SWR + 智能快取'
    )

    const cacheStrategy = await this.promptInput(
      '快取策略',
      '多層快取 (記憶體 + 瀏覽器 + CDN)'
    )

    const errorHandling = await this.promptInput(
      '錯誤處理機制',
      'Error Boundary + Toast 通知 + 自動重試'
    )

    return { fetchStrategy, cacheStrategy, errorHandling }
  }

  /**
   * 收集測試策略
   */
  private async gatherTestingStrategy(): Promise<any> {
    const unitTesting = await this.promptInput(
      '單元測試計劃',
      'Jest + Testing Library + 80% 覆蓋率'
    )

    const integrationTesting = await this.promptInput(
      '整合測試計劃',
      'API 整合測試 + 組件整合測試'
    )

    const e2eTesting = await this.promptInput(
      'E2E 測試計劃',
      'Playwright + 關鍵用戶流程測試'
    )

    const visualTesting = await this.promptInput(
      '視覺測試計劃',
      'Tesla UI 視覺回歸測試 + 跨瀏覽器測試'
    )

    return { unitTesting, integrationTesting, e2eTesting, visualTesting }
  }

  /**
   * 收集部署策略
   */
  private async gatherDeploymentStrategy(): Promise<any> {
    const platform = await this.promptSelect(
      '部署平台',
      ['Zeabur', 'Vercel', 'Netlify', 'AWS', 'GCP', '其他']
    )

    const cicd = await this.promptInput(
      'CI/CD 設計',
      'GitHub Actions + 自動測試 + 自動部署'
    )

    const monitoring = await this.promptInput(
      '監控設置',
      '效能監控 + 錯誤追蹤 + 業務指標監控'
    )

    const environment = await this.promptInput(
      '環境變數管理',
      'Zeabur 環境變數 + 開發/生產環境分離'
    )

    return { platform, cicd, monitoring, environment }
  }

  /**
   * 收集實施時程
   */
  private async gatherImplementationTimeline(): Promise<any> {
    const phase1 = await this.promptInput('第一階段：基礎架構 (天數)', '2-3')
    const phase2 = await this.promptInput('第二階段：核心功能 (天數)', '3-4')
    const phase3 = await this.promptInput('第三階段：測試和優化 (天數)', '2-3')
    const phase4 = await this.promptInput('第四階段：部署和監控 (天數)', '1-2')

    return { phase1, phase2, phase3, phase4 }
  }

  /**
   * 收集品質保證
   */
  private async gatherQualityAssurance(): Promise<any> {
    const codeReview = await this.promptInput(
      'Code Review 檢查清單',
      'Tesla 設計合規 + 效能標準 + 無障礙性 + 型別安全'
    )

    const performance = await this.promptInput(
      '效能基準',
      '首屏載入 < 2秒 + TTI < 3秒 + CLS < 0.1'
    )

    return { codeReview, performance }
  }

  /**
   * 收集風險管控
   */
  private async gatherRiskManagement(): Promise<any> {
    const technicalRisks = await this.gatherRisks('技術風險')
    const scheduleRisks = await this.gatherRisks('時程風險')
    const qualityRisks = await this.gatherRisks('品質風險')

    return { technicalRisks, scheduleRisks, qualityRisks }
  }

  /**
   * 收集風險項目
   */
  private async gatherRisks(category: string): Promise<any[]> {
    const risks = []
    
    console.log(`\n收集${category}:`)
    while (true) {
      const risk = await this.promptInput(`輸入${category} (空白結束)`)
      if (!risk.trim()) break
      
      const mitigation = await this.promptInput('對應緩解措施')
      risks.push({ risk: risk.trim(), mitigation })
    }
    
    return risks
  }

  /**
   * 生成計劃內容
   */
  private generatePlanContent(data: any): string {
    return `# ${data.featureName} - 技術實施計劃

## 📋 計劃概述
- **功能名稱**: ${data.featureName}
- **規格文檔**: [${data.specificationDoc}](${data.specificationDoc})
- **技術負責人**: ${data.technicalLead}
- **預計完成時間**: ${data.estimatedCompletion}
- **依賴項目**: ${data.dependencies.join(', ') || '無'}

## 🏗️ 技術架構

### 系統架構圖
\`\`\`
${data.architectureDesign.pattern}
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   ${data.architectureDesign.frontend.split(' ')[0]}   │ ←→ │   ${data.architectureDesign.backend.split(' ')[0]}   │ ←→ │   ${data.architectureDesign.database.split(' ')[0]}   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
\`\`\`

### 技術棧選擇
- **前端框架**: ${data.techStackSelection.framework} + ${data.techStackSelection.language}
- **UI 庫**: ${data.techStackSelection.styling}
- **狀態管理**: ${data.techStackSelection.stateManagement}
- **測試框架**: ${data.techStackSelection.testing}

### 設計模式
1. **架構模式**: ${data.designPatterns.architectural}
2. **設計模式**: ${data.designPatterns.component}
3. **組件模式**: ${data.designPatterns.dataFlow}

## 🧩 組件設計

### 組件層次架構
\`\`\`typescript
// ${data.componentDesign.hierarchy}
interface ComponentArchitecture {
  atoms: 'Button' | 'Input' | 'Icon';
  molecules: 'SearchBox' | 'KpiCard' | 'ChartHeader';
  organisms: 'Dashboard' | 'Sidebar' | 'ChartGrid';
  templates: 'DashboardLayout' | 'AuthLayout';
  pages: 'HomePage' | 'LoginPage';
}
\`\`\`

### 狀態管理設計
\`\`\`typescript
// ${data.componentDesign.stateStrategy}
interface FeatureStore {
  data: FeatureData[]
  loading: boolean
  error: string | null
  filters: FilterOptions
  
  fetchData: () => Promise<void>
  updateFilters: (filters: FilterOptions) => void
  clearError: () => void
  reset: () => void
}
\`\`\`

## 🎨 Tesla 設計實作

### 視覺組件設計
\`\`\`css
/* ${data.teslaDesignImplementation.colorSystem} */
:root {
  --tesla-electric-blue: 193 100% 55%;
  --tesla-neon-green: 145 85% 45%;
  --tesla-energy-orange: 35 95% 58%;
  --tesla-deep-space: 215 25% 4%;
}

.tesla-feature-card {
  background: linear-gradient(135deg, 
    hsl(var(--tesla-deep-space)) 0%, 
    hsl(var(--tesla-carbon-gray)) 100%);
  border: 1px solid hsl(var(--tesla-electric-blue) / 0.2);
  box-shadow: 0 0 20px hsl(var(--tesla-electric-blue) / 0.1);
}
\`\`\`

### 動畫實作策略
\`\`\`typescript
// ${data.teslaDesignImplementation.animations}
const teslaVariants = {
  initial: { opacity: 0, y: 20, scale: 0.95 },
  animate: { 
    opacity: 1, y: 0, scale: 1,
    transition: { duration: 0.3, ease: 'easeOut' }
  },
  exit: { 
    opacity: 0, y: -20, scale: 0.95,
    transition: { duration: 0.2, ease: 'easeIn' }
  }
}
\`\`\`

### 響應式設計實作
\`\`\`css
/* ${data.teslaDesignImplementation.responsive} */
.tesla-grid {
  display: grid;
  gap: 1.5rem;
  grid-template-columns: 1fr;
  
  @media (min-width: 768px) { grid-template-columns: repeat(2, 1fr); }
  @media (min-width: 1024px) { grid-template-columns: repeat(3, 1fr); }
  @media (min-width: 1440px) { grid-template-columns: repeat(4, 1fr); }
}
\`\`\`

## 📊 資料流設計

### 資料獲取策略
\`\`\`typescript
// ${data.dataFlowDesign.fetchStrategy}
const useFeatureData = (filters: FilterOptions) => {
  return useQuery({
    queryKey: ['feature-data', filters],
    queryFn: () => featureApiClient.fetchData(filters),
    staleTime: 5 * 60 * 1000, // 5 分鐘
    cacheTime: 10 * 60 * 1000, // 10 分鐘
    refetchOnWindowFocus: false,
    retry: 3
  })
}
\`\`\`

### 快取策略
${data.dataFlowDesign.cacheStrategy}
1. **瀏覽器快取**: 靜態資源 (24 小時)
2. **記憶體快取**: API 回應 (5 分鐘)
3. **持久化快取**: 用戶偏好設定 (localStorage)

### 錯誤處理機制
\`\`\`typescript
// ${data.dataFlowDesign.errorHandling}
class TeslaErrorBoundary extends React.Component<Props, ErrorBoundaryState> {
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error, errorInfo: null }
  }
  
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Tesla Error Boundary:', error, errorInfo)
  }
  
  render() {
    if (this.state.hasError) {
      return <TeslaErrorFallback error={this.state.error} />
    }
    return this.props.children
  }
}
\`\`\`

## 🧪 測試策略

### 單元測試計劃
${data.testingStrategy.unitTesting}
\`\`\`typescript
describe('TeslaFeatureCard', () => {
  it('should render with Tesla styling', () => {
    render(<TeslaFeatureCard title="Test" />)
    expect(screen.getByRole('article')).toHaveClass('tesla-card')
  })
})
\`\`\`

### 整合測試計劃
${data.testingStrategy.integrationTesting}

### E2E 測試計劃
${data.testingStrategy.e2eTesting}
\`\`\`typescript
test('Feature workflow', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('[data-testid="feature-card"]')).toBeVisible()
  await expect(page.locator('.tesla-glow')).toHaveScreenshot('tesla-glow.png')
})
\`\`\`

### Tesla UI 測試
${data.testingStrategy.visualTesting}

## 🚀 部署策略

### 建置配置
\`\`\`javascript
// next.config.js 優化
const nextConfig = {
  experimental: {
    optimizeCss: true,
    optimizePackageImports: ['recharts', 'framer-motion']
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production'
  }
}
\`\`\`

### 環境變數設定
\`\`\`bash
# ${data.deploymentStrategy.environment}
NOTION_TOKEN=xxx
NEXT_PUBLIC_API_BASE_URL=https://api.example.com
NEXT_PUBLIC_TESLA_ANIMATION_ENABLED=true
\`\`\`

### 監控設置
${data.deploymentStrategy.monitoring}

## 📋 實施時程

### 第一階段：基礎架構 (${data.implementationTimeline.phase1} 天)
- [ ] **Day 1**: 組件架構設計和基礎組件開發
- [ ] **Day 2**: API 客戶端和狀態管理實作
- [ ] **Day 3**: Tesla 設計系統整合

### 第二階段：核心功能 (${data.implementationTimeline.phase2} 天)
- [ ] **Day 4-5**: 主要功能組件開發
- [ ] **Day 6-7**: 業務邏輯和資料整合

### 第三階段：測試和優化 (${data.implementationTimeline.phase3} 天)
- [ ] **Day 8-9**: 單元測試和整合測試
- [ ] **Day 10**: E2E 測試和效能優化

### 第四階段：部署和監控 (${data.implementationTimeline.phase4} 天)
- [ ] **Day 11**: 生產環境部署
- [ ] **Day 12**: 監控設置和文檔更新

## 🔍 品質保證

### Code Review 檢查清單
${data.qualityAssurance.codeReview}
- [ ] **Tesla 設計合規**: 使用正確的色彩和組件
- [ ] **效能標準**: 載入時間和動畫流暢度
- [ ] **無障礙性**: ARIA 標籤和鍵盤導航
- [ ] **型別安全**: TypeScript 嚴格模式
- [ ] **測試覆蓋率**: > 80% 代碼覆蓋率

### 效能基準
${data.qualityAssurance.performance}
- **首屏載入**: < 2 秒
- **TTI (Time to Interactive)**: < 3 秒
- **CLS (Cumulative Layout Shift)**: < 0.1
- **FID (First Input Delay)**: < 100ms

## 🚨 風險管控

### 技術風險
${data.riskManagement.technicalRisks.map(r => `1. **${r.risk}**: ${r.mitigation}`).join('\n')}

### 時程風險
${data.riskManagement.scheduleRisks.map(r => `1. **${r.risk}**: ${r.mitigation}`).join('\n')}

### 品質風險
${data.riskManagement.qualityRisks.map(r => `1. **${r.risk}**: ${r.mitigation}`).join('\n')}

## 📝 相關文檔
- [功能規格書](${data.specificationDoc})
- [測試計劃](../tasks/${this.generateFileName(data.featureName)}-testing.md)
- [部署指南](../../DEPLOYMENT_GUIDE.md)
- [Tesla 設計系統](../../src/styles/)

---

**計劃資訊**:
- 建立者: ${data.createdBy}
- 建立日期: ${data.createdDate}
- Git Branch: ${this.getGitInfo().branch}
- Git Commit: ${this.getGitInfo().commit}

*此技術實施計劃確保功能開發的品質、效能和 Tesla 設計標準。*`
  }

  /**
   * 從規格中提取資訊
   */
  private extractInfoFromSpecification(specContent: string): any {
    // 簡化的資訊提取邏輯
    const lines = specContent.split('\n')
    const extractedInfo = {
      featureName: this.extractValue(lines, '功能名稱'),
      primaryRole: this.extractValue(lines, '負責角色'),
      priority: this.extractValue(lines, '優先級'),
      estimatedHours: this.extractValue(lines, '估計工作量')
    }
    
    return extractedInfo
  }

  /**
   * 提取值的輔助函數
   */
  private extractValue(lines: string[], key: string): string {
    const line = lines.find(l => l.includes(`**${key}**:`))
    return line ? line.split(':')[1]?.trim() || '' : ''
  }

  /**
   * 基於提取資訊生成計劃
   */
  private generatePlanFromExtractedInfo(info: any, fileName: string): string {
    // 簡化的自動生成邏輯
    return `# ${info.featureName || fileName} - 技術實施計劃

## 📋 計劃概述
- **功能名稱**: ${info.featureName || fileName}
- **規格文檔**: [../specifications/${fileName}.md](../specifications/${fileName}.md)
- **技術負責人**: ${this.getGitInfo().author}
- **預計完成時間**: ${this.formatDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000))}
- **依賴項目**: 待分析

## 🏗️ 技術架構

*此計劃從功能規格自動生成，請根據具體需求進行詳細補充。*

### 技術棧選擇
- **前端框架**: Next.js 14 + TypeScript
- **UI 庫**: Tailwind CSS + Tesla 設計系統
- **狀態管理**: Zustand + React Query
- **測試框架**: Jest + Testing Library + Playwright

## 🎨 Tesla 設計實作

### 設計標準
- 遵循 Tesla 設計語言
- 使用 Tesla 色彩系統
- 實作 Tesla 動畫效果

## 📋 實施時程

### 預估時程
基於規格中的工作量估計：${info.estimatedHours || '待評估'}

### 建議階段
1. **設計階段** (1-2 天)
2. **開發階段** (3-5 天) 
3. **測試階段** (1-2 天)
4. **部署階段** (1 天)

---

*此計劃為自動生成版本，請參考規格文檔進行詳細規劃。*

建立時間: ${this.formatDate()}
建立者: Tesla Spec Kit Plan 自動生成`
  }

  /**
   * 驗證計劃內容
   */
  private async validatePlanContent(content: string, fileName: string): Promise<any> {
    const issues = []
    
    // 檢查必要章節
    const requiredSections = [
      '## 📋 計劃概述',
      '## 🏗️ 技術架構',
      '## 🧩 組件設計',
      '## 📋 實施時程',
      '## 🔍 品質保證'
    ]
    
    for (const section of requiredSections) {
      if (!content.includes(section)) {
        issues.push(`缺少必要章節: ${section}`)
      }
    }
    
    // 檢查技術負責人
    if (!content.includes('技術負責人') || content.includes('技術負責人**: 待定')) {
      issues.push('技術負責人未指定')
    }
    
    // 檢查預計完成時間
    if (!content.includes('預計完成時間') || content.includes('預計完成時間**: 待定')) {
      issues.push('預計完成時間未設定')
    }
    
    // 檢查實施階段
    if (!content.includes('第一階段') || !content.includes('第二階段')) {
      issues.push('實施階段規劃不完整')
    }
    
    // 檢查 Tesla 設計
    if (!content.includes('Tesla') || !content.includes('tesla-')) {
      issues.push('缺少 Tesla 設計相關內容')
    }
    
    return {
      fileName,
      feasible: issues.length === 0,
      issues
    }
  }

  /**
   * 生成可行性報告
   */
  private generateFeasibilityReport(results: any[]): string {
    const feasibleCount = results.filter(r => r.feasible).length
    const totalCount = results.length
    
    return `# 實施計劃可行性報告

## 📊 總體評估: ${feasibleCount}/${totalCount} 個計劃可行

## 📋 可行性分析

${results.map(result => `
### ${result.feasible ? '✅' : '❌'} ${result.fileName}
${result.feasible ? '計劃結構完整，技術方案可行' : ''}
${result.issues.length > 0 ? '**問題清單:**\n' + result.issues.map(issue => `- ${issue}`).join('\n') : ''}
`).join('')}

## 📈 改善建議

${results.filter(r => !r.feasible).map(result => `
### ${result.fileName}
${result.issues.map(issue => `- 改善: ${issue}`).join('\n')}
`).join('')}

---
報告生成時間: ${new Date().toISOString()}
報告生成者: Tesla Spec Kit Plan 可行性分析模組`
  }

  /**
   * 更新時程安排 (簡化實作)
   */
  private async updateTimeline(content: string): Promise<string> {
    const newPhase1 = await this.promptInput('第一階段新時程 (天數)', '2-3')
    return content.replace(/第一階段.*\(.*天\)/, `第一階段：基礎架構 (${newPhase1} 天)`)
  }

  /**
   * 更新技術架構 (簡化實作)
   */
  private async updateArchitecture(content: string): Promise<string> {
    this.log('技術架構更新功能開發中...')
    return content
  }

  /**
   * 更新依賴項目 (簡化實作)
   */
  private async updateDependencies(content: string): Promise<string> {
    const newDependency = await this.promptInput('新的依賴項目')
    return content.replace(
      /- \*\*依賴項目\*\*:.*/,
      `- **依賴項目**: ${newDependency}`
    )
  }

  /**
   * 更新風險評估 (簡化實作)
   */
  private async updateRiskAssessment(content: string): Promise<string> {
    this.log('風險評估更新功能開發中...')
    return content
  }

  /**
   * 更新測試策略 (簡化實作)
   */
  private async updateTestingStrategy(content: string): Promise<string> {
    this.log('測試策略更新功能開發中...')
    return content
  }

  /**
   * 添加進度記錄
   */
  private async addProgressRecord(content: string): Promise<string> {
    const progressUpdate = await this.promptInput('進度更新內容')
    const progressRecord = `\n## 📝 進度記錄\n\n### ${this.formatDate()} - 進度更新\n- ${progressUpdate}\n- 更新者: ${this.getGitInfo().author}\n- Git Commit: ${this.getGitInfo().commit}\n`
    
    return content + progressRecord
  }
}

// 如果直接執行此檔案
if (require.main === module) {
  executeSpecCommand(PlanCommand, process.argv.slice(2))
}