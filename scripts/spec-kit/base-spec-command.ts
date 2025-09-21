#!/usr/bin/env node

import * as fs from 'fs/promises'
import * as path from 'path'
import { execSync } from 'child_process'

/**
 * Tesla Spec Kit - 基礎命令類別
 * 適配 GitHub Spec Kit 方法論到 Tesla 企業級業務儀表板專案
 */
export abstract class BaseSpecCommand {
  protected readonly projectRoot: string
  protected readonly specsDir: string
  
  constructor() {
    this.projectRoot = process.cwd()
    this.specsDir = path.join(this.projectRoot, 'specs')
  }

  /**
   * 執行命令的主要方法
   */
  abstract execute(args: string[]): Promise<void>

  /**
   * 取得命令的幫助訊息
   */
  abstract getHelp(): string

  /**
   * 確保 specs 目錄結構存在
   */
  protected async ensureSpecsStructure(): Promise<void> {
    const directories = [
      this.specsDir,
      path.join(this.specsDir, 'specifications'),
      path.join(this.specsDir, 'plans'),
      path.join(this.specsDir, 'tasks'),
      path.join(this.specsDir, 'implementations')
    ]

    for (const dir of directories) {
      try {
        await fs.access(dir)
      } catch {
        await fs.mkdir(dir, { recursive: true })
        this.log(`📁 創建目錄: ${path.relative(this.projectRoot, dir)}`)
      }
    }
  }

  /**
   * 讀取檔案內容
   */
  protected async readFile(filePath: string): Promise<string> {
    try {
      return await fs.readFile(filePath, 'utf-8')
    } catch (error) {
      throw new Error(`無法讀取檔案 ${filePath}: ${error}`)
    }
  }

  /**
   * 寫入檔案內容
   */
  protected async writeFile(filePath: string, content: string): Promise<void> {
    try {
      await fs.writeFile(filePath, content, 'utf-8')
      this.log(`💾 已儲存: ${path.relative(this.projectRoot, filePath)}`)
    } catch (error) {
      throw new Error(`無法寫入檔案 ${filePath}: ${error}`)
    }
  }

  /**
   * 複製模板檔案並替換變數
   */
  protected async copyTemplate(
    templatePath: string, 
    targetPath: string, 
    variables: Record<string, string> = {}
  ): Promise<void> {
    let content = await this.readFile(templatePath)
    
    // 替換模板變數
    for (const [key, value] of Object.entries(variables)) {
      content = content.replace(new RegExp(`\\[${key}\\]`, 'g'), value)
    }
    
    await this.writeFile(targetPath, content)
  }

  /**
   * 取得現有規格檔案列表
   */
  protected async getSpecFiles(directory: string): Promise<string[]> {
    try {
      const fullPath = path.join(this.specsDir, directory)
      const files = await fs.readdir(fullPath)
      return files.filter(file => file.endsWith('.md') && file !== 'template.md')
    } catch {
      return []
    }
  }

  /**
   * 生成檔案名稱 (kebab-case)
   */
  protected generateFileName(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\u4e00-\u9fff\s-]/g, '') // 保留中文、英文、數字、空格、連字符
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()
  }

  /**
   * 互動式選擇
   */
  protected async promptSelect(
    question: string, 
    options: string[],
    allowCustom: boolean = false
  ): Promise<string> {
    console.log(`\n❓ ${question}`)
    options.forEach((option, index) => {
      console.log(`  ${index + 1}. ${option}`)
    })
    
    if (allowCustom) {
      console.log(`  ${options.length + 1}. 自訂輸入...`)
    }

    const readline = require('readline').createInterface({
      input: process.stdin,
      output: process.stdout
    })

    return new Promise((resolve) => {
      readline.question('\n請選擇 (輸入數字): ', (answer: string) => {
        readline.close()
        
        const selection = parseInt(answer) - 1
        if (selection >= 0 && selection < options.length) {
          resolve(options[selection])
        } else if (allowCustom && selection === options.length) {
          const customReadline = require('readline').createInterface({
            input: process.stdin,
            output: process.stdout
          })
          customReadline.question('請輸入自訂值: ', (customAnswer: string) => {
            customReadline.close()
            resolve(customAnswer.trim())
          })
        } else {
          console.log('❌ 無效選擇，請重新選擇')
          resolve(this.promptSelect(question, options, allowCustom))
        }
      })
    })
  }

  /**
   * 互動式輸入
   */
  protected async promptInput(question: string, defaultValue?: string): Promise<string> {
    const readline = require('readline').createInterface({
      input: process.stdin,
      output: process.stdout
    })

    const prompt = defaultValue 
      ? `❓ ${question} (預設: ${defaultValue}): `
      : `❓ ${question}: `

    return new Promise((resolve) => {
      readline.question(prompt, (answer: string) => {
        readline.close()
        resolve(answer.trim() || defaultValue || '')
      })
    })
  }

  /**
   * 確認操作
   */
  protected async promptConfirm(question: string): Promise<boolean> {
    const answer = await this.promptInput(`${question} (y/N)`, 'N')
    return answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes'
  }

  /**
   * 取得 Git 資訊
   */
  protected getGitInfo(): { branch: string; commit: string; author: string } {
    try {
      const branch = execSync('git rev-parse --abbrev-ref HEAD', { encoding: 'utf-8' }).trim()
      const commit = execSync('git rev-parse --short HEAD', { encoding: 'utf-8' }).trim()
      const author = execSync('git config user.name', { encoding: 'utf-8' }).trim()
      
      return { branch, commit, author }
    } catch {
      return { branch: 'unknown', commit: 'unknown', author: 'unknown' }
    }
  }

  /**
   * 讀取專案配置
   */
  protected async getProjectConfig(): Promise<any> {
    try {
      const packageJsonPath = path.join(this.projectRoot, 'package.json')
      const packageJson = JSON.parse(await this.readFile(packageJsonPath))
      return packageJson
    } catch {
      return {}
    }
  }

  /**
   * 讀取 CLAUDE.md 中的角色資訊
   */
  protected async getAvailableRoles(): Promise<string[]> {
    try {
      const claudeMdPath = path.join(this.projectRoot, 'CLAUDE.md')
      const content = await this.readFile(claudeMdPath)
      
      // 從 AGENTS.md 提取角色
      const agentsMdPath = path.join(this.projectRoot, 'AGENTS.md')
      const agentsContent = await this.readFile(agentsMdPath)
      
      const roleMatches = agentsContent.match(/### 角色 \d+: (.+)/g)
      if (roleMatches) {
        return roleMatches.map(match => match.replace(/### 角色 \d+: /, ''))
      }
      
      return [
        '軟體 Dashboard 產品團隊成員',
        '頂級 B2B 業務顧問',
        'B2B 資料架構師',
        'KPI 策略分析師',
        'DevOps/基礎設施工程師',
        'QA 測試工程師',
        'UX/UI 設計師',
        '前端架構師',
        '產品經理',
        '互動設計師',
        '視覺設計師'
      ]
    } catch {
      return [
        '軟體 Dashboard 產品團隊成員',
        '頂級 B2B 業務顧問',
        'B2B 資料架構師',
        'KPI 策略分析師'
      ]
    }
  }

  /**
   * 同步到 TodoWrite (整合 Tesla Spec Kit)
   */
  protected async syncToTodo(
    action: string,
    title: string,
    description: string,
    priority: 'high' | 'medium' | 'low' = 'medium'
  ): Promise<void> {
    try {
      // 嘗試整合 TodoWrite 系統
      const { SpecKitTodoSync } = await import('./todo-sync')
      const todoSync = new SpecKitTodoSync()
      
      // 創建 Todo 項目
      const todoItem = {
        id: `spec-${Date.now()}`,
        content: `[SPEC-KIT] ${action}: ${title}`,
        status: 'pending' as const,
        priority,
        metadata: {
          specType: 'general' as const,
          description,
          createdBy: this.getGitInfo().author,
          createdDate: this.formatDate()
        }
      }
      
      this.log(`📋 TODO: ${action} - ${title}`)
      this.log(`💡 提示: 使用 'npm run spec:sync sync' 同步所有 Spec Kit 任務`)
      
    } catch (error) {
      // TodoWrite 系統不可用時的降級處理
      this.log(`📋 TODO: ${action} - ${title}`)
      this.log(`📝 描述: ${description}`)
    }
  }

  /**
   * 記錄訊息
   */
  protected log(message: string): void {
    console.log(`🚀 ${message}`)
  }

  /**
   * 記錄錯誤
   */
  protected error(message: string): void {
    console.error(`❌ ${message}`)
  }

  /**
   * 記錄成功
   */
  protected success(message: string): void {
    console.log(`✅ ${message}`)
  }

  /**
   * 顯示 Tesla 風格的標題
   */
  protected showTeslaHeader(title: string): void {
    console.log('\n' + '='.repeat(60))
    console.log(`🚗 Tesla Spec Kit - ${title}`)
    console.log('='.repeat(60) + '\n')
  }

  /**
   * 格式化日期
   */
  protected formatDate(date: Date = new Date()): string {
    return date.toISOString().split('T')[0]
  }

  /**
   * 驗證專案結構
   */
  protected async validateProjectStructure(): Promise<boolean> {
    const requiredFiles = [
      'package.json',
      'CLAUDE.md',
      'AGENTS.md'
    ]

    for (const file of requiredFiles) {
      try {
        await fs.access(path.join(this.projectRoot, file))
      } catch {
        this.error(`缺少必要檔案: ${file}`)
        return false
      }
    }

    return true
  }
}

/**
 * 執行 Spec Kit 命令的主函數
 */
export async function executeSpecCommand(
  commandClass: new () => BaseSpecCommand,
  args: string[]
): Promise<void> {
  try {
    const command = new commandClass()
    await command.execute(args)
  } catch (error) {
    console.error(`❌ 命令執行失敗: ${error instanceof Error ? error.message : error}`)
    process.exit(1)
  }
}