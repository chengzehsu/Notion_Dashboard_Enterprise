#!/usr/bin/env node

/**
 * Tesla Spec Kit - 主要 CLI 入口點
 * 適配 GitHub Spec Kit 方法論到 Tesla 企業級業務儀表板專案
 */

import { ConstitutionCommand } from './constitution'
import { SpecifyCommand } from './specify'
import { PlanCommand } from './plan'
import { TasksCommand } from './tasks'
import { ImplementCommand } from './implement'
import { SpecKitTodoSync } from './todo-sync'
import { executeSpecCommand } from './base-spec-command'

/**
 * 顯示 Tesla Spec Kit 主選單
 */
function showMainMenu(): void {
  console.log('\n' + '='.repeat(70))
  console.log('🚗 Tesla Spec Kit - 規格驅動開發工具套件')
  console.log('   為 Tesla 風格企業級業務儀表板提供結構化開發流程')
  console.log('='.repeat(70))
  console.log('')
  console.log('📋 可用命令:')
  console.log('')
  console.log('  🏛️  constitution  - 建立和管理專案憲章原則')
  console.log('  📝  specify       - 定義和管理功能需求規格')
  console.log('  🗺️  plan          - 創建和管理技術實施計劃')
  console.log('  ✅  tasks         - 生成和管理可執行任務清單')
  console.log('  🚀  implement     - 結構化實施流程和記錄管理')
  console.log('  🔄  sync          - Spec Kit 與 TodoWrite 同步管理')
  console.log('')
  console.log('📖 使用方式:')
  console.log('  npm run spec:constitution  - 專案憲章管理')
  console.log('  npm run spec:specify       - 功能規格定義')
  console.log('  npm run spec:plan          - 技術實施計劃')
  console.log('  npm run spec:tasks         - 任務分解管理')
  console.log('  npm run spec:implement     - 實施流程管理')
  console.log('  npm run spec:sync          - TodoWrite 同步管理')
  console.log('')
  console.log('💡 工作流程:')
  console.log('  1️⃣  constitution → 2️⃣  specify → 3️⃣  plan → 4️⃣  tasks → 5️⃣  implement')
  console.log('')
  console.log('🔗 更多資訊:')
  console.log('  - 專案文檔: CLAUDE.md')
  console.log('  - 角色指南: AGENTS.md')
  console.log('  - 專案憲章: specs/constitution.md')
  console.log('')
  console.log('❓ 取得特定命令幫助: npm run spec:<command> --help')
  console.log('='.repeat(70) + '\n')
}

/**
 * 顯示命令幫助資訊
 */
function showCommandHelp(command: string): void {
  const helpTexts: { [key: string]: string } = {
    constitution: `
🏛️ Tesla Spec Kit - Constitution 命令

用途: 建立和管理專案憲章原則

主要功能:
  • 建立專案核心價值觀和技術標準
  • 定義 Tesla 設計和品質要求
  • 設定效能和無障礙標準
  • 驗證專案憲章合規性

使用範例:
  npm run spec:constitution
  npm run spec:constitution "建立新憲章"
  npm run spec:constitution "驗證憲章合規性"
`,
    specify: `
📝 Tesla Spec Kit - Specify 命令

用途: 定義和管理功能需求規格

主要功能:
  • 建立詳細的功能規格書
  • 定義用戶故事和驗收標準
  • 設計 Tesla 風格 UI/UX 規格
  • 驗證規格文檔完整性

使用範例:
  npm run spec:specify
  npm run spec:specify "建立新功能規格"
  npm run spec:specify "驗證規格完整性"
`,
    plan: `
🗺️ Tesla Spec Kit - Plan 命令

用途: 創建和管理技術實施計劃

主要功能:
  • 基於功能規格生成技術實施計劃
  • 設計系統架構和技術棧
  • 規劃 Tesla 設計系統實作
  • 驗證計劃技術可行性

使用範例:
  npm run spec:plan
  npm run spec:plan "從規格生成計劃"
  npm run spec:plan "驗證計劃可行性"
`,
    tasks: `
✅ Tesla Spec Kit - Tasks 命令

用途: 生成和管理可執行任務清單

主要功能:
  • 從技術計劃自動生成任務分解
  • 管理任務優先級和依賴關係
  • 追蹤任務進度和狀態
  • 同步到 Claude Code TodoWrite 系統

使用範例:
  npm run spec:tasks
  npm run spec:tasks "從計劃生成任務"
  npm run spec:tasks "同步到 TodoWrite"
`,
    implement: `
🚀 Tesla Spec Kit - Implement 命令

用途: 結構化實施流程和記錄管理

主要功能:
  • 開始結構化實施流程
  • 記錄實施進度和技術決策
  • 生成完整的實施記錄
  • 驗證實施結果和生成交付報告

使用範例:
  npm run spec:implement
  npm run spec:implement "開始新實施"
  npm run spec:implement "生成交付報告"
`,
    sync: `
🔄 Tesla Spec Kit - Sync 命令

用途: Spec Kit 與 Claude Code TodoWrite 系統同步

主要功能:
  • 同步所有 Spec Kit 任務到 TodoWrite
  • 從 TodoWrite 回同步狀態到 Spec Kit
  • 顯示同步狀態和差異報告
  • 管理 Spec Kit 與 TodoWrite 的雙向同步

使用範例:
  npm run spec:sync sync        # 同步到 TodoWrite
  npm run spec:sync sync-back   # 從 TodoWrite 回同步
  npm run spec:sync status      # 檢查同步狀態
`
  }

  if (helpTexts[command]) {
    console.log(helpTexts[command])
  } else {
    console.log(`❌ 未知命令: ${command}`)
    showMainMenu()
  }
}

/**
 * 執行指定的 Spec Kit 命令
 */
async function executeCommand(command: string, args: string[]): Promise<void> {
  const commands: { [key: string]: any } = {
    constitution: ConstitutionCommand,
    specify: SpecifyCommand,
    plan: PlanCommand,
    tasks: TasksCommand,
    implement: ImplementCommand,
    sync: SpecKitTodoSync
  }

  if (commands[command]) {
    await executeSpecCommand(commands[command], args)
  } else {
    console.error(`❌ 未知命令: ${command}`)
    showMainMenu()
    process.exit(1)
  }
}

/**
 * 主函數
 */
async function main(): Promise<void> {
  const args = process.argv.slice(2)
  
  // 如果沒有參數，顯示主選單
  if (args.length === 0) {
    showMainMenu()
    return
  }

  const command = args[0]
  const commandArgs = args.slice(1)

  // 處理 help 請求
  if (command === '--help' || command === '-h') {
    showMainMenu()
    return
  }

  if (commandArgs.includes('--help') || commandArgs.includes('-h')) {
    showCommandHelp(command)
    return
  }

  // 處理版本請求
  if (command === '--version' || command === '-v') {
    console.log('Tesla Spec Kit v1.0.0')
    console.log('基於 GitHub Spec Kit 方法論，適配 Tesla 企業級業務儀表板')
    return
  }

  // 執行指定命令
  try {
    await executeCommand(command, commandArgs)
  } catch (error) {
    console.error(`❌ 命令執行失敗: ${error instanceof Error ? error.message : error}`)
    process.exit(1)
  }
}

// 執行主函數
if (require.main === module) {
  main().catch(error => {
    console.error('Tesla Spec Kit 執行錯誤:', error)
    process.exit(1)
  })
}

export {
  ConstitutionCommand,
  SpecifyCommand,
  PlanCommand,
  TasksCommand,
  ImplementCommand,
  SpecKitTodoSync,
  executeCommand,
  showMainMenu,
  showCommandHelp
}