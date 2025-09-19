/**
 * ETL Processor - 企業級資料轉換和處理引擎
 * Extract, Transform, Load - 標準化業務資料流程
 */

import { 
  NotionProject, 
  NotionAccount, 
  NotionActivity, 
  NotionContact, 
  NotionPayment,
  getEnterpriseNotionClient 
} from '../notion/enterprise-client'

// 標準化輸出資料模型
export interface ProcessedProject {
  id: string
  name: string
  accountId: string
  accountName: string
  stage: BusinessStage
  revenue: number
  probability: number
  status: ProjectStatus
  source: ProjectSource
  assignedSales: string[]
  createdAt: Date
  updatedAt: Date
  
  // 計算欄位
  weightedValue: number
  daysInStage: number
  riskLevel: 'low' | 'medium' | 'high'
}

export interface ProcessedAccount {
  id: string
  name: string
  industry: string
  size: CompanySize
  annualRevenue: number
  employeeCount: number
  decisionInfluence: DecisionInfluence
  assignedSales: string[]
  
  // 關聯資料
  projectCount: number
  totalValue: number
  avgDealSize: number
  
  // 客戶價值矩陣
  valueScore: number
  opportunityScore: number
  segment: CustomerSegment
}

export interface ProcessedActivity {
  id: string
  name: string
  stage: BusinessStage
  projectId: string
  accountId: string
  startDate: Date
  endDate: Date | null
  timeSpent: number
  assignedSales: string[]
  
  // 效率指標
  efficiency: number
  conversionRate: number
}

// 列舉類型定義
export enum BusinessStage {
  BD = 'BD/開發',
  FIRST_VISIT = '初次拜訪',
  SITE_SURVEY = '場勘',
  PROPOSAL = '提案',
  QUOTATION = '報價',
  NEGOTIATION = '議價',
  CONTRACT = '簽約',
  COMPLETION = '結案'
}

export enum ProjectStatus {
  ACTIVE = '進行中',
  COMPLETED = '已完成',
  CANCELLED = '已取消',
  ON_HOLD = '暫停'
}

export enum ProjectSource {
  NEW_ACTIVE = '新客戶-主動開發',
  NEW_REFERRAL = '新客戶-轉介',
  EXISTING_EXPANSION = '既有客戶-擴增',
  EXISTING_RENEWAL = '既有客戶-續約'
}

export enum CompanySize {
  MICRO = '特小型',
  SMALL = '小型', 
  MEDIUM = '中型',
  LARGE = '大型',
  ENTERPRISE = '巨型'
}

export enum DecisionInfluence {
  HIGH = '高',
  MEDIUM = '中',
  LOW = '低'
}

export enum CustomerSegment {
  STRATEGIC = 'strategic',    // 高價值+高機會
  DEVELOPMENT = 'development', // 低價值+高機會
  MAINTAIN = 'maintain',      // 高價值+低機會
  MONITOR = 'monitor'         // 低價值+低機會
}

// ETL 處理器類別
export class BusinessDataETL {
  private client = getEnterpriseNotionClient()
  
  // 主要 ETL 流程
  async processAllData(): Promise<{
    projects: ProcessedProject[]
    accounts: ProcessedAccount[]
    activities: ProcessedActivity[]
    summary: BusinessSummary
    kpis: BusinessKPIs
  }> {
    console.log('🔄 Starting ETL process...')
    
    try {
      // Extract - 資料提取
      const rawData = await this.extractData()
      
      // Transform - 資料轉換
      const transformedData = await this.transformData(rawData)
      
      // Load - 計算 KPI 和摘要
      const summary = this.calculateSummary(transformedData)
      const kpis = this.calculateKPIs(transformedData)
      
      console.log('✅ ETL process completed successfully')
      
      return {
        ...transformedData,
        summary,
        kpis
      }
    } catch (error) {
      console.error('❌ ETL process failed:', error)
      throw error
    }
  }
  
  // 1. Extract - 資料提取階段
  private async extractData() {
    console.log('📥 Extracting data from Notion...')
    
    const data = await this.client.getAllBusinessData()
    
    console.log(`📊 Extracted ${data.projects.length} projects, ${data.accounts.length} accounts, ${data.activities.length} activities`)
    
    return data
  }
  
  // 2. Transform - 資料轉換階段
  private async transformData(rawData: {
    projects: NotionProject[]
    accounts: NotionAccount[]
    activities: NotionActivity[]
    contacts: NotionContact[]
    payments: NotionPayment[]
  }) {
    console.log('🔄 Transforming data...')
    
    // 建立關聯映射
    const accountMap = new Map(rawData.accounts.map(acc => [acc.id, acc]))
    const projectMap = new Map(rawData.projects.map(proj => [proj.id, proj]))
    
    // 轉換專案資料
    const projects = rawData.projects.map(proj => this.transformProject(proj, accountMap))
    
    // 轉換客戶資料
    const accounts = rawData.accounts.map(acc => this.transformAccount(acc, projects))
    
    // 轉換活動資料
    const activities = rawData.activities.map(act => this.transformActivity(act, projectMap, accountMap))
    
    return { projects, accounts, activities }
  }
  
  // 專案轉換邏輯
  private transformProject(proj: NotionProject, accountMap: Map<string, NotionAccount>): ProcessedProject {
    const account = accountMap.get(proj.client) // 假設 client 欄位存放 account ID
    
    // 風險等級計算
    const riskLevel = this.calculateProjectRisk(proj)
    
    // 在階段天數計算
    const daysInStage = this.calculateDaysInStage(proj.lastEditedTime)
    
    return {
      id: proj.id,
      name: proj.name,
      accountId: proj.client,
      accountName: account?.name || proj.client,
      stage: this.mapBusinessStage(proj.businessStage?.[0] || ''),
      revenue: proj.actualRevenue || 0,
      probability: proj.successRate / 100,
      status: this.mapProjectStatus(proj.projectStatus),
      source: this.mapProjectSource(proj.source),
      assignedSales: Array.isArray(proj.assignedSales) ? proj.assignedSales : [proj.assignedSales].filter(Boolean),
      createdAt: new Date(proj.createdTime),
      updatedAt: new Date(proj.lastEditedTime),
      weightedValue: (proj.expectedAmount || 0) * (proj.successRate / 100),
      daysInStage,
      riskLevel
    }
  }
  
  // 客戶轉換邏輯
  private transformAccount(acc: NotionAccount, projects: ProcessedProject[]): ProcessedAccount {
    const accountProjects = projects.filter(p => p.accountId === acc.id)
    const totalValue = accountProjects.reduce((sum, p) => sum + p.revenue, 0)
    const projectCount = accountProjects.length
    
    // 客戶價值矩陣計算
    const valueScore = this.calculateValueScore(acc, totalValue)
    const opportunityScore = this.calculateOpportunityScore(acc, accountProjects)
    const segment = this.determineCustomerSegment(valueScore, opportunityScore)
    
    return {
      id: acc.id,
      name: acc.name,
      industry: acc.industry,
      size: this.mapCompanySize(acc.employeeCount),
      annualRevenue: acc.annualRevenue,
      employeeCount: acc.employeeCount,
      decisionInfluence: this.mapDecisionInfluence(acc.decisionInfluence),
      assignedSales: Array.isArray(acc.assignedSales) ? acc.assignedSales : [acc.assignedSales].filter(Boolean),
      projectCount,
      totalValue,
      avgDealSize: projectCount > 0 ? totalValue / projectCount : 0,
      valueScore,
      opportunityScore,
      segment
    }
  }
  
  // 活動轉換邏輯
  private transformActivity(act: NotionActivity, projectMap: Map<string, NotionProject>, accountMap: Map<string, NotionAccount>): ProcessedActivity {
    const efficiency = act.timeSpent > 0 ? (act.timeSpent / 8) : 0 // 以工作日為單位
    
    return {
      id: act.id,
      name: act.name,
      stage: this.mapBusinessStage(act.stage),
      projectId: act.relatedProject?.[0] || '',
      accountId: act.relatedAccount?.[0] || '',
      startDate: new Date(act.startDate),
      endDate: act.actualEndDate ? new Date(act.actualEndDate) : null,
      timeSpent: act.timeSpent,
      assignedSales: Array.isArray(act.assignedSales) ? act.assignedSales : [act.assignedSales].filter(Boolean),
      efficiency,
      conversionRate: 0 // 需要跨階段計算
    }
  }
  
  // 輔助映射方法
  private mapBusinessStage(stage: string): BusinessStage {
    const stageMap: Record<string, BusinessStage> = {
      '🔍 BD': BusinessStage.BD,
      '👋 初次拜訪': BusinessStage.FIRST_VISIT,
      '🏗️ 場勘': BusinessStage.SITE_SURVEY,
      '📊 提供方案': BusinessStage.PROPOSAL,
      '💰 提供報價': BusinessStage.QUOTATION,
      '🤝 議價': BusinessStage.NEGOTIATION,
      '📝 簽約': BusinessStage.CONTRACT,
      '✅ 結案': BusinessStage.COMPLETION
    }
    
    return stageMap[stage] || BusinessStage.BD
  }
  
  private mapProjectStatus(status: string): ProjectStatus {
    const statusMap: Record<string, ProjectStatus> = {
      '進行中': ProjectStatus.ACTIVE,
      '已完成': ProjectStatus.COMPLETED,
      '已取消': ProjectStatus.CANCELLED,
      '暫停': ProjectStatus.ON_HOLD
    }
    
    return statusMap[status] || ProjectStatus.ACTIVE
  }
  
  private mapProjectSource(source: string): ProjectSource {
    const sourceMap: Record<string, ProjectSource> = {
      '新客戶-主動開發': ProjectSource.NEW_ACTIVE,
      '新客戶-轉介': ProjectSource.NEW_REFERRAL,
      '既有客戶-擴增': ProjectSource.EXISTING_EXPANSION,
      '既有客戶-續約': ProjectSource.EXISTING_RENEWAL
    }
    
    return sourceMap[source] || ProjectSource.NEW_ACTIVE
  }
  
  private mapCompanySize(employeeCount: number): CompanySize {
    if (employeeCount < 10) return CompanySize.MICRO
    if (employeeCount < 50) return CompanySize.SMALL
    if (employeeCount < 250) return CompanySize.MEDIUM
    if (employeeCount < 1000) return CompanySize.LARGE
    return CompanySize.ENTERPRISE
  }
  
  private mapDecisionInfluence(influence: string): DecisionInfluence {
    const influenceMap: Record<string, DecisionInfluence> = {
      '高': DecisionInfluence.HIGH,
      '中': DecisionInfluence.MEDIUM,
      '低': DecisionInfluence.LOW
    }
    
    return influenceMap[influence] || DecisionInfluence.MEDIUM
  }
  
  // 風險計算邏輯
  private calculateProjectRisk(proj: NotionProject): 'low' | 'medium' | 'high' {
    let riskScore = 0
    
    // 成功率風險
    if (proj.successRate < 30) riskScore += 3
    else if (proj.successRate < 60) riskScore += 2
    else riskScore += 1
    
    // 金額風險
    if (proj.expectedAmount > 10000000) riskScore += 2 // 超過 1000 萬
    else if (proj.expectedAmount > 5000000) riskScore += 1
    
    // 階段停留時間風險
    const daysInStage = this.calculateDaysInStage(proj.lastEditedTime)
    if (daysInStage > 60) riskScore += 2
    else if (daysInStage > 30) riskScore += 1
    
    if (riskScore >= 5) return 'high'
    if (riskScore >= 3) return 'medium'
    return 'low'
  }
  
  private calculateDaysInStage(lastEdited: string): number {
    const now = new Date()
    const lastEditDate = new Date(lastEdited)
    return Math.floor((now.getTime() - lastEditDate.getTime()) / (1000 * 60 * 60 * 24))
  }
  
  // 客戶價值矩陣計算
  private calculateValueScore(account: NotionAccount, totalValue: number): number {
    // 基於年營收和交易價值的綜合評分 (0-100)
    const revenueScore = Math.min((account.annualRevenue / 100000000) * 50, 50) // 最高 50 分
    const dealScore = Math.min((totalValue / 10000000) * 50, 50) // 最高 50 分
    
    return Math.round(revenueScore + dealScore)
  }
  
  private calculateOpportunityScore(account: NotionAccount, projects: ProcessedProject[]): number {
    // 基於決策影響力和專案成功率的機會評分 (0-100)
    let score = 0
    
    // 決策影響力評分
    if (account.decisionInfluence === '高') score += 40
    else if (account.decisionInfluence === '中') score += 25
    else score += 10
    
    // 專案平均成功率
    if (projects.length > 0) {
      const avgProbability = projects.reduce((sum, p) => sum + p.probability, 0) / projects.length
      score += avgProbability * 60
    }
    
    return Math.round(Math.min(score, 100))
  }
  
  private determineCustomerSegment(valueScore: number, opportunityScore: number): CustomerSegment {
    const isHighValue = valueScore >= 60
    const isHighOpportunity = opportunityScore >= 60
    
    if (isHighValue && isHighOpportunity) return CustomerSegment.STRATEGIC
    if (!isHighValue && isHighOpportunity) return CustomerSegment.DEVELOPMENT
    if (isHighValue && !isHighOpportunity) return CustomerSegment.MAINTAIN
    return CustomerSegment.MONITOR
  }
  
  // 3. Load - 計算業務摘要和 KPI
  private calculateSummary(data: {
    projects: ProcessedProject[]
    accounts: ProcessedAccount[]
    activities: ProcessedActivity[]
  }): BusinessSummary {
    return {
      projects: {
        total: data.projects.length,
        active: data.projects.filter(p => p.status === ProjectStatus.ACTIVE).length,
        totalValue: data.projects.reduce((sum, p) => sum + p.revenue, 0),
        avgDealSize: data.projects.length > 0 ? 
          data.projects.reduce((sum, p) => sum + p.revenue, 0) / data.projects.length : 0
      },
      accounts: {
        total: data.accounts.length,
        strategic: data.accounts.filter(a => a.segment === CustomerSegment.STRATEGIC).length,
        totalValue: data.accounts.reduce((sum, a) => sum + a.totalValue, 0)
      },
      activities: {
        total: data.activities.length,
        totalTimeSpent: data.activities.reduce((sum, a) => sum + a.timeSpent, 0),
        avgEfficiency: data.activities.length > 0 ?
          data.activities.reduce((sum, a) => sum + a.efficiency, 0) / data.activities.length : 0
      }
    }
  }
  
  private calculateKPIs(data: {
    projects: ProcessedProject[]
    accounts: ProcessedAccount[]
    activities: ProcessedActivity[]
  }): BusinessKPIs {
    // 8 階段轉化率計算
    const stageConversion = this.calculateStageConversion(data.activities)
    
    // 整體成交率
    const totalProjects = data.projects.length
    const completedProjects = data.projects.filter(p => p.status === ProjectStatus.COMPLETED).length
    const overallConversion = totalProjects > 0 ? (completedProjects / totalProjects) * 100 : 0
    
    // Pipeline 健康度
    const pipelineHealth = this.calculatePipelineHealth(data.projects)
    
    return {
      stageConversion,
      overallConversion,
      pipelineHealth,
      customerValueMatrix: this.buildCustomerValueMatrix(data.accounts)
    }
  }
  
  private calculateStageConversion(activities: ProcessedActivity[]) {
    const stages = Object.values(BusinessStage)
    const stageActivities = stages.map(stage => 
      activities.filter(a => a.stage === stage)
    )
    
    return stages.map((stage, index) => ({
      stage,
      count: stageActivities[index].length,
      conversionRate: index < stages.length - 1 ? 
        (stageActivities[index + 1].length / Math.max(stageActivities[index].length, 1)) * 100 : 0
    }))
  }
  
  private calculatePipelineHealth(projects: ProcessedProject[]) {
    const activeProjects = projects.filter(p => p.status === ProjectStatus.ACTIVE)
    const totalValue = activeProjects.reduce((sum, p) => sum + p.revenue, 0)
    const weightedValue = activeProjects.reduce((sum, p) => sum + p.weightedValue, 0)
    
    // 健康評分算法
    let healthScore = 0
    
    // 專案數量健康度 (30%)
    if (activeProjects.length >= 20) healthScore += 30
    else if (activeProjects.length >= 10) healthScore += 20
    else healthScore += 10
    
    // 價值分佈健康度 (40%)
    const avgProbability = activeProjects.length > 0 ?
      activeProjects.reduce((sum, p) => sum + p.probability, 0) / activeProjects.length : 0
    healthScore += avgProbability * 40
    
    // 風險分佈健康度 (30%)
    const lowRiskCount = activeProjects.filter(p => p.riskLevel === 'low').length
    const riskRatio = activeProjects.length > 0 ? lowRiskCount / activeProjects.length : 0
    healthScore += riskRatio * 30
    
    return Math.round(Math.min(healthScore, 100))
  }
  
  private buildCustomerValueMatrix(accounts: ProcessedAccount[]) {
    return {
      strategic: accounts.filter(a => a.segment === CustomerSegment.STRATEGIC),
      development: accounts.filter(a => a.segment === CustomerSegment.DEVELOPMENT),
      maintain: accounts.filter(a => a.segment === CustomerSegment.MAINTAIN),
      monitor: accounts.filter(a => a.segment === CustomerSegment.MONITOR)
    }
  }
}

// 業務摘要介面
export interface BusinessSummary {
  projects: {
    total: number
    active: number
    totalValue: number
    avgDealSize: number
  }
  accounts: {
    total: number
    strategic: number
    totalValue: number
  }
  activities: {
    total: number
    totalTimeSpent: number
    avgEfficiency: number
  }
}

// 業務 KPI 介面
export interface BusinessKPIs {
  stageConversion: Array<{
    stage: BusinessStage
    count: number
    conversionRate: number
  }>
  overallConversion: number
  pipelineHealth: number
  customerValueMatrix: {
    strategic: ProcessedAccount[]
    development: ProcessedAccount[]
    maintain: ProcessedAccount[]
    monitor: ProcessedAccount[]
  }
}

// 單例 ETL 處理器
let etlProcessor: BusinessDataETL | null = null

export function getETLProcessor(): BusinessDataETL {
  if (!etlProcessor) {
    etlProcessor = new BusinessDataETL()
  }
  return etlProcessor
}