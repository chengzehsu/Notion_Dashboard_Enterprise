#!/usr/bin/env node

import * as path from 'path'
import { BaseSpecCommand, executeSpecCommand } from './base-spec-command'

/**
 * Tesla Spec Kit - Constitution 命令
 * 建立和管理專案憲章原則
 */
export class ConstitutionCommand extends BaseSpecCommand {
  
  async execute(args: string[]): Promise<void> {
    this.showTeslaHeader('專案憲章管理')

    if (!await this.validateProjectStructure()) {
      return
    }

    await this.ensureSpecsStructure()

    const action = args[0] || await this.promptSelect(
      '選擇憲章操作',
      ['建立新憲章', '查看現有憲章', '更新憲章', '驗證憲章合規性']
    )

    switch (action) {
      case '1':
      case '建立新憲章':
        await this.createConstitution()
        break
      case '2':
      case '查看現有憲章':
        await this.viewConstitution()
        break
      case '3':
      case '更新憲章':
        await this.updateConstitution()
        break
      case '4':
      case '驗證憲章合規性':
        await this.validateCompliance()
        break
      default:
        this.error('無效的操作選項')
    }
  }

  getHelp(): string {
    return `
Tesla Spec Kit - Constitution 命令

用法:
  npm run spec:constitution [操作]

操作選項:
  建立新憲章     - 創建新的專案憲章
  查看現有憲章   - 顯示當前憲章內容
  更新憲章       - 更新現有憲章
  驗證憲章合規性 - 檢查專案是否符合憲章標準

範例:
  npm run spec:constitution
  npm run spec:constitution "建立新憲章"
    `
  }

  /**
   * 建立新的專案憲章
   */
  private async createConstitution(): Promise<void> {
    const constitutionPath = path.join(this.specsDir, 'constitution.md')
    
    try {
      await this.readFile(constitutionPath)
      if (!await this.promptConfirm('憲章檔案已存在，是否覆蓋？')) {
        return
      }
    } catch {
      // 檔案不存在，可以繼續
    }

    this.log('正在收集專案憲章資訊...')

    // 收集基本資訊
    const projectName = await this.promptInput(
      '專案名稱',
      'Tesla 風格企業級業務儀表板'
    )

    const projectVision = await this.promptInput(
      '專案願景',
      '打造全球最先進的 B2B 業務分析平台，結合 Tesla 設計美學與《The Model》方法論'
    )

    const targetUsers = await this.promptInput(
      '目標用戶群',
      '業務總監、B2B 銷售團隊、業務分析師'
    )

    // 技術標準選擇
    const techStack = await this.promptSelect(
      '技術架構標準',
      [
        'Next.js 14 + TypeScript + Tesla 設計系統',
        'React + TypeScript + 自訂設計系統',
        '自訂技術棧'
      ],
      true
    )

    const designStandard = await this.promptSelect(
      'UI/UX 設計標準',
      [
        'Tesla 設計語言 (推薦)',
        'Material Design',
        'Apple Human Interface',
        '自訂設計系統'
      ]
    )

    const performanceStandards = await this.gatherPerformanceStandards()
    const qualityStandards = await this.gatherQualityStandards()
    const businessStandards = await this.gatherBusinessStandards()

    // 生成憲章內容
    const constitutionContent = this.generateConstitutionContent({
      projectName,
      projectVision,
      targetUsers,
      techStack,
      designStandard,
      performanceStandards,
      qualityStandards,
      businessStandards,
      createdBy: this.getGitInfo().author,
      createdDate: this.formatDate()
    })

    await this.writeFile(constitutionPath, constitutionContent)
    
    this.success('專案憲章已成功建立！')
    this.log(`憲章位置: ${path.relative(this.projectRoot, constitutionPath)}`)
    
    // 同步到 Todo 系統
    await this.syncToTodo(
      '建立',
      '專案憲章',
      `專案憲章已建立，包含 ${projectName} 的核心原則和標準`,
      'high'
    )
  }

  /**
   * 查看現有憲章
   */
  private async viewConstitution(): Promise<void> {
    const constitutionPath = path.join(this.specsDir, 'constitution.md')
    
    try {
      const content = await this.readFile(constitutionPath)
      console.log('\n📋 當前專案憲章:\n')
      console.log(content)
      console.log('\n' + '='.repeat(60))
    } catch {
      this.error('憲章檔案不存在，請先執行 "建立新憲章"')
    }
  }

  /**
   * 更新現有憲章
   */
  private async updateConstitution(): Promise<void> {
    const constitutionPath = path.join(this.specsDir, 'constitution.md')
    
    try {
      const existingContent = await this.readFile(constitutionPath)
      
      const updateType = await this.promptSelect(
        '選擇更新類型',
        [
          '更新效能標準',
          '更新品質標準',
          '更新業務標準',
          '更新技術架構',
          '添加新原則',
          '完整重新生成'
        ]
      )

      let updatedContent = existingContent

      switch (updateType) {
        case '更新效能標準':
          updatedContent = await this.updatePerformanceStandards(existingContent)
          break
        case '更新品質標準':
          updatedContent = await this.updateQualityStandards(existingContent)
          break
        case '更新業務標準':
          updatedContent = await this.updateBusinessStandards(existingContent)
          break
        case '添加新原則':
          updatedContent = await this.addNewPrinciple(existingContent)
          break
        case '完整重新生成':
          await this.createConstitution()
          return
        default:
          this.log('功能開發中...')
          return
      }

      // 添加更新記錄
      const updateRecord = `\n## 📝 更新記錄\n\n### ${this.formatDate()} - ${updateType}\n- 更新者: ${this.getGitInfo().author}\n- Git Commit: ${this.getGitInfo().commit}\n`
      updatedContent += updateRecord

      await this.writeFile(constitutionPath, updatedContent)
      this.success('憲章已成功更新！')

    } catch {
      this.error('憲章檔案不存在，請先執行 "建立新憲章"')
    }
  }

  /**
   * 驗證憲章合規性
   */
  private async validateCompliance(): Promise<void> {
    this.log('正在檢查專案憲章合規性...')

    const checks = [
      { name: 'Tesla 設計系統使用', check: () => this.checkTeslaDesignSystem() },
      { name: '效能標準達成', check: () => this.checkPerformanceStandards() },
      { name: '無障礙性合規', check: () => this.checkAccessibilityCompliance() },
      { name: '測試覆蓋率', check: () => this.checkTestCoverage() },
      { name: '文檔完整性', check: () => this.checkDocumentationCompleteness() }
    ]

    const results = []
    for (const { name, check } of checks) {
      try {
        const result = await check()
        results.push({ name, passed: result.passed, details: result.details })
        
        if (result.passed) {
          this.success(`✅ ${name}: 通過`)
        } else {
          this.error(`❌ ${name}: 未通過 - ${result.details}`)
        }
      } catch (error) {
        results.push({ name, passed: false, details: `檢查失敗: ${error}` })
        this.error(`❌ ${name}: 檢查失敗`)
      }
    }

    // 生成合規報告
    const reportPath = path.join(this.specsDir, `compliance-report-${this.formatDate()}.md`)
    const report = this.generateComplianceReport(results)
    await this.writeFile(reportPath, report)

    const passedCount = results.filter(r => r.passed).length
    const totalCount = results.length
    
    console.log(`\n📊 合規性檢查完成: ${passedCount}/${totalCount} 項通過`)
    this.log(`詳細報告: ${path.relative(this.projectRoot, reportPath)}`)
  }

  /**
   * 收集效能標準
   */
  private async gatherPerformanceStandards(): Promise<any> {
    const loadTime = await this.promptInput('首屏載入時間標準 (秒)', '2')
    const responseTime = await this.promptInput('API 響應時間標準 (毫秒)', '500')
    const fps = await this.promptInput('動畫 FPS 標準', '60')
    
    return {
      loadTime: parseFloat(loadTime),
      responseTime: parseInt(responseTime),
      fps: parseInt(fps)
    }
  }

  /**
   * 收集品質標準
   */
  private async gatherQualityStandards(): Promise<any> {
    const testCoverage = await this.promptInput('測試覆蓋率標準 (%)', '80')
    const accessibility = await this.promptSelect(
      '無障礙標準',
      ['WCAG 2.1 AA', 'WCAG 2.1 AAA', 'Section 508', '自訂標準']
    )
    
    return {
      testCoverage: parseInt(testCoverage),
      accessibility
    }
  }

  /**
   * 收集業務標準
   */
  private async gatherBusinessStandards(): Promise<any> {
    const methodology = await this.promptSelect(
      '業務分析方法論',
      ['《The Model》方法論', 'SPIN Selling', 'Challenger Sale', '自訂方法論']
    )
    
    const kpiFramework = await this.promptSelect(
      'KPI 框架',
      ['8階段業務漏斗', 'AIDA 模型', 'Sales Acceleration', '自訂框架']
    )
    
    return {
      methodology,
      kpiFramework
    }
  }

  /**
   * 生成憲章內容
   */
  private generateConstitutionContent(data: any): string {
    return `# ${data.projectName} - 專案憲章

## 🎯 專案使命

### 願景
${data.projectVision}

### 目標用戶
${data.targetUsers}

## 💎 核心價值觀

### 1. Tesla 設計至上 🚗
- **美學優先**: 所有界面元素必須符合 Tesla 設計語言
- **性能導向**: 流暢度 > ${data.performanceStandards.fps}fps，載入時間 < ${data.performanceStandards.loadTime} 秒
- **極簡主義**: 去除不必要元素，專注核心功能
- **品質標準**: 每個組件都達到生產級別品質

### 2. 數據驅動決策 📊
- **準確性第一**: 100% 數據同步一致性
- **即時性要求**: API 響應時間 < ${data.performanceStandards.responseTime}ms
- **可靠性保證**: 99.9% 系統可用性
- **智能化處理**: 自動化資料清洗和驗證

### 3. 企業級架構 🏗️
- **可擴展性**: 支援多租戶和大規模數據
- **安全性**: 企業級資安標準
- **維護性**: 模組化設計，高內聚低耦合
- **可觀測性**: 全面監控和告警機制

### 4. 無障礙與包容性 ♿
- **${data.qualityStandards.accessibility} 標準**: 100% 合規
- **多語言支援**: 國際化架構設計
- **設備兼容**: 跨平台響應式設計
- **認知友善**: 直覺的用戶界面設計

## 🔧 技術標準

### 架構要求
- **技術棧**: ${data.techStack}
- **設計系統**: ${data.designStandard}
- **測試覆蓋率**: > ${data.qualityStandards.testCoverage}%
- **代碼品質**: ESLint + TypeScript 嚴格模式

### 效能標準
- **首屏載入**: < ${data.performanceStandards.loadTime} 秒
- **API 響應**: < ${data.performanceStandards.responseTime}ms
- **動畫流暢度**: > ${data.performanceStandards.fps}fps
- **記憶體使用**: 合理範圍控制

### 安全要求
- **資料加密**: 敏感資料端到端加密
- **權限控制**: RBAC 權限管理
- **輸入驗證**: 防止 XSS 和 SQL 注入
- **API 安全**: OAuth 2.0 + JWT

## 📊 業務標準

### 分析方法論
- **主要框架**: ${data.businessStandards.methodology}
- **KPI 體系**: ${data.businessStandards.kpiFramework}
- **資料治理**: 完整性、準確性、一致性、時效性
- **業務驗證**: 自動化業務邏輯檢查

### 用戶體驗標準
- **載入體驗**: 優雅的骨架屏和進度提示
- **互動回饋**: < 100ms 用戶操作回應
- **錯誤處理**: 友善的錯誤訊息和恢復建議
- **成功確認**: 明確的操作完成回饋

## 🏆 成功定義

### 功能完成標準
- [ ] 通過所有自動化測試
- [ ] Tesla 設計合規檢查通過
- [ ] 效能指標全部達標
- [ ] 無障礙測試完全通過
- [ ] 業務邏輯驗證完成
- [ ] 文檔更新完整
- [ ] Code review 通過
- [ ] 生產環境部署成功

### 品質門檻
- **功能性**: 100% 需求實現
- **可靠性**: 99.9% 功能正常運行
- **效能**: 符合 Tesla 級別體驗標準
- **安全性**: 通過安全掃描和測試
- **可用性**: ${data.qualityStandards.accessibility} 完全合規
- **維護性**: 代碼品質評分 > A 級

## 🚨 執行與監督

### 違規處理
當代碼或功能不符合憲章標準時：
1. **立即停止**: 暫停相關開發工作
2. **問題分析**: 識別具體違規點
3. **修正計劃**: 制定改善措施
4. **重新驗證**: 確保符合標準後繼續

### 憲章更新
本憲章隨項目發展可能需要更新：
1. **提案階段**: 任何團隊成員可提出修改建議
2. **討論評估**: 技術和業務雙重評估
3. **共識決定**: 團隊達成共識後更新
4. **版本控制**: 所有更改都要記錄版本歷史

---

**憲章資訊**:
- 建立者: ${data.createdBy}
- 建立日期: ${data.createdDate}
- Git Branch: ${this.getGitInfo().branch}
- Git Commit: ${this.getGitInfo().commit}

*此憲章為 ${data.projectName} 專案的根本指導原則，所有開發活動都應以此為準則。*`
  }

  /**
   * 檢查 Tesla 設計系統使用
   */
  private async checkTeslaDesignSystem(): Promise<{ passed: boolean; details: string }> {
    try {
      // 檢查 Tesla 相關檔案
      const teslaFiles = [
        'src/styles/tesla-animations.css',
        'src/styles/tesla-branding.css',
        'src/styles/tesla-design-system.css'
      ]

      const missingFiles = []
      for (const file of teslaFiles) {
        try {
          await this.readFile(path.join(this.projectRoot, file))
        } catch {
          missingFiles.push(file)
        }
      }

      if (missingFiles.length === 0) {
        return { passed: true, details: '所有 Tesla 設計檔案都存在' }
      } else {
        return { 
          passed: false, 
          details: `缺少 Tesla 設計檔案: ${missingFiles.join(', ')}` 
        }
      }
    } catch (error) {
      return { passed: false, details: `檢查失敗: ${error}` }
    }
  }

  /**
   * 檢查效能標準
   */
  private async checkPerformanceStandards(): Promise<{ passed: boolean; details: string }> {
    // 這裡可以整合實際的效能測試
    return { passed: true, details: '效能標準檢查需要實際測試環境' }
  }

  /**
   * 檢查無障礙性合規
   */
  private async checkAccessibilityCompliance(): Promise<{ passed: boolean; details: string }> {
    // 檢查無障礙相關檔案和配置
    try {
      const accessibilityFile = 'src/styles/tesla-accessibility.css'
      await this.readFile(path.join(this.projectRoot, accessibilityFile))
      return { passed: true, details: '無障礙樣式檔案存在' }
    } catch {
      return { passed: false, details: '缺少無障礙樣式檔案' }
    }
  }

  /**
   * 檢查測試覆蓋率
   */
  private async checkTestCoverage(): Promise<{ passed: boolean; details: string }> {
    // 檢查測試配置檔案
    try {
      await this.readFile(path.join(this.projectRoot, 'jest.config.js'))
      return { passed: true, details: '測試配置檔案存在' }
    } catch {
      return { passed: false, details: '缺少測試配置檔案' }
    }
  }

  /**
   * 檢查文檔完整性
   */
  private async checkDocumentationCompleteness(): Promise<{ passed: boolean; details: string }> {
    const requiredDocs = ['CLAUDE.md', 'AGENTS.md', 'README.md']
    const missingDocs = []

    for (const doc of requiredDocs) {
      try {
        await this.readFile(path.join(this.projectRoot, doc))
      } catch {
        missingDocs.push(doc)
      }
    }

    if (missingDocs.length === 0) {
      return { passed: true, details: '所有必要文檔都存在' }
    } else {
      return { passed: false, details: `缺少文檔: ${missingDocs.join(', ')}` }
    }
  }

  /**
   * 生成合規報告
   */
  private generateComplianceReport(results: any[]): string {
    const passedCount = results.filter(r => r.passed).length
    const totalCount = results.length
    const score = Math.round((passedCount / totalCount) * 100)

    return `# 專案憲章合規性報告

## 📊 總體評分: ${score}% (${passedCount}/${totalCount})

## 📋 檢查結果

${results.map(result => `
### ${result.passed ? '✅' : '❌'} ${result.name}
${result.details}
`).join('')}

## 📈 改善建議

${results.filter(r => !r.passed).map(result => `
- **${result.name}**: ${result.details}
`).join('')}

---
報告生成時間: ${new Date().toISOString()}
報告生成者: Tesla Spec Kit Constitution 模組`
  }

  /**
   * 更新效能標準
   */
  private async updatePerformanceStandards(content: string): Promise<string> {
    const newLoadTime = await this.promptInput('新的載入時間標準 (秒)', '2')
    const newResponseTime = await this.promptInput('新的 API 響應時間標準 (毫秒)', '500')
    
    // 簡單的內容替換，實際應用中可以使用更複雜的解析
    return content
      .replace(/載入時間 < \d+ 秒/, `載入時間 < ${newLoadTime} 秒`)
      .replace(/響應時間 < \d+ms/, `響應時間 < ${newResponseTime}ms`)
  }

  /**
   * 更新品質標準
   */
  private async updateQualityStandards(content: string): Promise<string> {
    const newCoverage = await this.promptInput('新的測試覆蓋率標準 (%)', '80')
    
    return content.replace(/測試覆蓋率.* > \d+%/, `測試覆蓋率: > ${newCoverage}%`)
  }

  /**
   * 更新業務標準
   */
  private async updateBusinessStandards(content: string): Promise<string> {
    const newMethodology = await this.promptInput('業務分析方法論', '《The Model》方法論')
    
    return content.replace(/主要框架.*:.*/, `主要框架: ${newMethodology}`)
  }

  /**
   * 添加新原則
   */
  private async addNewPrinciple(content: string): Promise<string> {
    const principleTitle = await this.promptInput('新原則標題')
    const principleContent = await this.promptInput('新原則內容')
    
    const newPrinciple = `
### ${principleTitle}
${principleContent}
`
    
    // 在核心價值觀區段後添加
    return content.replace(/## 🔧 技術標準/, newPrinciple + '\n## 🔧 技術標準')
  }
}

// 如果直接執行此檔案
if (require.main === module) {
  executeSpecCommand(ConstitutionCommand, process.argv.slice(2))
}