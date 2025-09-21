#!/usr/bin/env node

/**
 * Tesla Spec Kit - Todo 同步機制
 * 整合 Spec Kit 任務與 Claude Code TodoWrite 系統
 */

import * as path from 'path'
import * as fs from 'fs/promises'
import { BaseSpecCommand } from './base-spec-command'

/**
 * Todo 項目介面
 */
interface TodoItem {
  id: string
  content: string
  status: 'pending' | 'in_progress' | 'completed'
  priority: 'high' | 'medium' | 'low'
  metadata?: {
    specType: 'constitution' | 'specify' | 'plan' | 'tasks' | 'implement'
    featureName?: string
    assignedRole?: string
    estimatedHours?: string
    dependencies?: string[]
    dueDate?: string
  }
}

/**
 * Spec Kit 任務資訊
 */
interface SpecTask {
  id: string
  title: string
  description: string
  role: string
  priority: 'high' | 'medium' | 'low'
  status: 'pending' | 'in_progress' | 'testing' | 'completed' | 'blocked'
  estimatedHours?: string
  dependencies?: string
  featureName: string
  specType: 'constitution' | 'specify' | 'plan' | 'tasks' | 'implement'
}

/**
 * Tesla Spec Kit Todo 同步器
 */
export class SpecKitTodoSync extends BaseSpecCommand {
  private readonly todoFilePath: string

  constructor() {
    super()
    this.todoFilePath = path.join(this.projectRoot, '.claude-todos.json')
  }

  /**
   * 同步所有 Spec Kit 任務到 TodoWrite
   */
  async syncAllToTodo(): Promise<void> {
    this.showTeslaHeader('Spec Kit Todo 同步')
    
    try {
      // 收集所有 Spec Kit 任務
      const allTasks = await this.collectAllSpecTasks()
      
      if (allTasks.length === 0) {
        this.log('沒有找到任何 Spec Kit 任務')
        return
      }

      this.log(`發現 ${allTasks.length} 個 Spec Kit 任務`)

      // 轉換為 TodoWrite 格式
      const todoItems = this.convertTasksToTodoItems(allTasks)

      // 讀取現有 Todo 列表
      const existingTodos = await this.readExistingTodos()

      // 合併和去重
      const mergedTodos = this.mergeTodos(existingTodos, todoItems)

      // 寫入 Todo 檔案
      await this.writeTodoFile(mergedTodos)

      this.success(`成功同步 ${todoItems.length} 個任務到 TodoWrite`)
      this.log('同步完成的任務:')
      todoItems.forEach(item => {
        const statusIcon = item.status === 'completed' ? '✅' : 
                          item.status === 'in_progress' ? '🚧' : '📋'
        this.log(`  ${statusIcon} ${item.content} [${item.priority}]`)
      })

    } catch (error) {
      this.error(`同步失敗: ${error}`)
    }
  }

  /**
   * 從 TodoWrite 回同步狀態到 Spec Kit
   */
  async syncBackFromTodo(): Promise<void> {
    this.showTeslaHeader('Todo 狀態回同步')

    try {
      // 讀取 Todo 列表
      const todos = await this.readExistingTodos()
      
      // 篩選 Spec Kit 相關的 todos
      const specTodos = todos.filter(todo => 
        todo.metadata && 
        todo.metadata.specType && 
        ['constitution', 'specify', 'plan', 'tasks', 'implement'].includes(todo.metadata.specType)
      )

      if (specTodos.length === 0) {
        this.log('沒有找到 Spec Kit 相關的 Todo 項目')
        return
      }

      this.log(`發現 ${specTodos.length} 個 Spec Kit Todo 項目`)

      // 更新對應的 Spec 檔案
      const updateResults = await this.updateSpecFiles(specTodos)

      this.success(`成功回同步 ${updateResults.updated} 個檔案`)
      if (updateResults.errors.length > 0) {
        this.log('回同步錯誤:')
        updateResults.errors.forEach(error => {
          this.error(`  - ${error}`)
        })
      }

    } catch (error) {
      this.error(`回同步失敗: ${error}`)
    }
  }

  /**
   * 顯示同步狀態
   */
  async showSyncStatus(): Promise<void> {
    this.showTeslaHeader('Spec Kit Todo 同步狀態')

    try {
      // 讀取 Spec Kit 任務
      const specTasks = await this.collectAllSpecTasks()
      
      // 讀取 Todo 列表
      const todos = await this.readExistingTodos()
      const specTodos = todos.filter(todo => 
        todo.metadata && todo.metadata.specType
      )

      // 生成狀態報告
      console.log('📊 同步狀態概覽:\n')
      console.log(`Spec Kit 任務總數: ${specTasks.length}`)
      console.log(`TodoWrite 中的 Spec 任務: ${specTodos.length}`)
      
      // 按狀態分組
      const statusGroups = this.groupByStatus(specTasks, specTodos)
      
      console.log('\n📋 任務狀態分佈:')
      Object.entries(statusGroups).forEach(([status, count]) => {
        const icon = status === 'completed' ? '✅' : 
                    status === 'in_progress' ? '🚧' : 
                    status === 'blocked' ? '🚫' : '📋'
        console.log(`  ${icon} ${status}: ${count} 個任務`)
      })

      // 按功能分組
      const featureGroups = this.groupByFeature(specTasks)
      if (Object.keys(featureGroups).length > 0) {
        console.log('\n🎯 功能進度分佈:')
        Object.entries(featureGroups).forEach(([feature, tasks]) => {
          const completed = tasks.filter(t => t.status === 'completed').length
          const total = tasks.length
          const progress = Math.round((completed / total) * 100)
          console.log(`  📦 ${feature}: ${progress}% (${completed}/${total})`)
        })
      }

      // 同步差異檢查
      const differences = this.findSyncDifferences(specTasks, specTodos)
      if (differences.length > 0) {
        console.log('\n⚠️ 同步差異:')
        differences.forEach(diff => {
          console.log(`  - ${diff}`)
        })
      } else {
        console.log('\n✅ Spec Kit 與 TodoWrite 同步正常')
      }

    } catch (error) {
      this.error(`狀態檢查失敗: ${error}`)
    }
  }

  /**
   * 收集所有 Spec Kit 任務
   */
  private async collectAllSpecTasks(): Promise<SpecTask[]> {
    const allTasks: SpecTask[] = []

    // 從 constitution 收集任務
    await this.collectTasksFromConstitution(allTasks)

    // 從 specifications 收集任務
    await this.collectTasksFromSpecs(allTasks)

    // 從 plans 收集任務
    await this.collectTasksFromPlans(allTasks)

    // 從 tasks 收集任務
    await this.collectTasksFromTasks(allTasks)

    // 從 implementations 收集任務
    await this.collectTasksFromImplementations(allTasks)

    return allTasks
  }

  /**
   * 從憲章文檔收集任務
   */
  private async collectTasksFromConstitution(tasks: SpecTask[]): Promise<void> {
    try {
      const constitutionPath = path.join(this.specsDir, 'constitution.md')
      const content = await this.readFile(constitutionPath)
      
      // 檢查憲章合規性項目
      const complianceItems = content.match(/- \[ \] .+/g) || []
      
      complianceItems.forEach((item, index) => {
        const title = item.replace('- [ ] ', '').trim()
        if (title) {
          tasks.push({
            id: `constitution-${index + 1}`,
            title: `憲章合規: ${title}`,
            description: `確保專案符合憲章標準: ${title}`,
            role: '專案負責人',
            priority: 'high' as const,
            status: 'pending' as const,
            featureName: 'constitution',
            specType: 'constitution' as const
          })
        }
      })
    } catch {
      // 憲章檔案不存在，跳過
    }
  }

  /**
   * 從規格文檔收集任務
   */
  private async collectTasksFromSpecs(tasks: SpecTask[]): Promise<void> {
    try {
      const specFiles = await this.getSpecFiles('specifications')
      
      for (const file of specFiles) {
        if (file === 'template.md') continue
        
        const specPath = path.join(this.specsDir, 'specifications', file)
        const content = await this.readFile(specPath)
        const featureName = file.replace('.md', '')
        
        // 提取驗收標準
        const acceptanceCriteria = this.extractAcceptanceCriteria(content)
        
        acceptanceCriteria.forEach((criteria, index) => {
          tasks.push({
            id: `spec-${featureName}-${index + 1}`,
            title: `規格實現: ${criteria}`,
            description: `完成功能規格中的要求: ${criteria}`,
            role: this.extractRole(content) || '開發團隊',
            priority: this.extractPriority(content) || 'medium',
            status: 'pending' as const,
            estimatedHours: this.extractEstimatedHours(content),
            featureName,
            specType: 'specify' as const
          })
        })
      }
    } catch (error) {
      this.log(`讀取規格文檔時發生錯誤: ${error}`)
    }
  }

  /**
   * 從計劃文檔收集任務
   */
  private async collectTasksFromPlans(tasks: SpecTask[]): Promise<void> {
    try {
      const planFiles = await this.getSpecFiles('plans')
      
      for (const file of planFiles) {
        if (file === 'template.md') continue
        
        const planPath = path.join(this.specsDir, 'plans', file)
        const content = await this.readFile(planPath)
        const featureName = file.replace('.md', '')
        
        // 提取實施階段
        const phases = this.extractImplementationPhases(content)
        
        phases.forEach((phase, index) => {
          tasks.push({
            id: `plan-${featureName}-${index + 1}`,
            title: `實施階段: ${phase}`,
            description: `完成技術實施計劃中的階段: ${phase}`,
            role: this.extractTechnicalLead(content) || '技術負責人',
            priority: 'high' as const,
            status: 'pending' as const,
            featureName,
            specType: 'plan' as const
          })
        })
      }
    } catch (error) {
      this.log(`讀取計劃文檔時發生錯誤: ${error}`)
    }
  }

  /**
   * 從任務文檔收集任務
   */
  private async collectTasksFromTasks(tasks: SpecTask[]): Promise<void> {
    try {
      const taskFiles = await this.getSpecFiles('tasks')
      
      for (const file of taskFiles) {
        if (file === 'template.md') continue
        
        const taskPath = path.join(this.specsDir, 'tasks', file)
        const content = await this.readFile(taskPath)
        const featureName = file.replace('.md', '')
        
        // 提取任務項目
        const taskItems = this.extractTaskItems(content)
        
        taskItems.forEach(taskItem => {
          tasks.push({
            id: `task-${featureName}-${taskItem.id}`,
            title: taskItem.title,
            description: taskItem.description,
            role: taskItem.role,
            priority: taskItem.priority,
            status: taskItem.status,
            estimatedHours: taskItem.estimatedHours,
            dependencies: taskItem.dependencies,
            featureName,
            specType: 'tasks' as const
          })
        })
      }
    } catch (error) {
      this.log(`讀取任務文檔時發生錯誤: ${error}`)
    }
  }

  /**
   * 從實施記錄收集任務
   */
  private async collectTasksFromImplementations(tasks: SpecTask[]): Promise<void> {
    try {
      const implFiles = await this.getSpecFiles('implementations')
      
      for (const file of implFiles) {
        if (file === 'template.md') continue
        
        const implPath = path.join(this.specsDir, 'implementations', file)
        const content = await this.readFile(implPath)
        const featureName = file.replace('.md', '')
        
        // 檢查實施狀態
        const isCompleted = content.includes('**最終狀態**: 成功')
        const isInProgress = content.includes('**最終狀態**: 進行中')
        
        if (isInProgress) {
          // 提取進行中的實施任務
          const inProgressTasks = this.extractInProgressTasks(content)
          
          inProgressTasks.forEach((task, index) => {
            tasks.push({
              id: `impl-${featureName}-${index + 1}`,
              title: `實施任務: ${task}`,
              description: `完成實施記錄中的任務: ${task}`,
              role: this.extractImplementer(content) || '實施者',
              priority: 'high' as const,
              status: 'in_progress' as const,
              featureName,
              specType: 'implement' as const
            })
          })
        } else if (isCompleted) {
          // 已完成的實施記錄
          tasks.push({
            id: `impl-${featureName}-completed`,
            title: `實施完成: ${featureName}`,
            description: `功能實施已完成並記錄`,
            role: this.extractImplementer(content) || '實施者',
            priority: 'medium' as const,
            status: 'completed' as const,
            featureName,
            specType: 'implement' as const
          })
        }
      }
    } catch (error) {
      this.log(`讀取實施記錄時發生錯誤: ${error}`)
    }
  }

  /**
   * 轉換任務為 TodoWrite 格式
   */
  private convertTasksToTodoItems(tasks: SpecTask[]): TodoItem[] {
    return tasks.map(task => ({
      id: task.id,
      content: `[${task.specType.toUpperCase()}] ${task.title} (${task.role})`,
      status: this.mapTaskStatusToTodoStatus(task.status),
      priority: task.priority,
      metadata: {
        specType: task.specType,
        featureName: task.featureName,
        assignedRole: task.role,
        estimatedHours: task.estimatedHours,
        dependencies: task.dependencies ? task.dependencies.split(',').map(d => d.trim()) : undefined
      }
    }))
  }

  /**
   * 映射任務狀態到 Todo 狀態
   */
  private mapTaskStatusToTodoStatus(status: string): 'pending' | 'in_progress' | 'completed' {
    const mapping: { [key: string]: 'pending' | 'in_progress' | 'completed' } = {
      'pending': 'pending',
      'in_progress': 'in_progress',
      'testing': 'in_progress',
      'completed': 'completed',
      'blocked': 'pending'
    }
    return mapping[status] || 'pending'
  }

  /**
   * 讀取現有 Todo 列表
   */
  private async readExistingTodos(): Promise<TodoItem[]> {
    try {
      const content = await fs.readFile(this.todoFilePath, 'utf-8')
      return JSON.parse(content) as TodoItem[]
    } catch {
      return []
    }
  }

  /**
   * 合併 Todo 列表
   */
  private mergeTodos(existing: TodoItem[], newItems: TodoItem[]): TodoItem[] {
    const merged = [...existing]
    
    for (const newItem of newItems) {
      const existingIndex = merged.findIndex(item => item.id === newItem.id)
      
      if (existingIndex >= 0) {
        // 更新現有項目
        merged[existingIndex] = { ...merged[existingIndex], ...newItem }
      } else {
        // 添加新項目
        merged.push(newItem)
      }
    }
    
    return merged
  }

  /**
   * 寫入 Todo 檔案
   */
  private async writeTodoFile(todos: TodoItem[]): Promise<void> {
    const content = JSON.stringify(todos, null, 2)
    await fs.writeFile(this.todoFilePath, content, 'utf-8')
  }

  /**
   * 更新 Spec 檔案狀態
   */
  private async updateSpecFiles(todos: TodoItem[]): Promise<{ updated: number; errors: string[] }> {
    let updated = 0
    const errors: string[] = []

    for (const todo of todos) {
      try {
        if (todo.metadata && todo.metadata.specType && todo.metadata.featureName) {
          const success = await this.updateSpecFileStatus(
            todo.metadata.specType,
            todo.metadata.featureName,
            todo.id,
            todo.status
          )
          
          if (success) {
            updated++
          }
        }
      } catch (error) {
        errors.push(`更新 ${todo.id} 失敗: ${error}`)
      }
    }

    return { updated, errors }
  }

  /**
   * 更新特定 Spec 檔案狀態
   */
  private async updateSpecFileStatus(
    specType: string,
    featureName: string,
    taskId: string,
    status: string
  ): Promise<boolean> {
    const filePath = path.join(this.specsDir, `${specType}s`, `${featureName}.md`)
    
    try {
      const content = await this.readFile(filePath)
      
      // 簡化的狀態更新邏輯
      const updatedContent = this.updateTaskStatusInContent(content, taskId, status)
      
      if (updatedContent !== content) {
        await this.writeFile(filePath, updatedContent)
        return true
      }
    } catch {
      // 檔案不存在或讀取失敗
    }
    
    return false
  }

  /**
   * 在內容中更新任務狀態
   */
  private updateTaskStatusInContent(content: string, taskId: string, status: string): string {
    // 簡化的狀態更新，實際實作中可以更精確
    const statusComment = `<!-- TODO-SYNC: ${taskId} = ${status} -->`
    
    if (!content.includes(statusComment)) {
      return content + '\n\n' + statusComment
    }
    
    return content
  }

  // 輔助方法來提取文檔中的資訊
  private extractAcceptanceCriteria(content: string): string[] {
    const matches = content.match(/- \[ \] .+/g) || []
    return matches.map(match => match.replace('- [ ] ', '').trim())
  }

  private extractRole(content: string): string | undefined {
    const match = content.match(/\*\*負責角色\*\*: (.+)/)
    return match ? match[1].trim() : undefined
  }

  private extractPriority(content: string): 'high' | 'medium' | 'low' | undefined {
    const match = content.match(/\*\*優先級\*\*: (.+)/)
    const priority = match ? match[1].trim() : undefined
    
    if (priority === '高') return 'high'
    if (priority === '中') return 'medium'
    if (priority === '低') return 'low'
    return undefined
  }

  private extractEstimatedHours(content: string): string | undefined {
    const match = content.match(/\*\*估計工作量\*\*: (.+)/)
    return match ? match[1].trim() : undefined
  }

  private extractImplementationPhases(content: string): string[] {
    const matches = content.match(/### 第.階段[：:] (.+)/g) || []
    return matches.map(match => match.replace(/### 第.階段[：:] /, '').trim())
  }

  private extractTechnicalLead(content: string): string | undefined {
    const match = content.match(/\*\*技術負責人\*\*: (.+)/)
    return match ? match[1].trim() : undefined
  }

  private extractTaskItems(content: string): any[] {
    // 簡化的任務項目提取
    const tasks: any[] = []
    const taskMatches = content.match(/#### (CP|IM|NH)-(\d+): (.+)/g) || []
    
    taskMatches.forEach(match => {
      const [, prefix, number, title] = match.match(/#### (CP|IM|NH)-(\d+): (.+)/) || []
      if (prefix && number && title) {
        tasks.push({
          id: `${prefix}-${number}`,
          title: title.trim(),
          description: `任務描述待提取`,
          role: '待指定',
          priority: prefix === 'CP' ? 'high' : prefix === 'IM' ? 'medium' : 'low',
          status: 'pending',
          estimatedHours: '待估算'
        })
      }
    })
    
    return tasks
  }

  private extractInProgressTasks(content: string): string[] {
    // 提取進行中的實施任務
    const matches = content.match(/- \*\*進行中\*\*: (.+)/g) || []
    return matches.map(match => match.replace('- **進行中**: ', '').trim())
  }

  private extractImplementer(content: string): string | undefined {
    const match = content.match(/\*\*主要負責人\*\*: (.+)/)
    return match ? match[1].trim() : undefined
  }

  private groupByStatus(specTasks: SpecTask[], todos: TodoItem[]): { [status: string]: number } {
    const groups: { [status: string]: number } = {}
    
    for (const task of specTasks) {
      groups[task.status] = (groups[task.status] || 0) + 1
    }
    
    return groups
  }

  private groupByFeature(tasks: SpecTask[]): { [feature: string]: SpecTask[] } {
    const groups: { [feature: string]: SpecTask[] } = {}
    
    for (const task of tasks) {
      if (!groups[task.featureName]) {
        groups[task.featureName] = []
      }
      groups[task.featureName].push(task)
    }
    
    return groups
  }

  private findSyncDifferences(specTasks: SpecTask[], todos: TodoItem[]): string[] {
    const differences: string[] = []
    
    // 檢查 Spec 任務是否都在 Todo 中
    for (const task of specTasks) {
      const todoExists = todos.some(todo => todo.id === task.id)
      if (!todoExists) {
        differences.push(`Spec 任務 "${task.title}" 未同步到 Todo`)
      }
    }
    
    // 檢查 Todo 中是否有多餘的 Spec 項目
    const specTodos = todos.filter(todo => todo.metadata && todo.metadata.specType)
    for (const todo of specTodos) {
      const taskExists = specTasks.some(task => task.id === todo.id)
      if (!taskExists) {
        differences.push(`Todo 項目 "${todo.content}" 在 Spec 中不存在`)
      }
    }
    
    return differences
  }

  async execute(args: string[]): Promise<void> {
    const action = args[0] || 'status'
    
    switch (action) {
      case 'sync':
        await this.syncAllToTodo()
        break
      case 'sync-back':
        await this.syncBackFromTodo()
        break
      case 'status':
        await this.showSyncStatus()
        break
      default:
        this.error(`未知操作: ${action}`)
        console.log('可用操作: sync, sync-back, status')
    }
  }

  getHelp(): string {
    return `
Tesla Spec Kit - Todo 同步機制

用法:
  npm run spec:sync [操作]

操作選項:
  sync        - 同步所有 Spec Kit 任務到 TodoWrite
  sync-back   - 從 TodoWrite 回同步狀態到 Spec Kit
  status      - 顯示同步狀態和差異報告

範例:
  npm run spec:sync sync       # 同步到 Todo
  npm run spec:sync sync-back  # 回同步狀態
  npm run spec:sync status     # 檢查同步狀態
    `
  }
}

// 如果直接執行此檔案
if (require.main === module) {
  const sync = new SpecKitTodoSync()
  sync.execute(process.argv.slice(2)).catch(error => {
    console.error('同步失敗:', error)
    process.exit(1)
  })
}