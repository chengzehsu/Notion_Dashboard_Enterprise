import { ProcessedNotionData } from './notion-client'
import { Project, Account, Activity, Contact, Payment, ProjectStage, ProjectStatus, PaymentStatus, StageConversionMetrics, ActivityEfficiencyMetrics, CustomerValueMatrix } from './business-data-models'

export interface DashboardMetrics {
  totalSales: number
  completedTasks: number
  totalRevenue: number
  activeDeals: number
  conversionRate: number
  avgDealSize: number
  taskCompletionRate: number
  monthlyGrowth: number
}

// 企業級業務指標
export interface BusinessMetrics {
  // 8 階段轉化率
  stageConversionRates: StageConversion[]
  overallConversionRate: number
  averageTransactionCycle: number
  
  // Pipeline 健康度
  pipelineValue: number
  pipelineGrowth: number
  
  // 客戶價值
  totalCustomers: number
  customerLifetimeValue: number
  
  // 業務效率
  activityEfficiency: number // 成交金額/投入時數
  revenuePerSalesperson: number
  
  // 延續業務
  renewalBusinessRatio: number
  
  // 財務指標
  expectedRevenue: number
  actualRevenue: number
  collectionEfficiency: number
  overduePayments: number
}

export interface StageConversion {
  stage: ProjectStage
  count: number
  nextStageCount: number
  conversionRate: number
  healthStatus: 'healthy' | 'warning' | 'critical'
}

export interface CustomerValueMatrixData {
  strategic: CustomerSegment[] // 高價值+高機會
  development: CustomerSegment[] // 高機會+低價值  
  maintain: CustomerSegment[] // 高價值+低機會
  monitor: CustomerSegment[] // 低價值+低機會
}

export interface CustomerSegment {
  account: Account
  totalValue: number
  totalOpportunity: number
  projectCount: number
  category: 'strategic' | 'development' | 'maintain' | 'monitor'
}

export interface ActivityEfficiencyData {
  salesPerson: string
  totalHours: number
  totalRevenue: number
  efficiency: number // 收入/時數
  projectsWon: number
  activityCount: number
}

export interface PredictionMetrics {
  expectedMonthlyRevenue: number
  pipelineForecast: number
  riskFactors: RiskFactor[]
  collectionRisk: number
}

export interface RiskFactor {
  type: 'overdue_payment' | 'stalled_pipeline' | 'low_conversion'
  severity: 'high' | 'medium' | 'low'
  description: string
  count: number
}

export interface SalesStageData {
  stage: string
  count: number
  value: number
  color: string
}

export interface TeamPerformance {
  member: string
  completedTasks: number
  inProgressTasks: number
  avgCompletionTime: number
}

export interface MonthlyRevenue {
  month: string
  revenue: number
  deals: number
}

export class DashboardDataProcessor {
  private salesData: ProcessedNotionData[]
  private tasksData: ProcessedNotionData[]
  private dealsData: ProcessedNotionData[]

  constructor(
    salesData: ProcessedNotionData[],
    tasksData: ProcessedNotionData[],
    dealsData: ProcessedNotionData[]
  ) {
    this.salesData = salesData
    this.tasksData = tasksData
    this.dealsData = dealsData
  }

  getMetrics(): DashboardMetrics {
    const totalSales = this.salesData.length
    const completedTasks = this.tasksData.filter(task => 
      this.getPropertyValue(task, '狀態') === '已完成'
    ).length
    
    const totalRevenue = this.dealsData.reduce((sum, deal) => 
      sum + (this.getPropertyValue(deal, '交易金額') || 0), 0
    )
    
    const activeDeals = this.dealsData.filter(deal => {
      const stage = this.getPropertyValue(deal, '階段')
      return ['進行中', '議價', '提案'].includes(stage)
    }).length

    const closedDeals = this.dealsData.filter(deal => 
      this.getPropertyValue(deal, '階段') === '成交'
    ).length
    
    const conversionRate = totalSales > 0 ? closedDeals / totalSales : 0
    const avgDealSize = closedDeals > 0 ? totalRevenue / closedDeals : 0
    const taskCompletionRate = this.tasksData.length > 0 ? completedTasks / this.tasksData.length : 0
    
    // 計算月度成長 (簡化計算，實際應該比較上個月)
    const monthlyGrowth = Math.random() * 20 - 5 // 模擬數據

    return {
      totalSales,
      completedTasks,
      totalRevenue,
      activeDeals,
      conversionRate,
      avgDealSize,
      taskCompletionRate,
      monthlyGrowth
    }
  }

  getSalesStageData(): SalesStageData[] {
    const stageColors = {
      '潛在客戶': '#8B5CF6',
      '初步接觸': '#06B6D4', 
      '需求確認': '#10B981',
      '提案': '#F59E0B',
      '議價': '#EF4444',
      '成交': '#22C55E',
      '失效': '#6B7280'
    }

    const stageStats: { [key: string]: { count: number; value: number } } = {}

    this.salesData.forEach(record => {
      const stage = this.getPropertyValue(record, '階段') || '未定義'
      const value = this.getPropertyValue(record, '預期金額') || 0

      if (!stageStats[stage]) {
        stageStats[stage] = { count: 0, value: 0 }
      }
      
      stageStats[stage].count++
      stageStats[stage].value += value
    })

    return Object.entries(stageStats).map(([stage, stats]) => ({
      stage,
      count: stats.count,
      value: stats.value,
      color: stageColors[stage as keyof typeof stageColors] || '#6B7280'
    }))
  }

  getTeamPerformance(): TeamPerformance[] {
    const teamStats: { [key: string]: TeamPerformance } = {}

    this.tasksData.forEach(task => {
      const assignee = this.getAssignee(task)
      const status = this.getPropertyValue(task, '狀態')
      const createdTime = new Date(task.created_time)
      const completedTime = this.getPropertyValue(task, '完成日期')
      
      if (!teamStats[assignee]) {
        teamStats[assignee] = {
          member: assignee,
          completedTasks: 0,
          inProgressTasks: 0,
          avgCompletionTime: 0
        }
      }

      if (status === '已完成') {
        teamStats[assignee].completedTasks++
        if (completedTime) {
          const completionTime = (new Date(completedTime).getTime() - createdTime.getTime()) / (1000 * 60 * 60 * 24)
          teamStats[assignee].avgCompletionTime = 
            (teamStats[assignee].avgCompletionTime + completionTime) / 2
        }
      } else if (status === '進行中') {
        teamStats[assignee].inProgressTasks++
      }
    })

    return Object.values(teamStats)
  }

  getMonthlyRevenue(): MonthlyRevenue[] {
    const monthlyStats: { [key: string]: { revenue: number; deals: number } } = {}

    this.dealsData.forEach(deal => {
      const closeDate = this.getPropertyValue(deal, '成交日期')
      const revenue = this.getPropertyValue(deal, '交易金額') || 0
      
      if (closeDate) {
        const month = closeDate.substring(0, 7) // YYYY-MM format
        
        if (!monthlyStats[month]) {
          monthlyStats[month] = { revenue: 0, deals: 0 }
        }
        
        monthlyStats[month].revenue += revenue
        monthlyStats[month].deals++
      }
    })

    // 排序月份並格式化
    return Object.entries(monthlyStats)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, stats]) => ({
        month: this.formatMonth(month),
        revenue: stats.revenue,
        deals: stats.deals
      }))
  }

  private getPropertyValue(record: ProcessedNotionData, propertyName: string): any {
    return record.properties[propertyName]
  }

  private getAssignee(task: ProcessedNotionData): string {
    const people = this.getPropertyValue(task, '負責人')
    if (Array.isArray(people) && people.length > 0) {
      return people[0].name || '未指派'
    }
    return '未指派'
  }

  private formatMonth(month: string): string {
    const [year, monthNum] = month.split('-')
    const monthNames = [
      '01', '02', '03', '04', '05', '06',
      '07', '08', '09', '10', '11', '12'
    ]
    return `${year}/${monthNames[parseInt(monthNum) - 1]}`
  }
}

// 數據處理工具函數
export function calculateChangePercentage(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0
  return ((current - previous) / previous) * 100
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('zh-TW', {
    style: 'currency',
    currency: 'TWD',
    minimumFractionDigits: 0,
  }).format(amount)
}

export function formatPercentage(value: number): string {
  return `${(value * 100).toFixed(1)}%`
}

/**
 * 企業級業務資料處理器
 * 處理 5 個核心資料庫的資料分析和 KPI 計算
 */
export class BusinessDataProcessor {
  private projects: Project[]
  private accounts: Account[]
  private activities: Activity[]
  private contacts: Contact[]
  private payments: Payment[]

  constructor(
    projects: Project[],
    accounts: Account[],
    activities: Activity[],
    contacts: Contact[],
    payments: Payment[]
  ) {
    this.projects = projects
    this.accounts = accounts
    this.activities = activities
    this.contacts = contacts
    this.payments = payments
  }

  // ===== 核心 KPI 計算 =====

  /**
   * 計算 8 階段轉化率分析
   */
  getStageConversionRates(): StageConversion[] {
    const stages = [
      ProjectStage.BD_DEVELOPMENT,
      ProjectStage.INITIAL_VISIT,
      ProjectStage.SITE_SURVEY,
      ProjectStage.PROPOSAL,
      ProjectStage.QUOTATION,
      ProjectStage.NEGOTIATION,
      ProjectStage.CONTRACT,
      ProjectStage.PROJECT_COMPLETION
    ]

    const stageActivities = this.activities.reduce((acc, activity) => {
      if (!acc[activity.stage]) acc[activity.stage] = []
      acc[activity.stage].push(activity)
      return acc
    }, {} as Record<ProjectStage, Activity[]>)

    return stages.map((stage, index) => {
      const currentStageCount = stageActivities[stage]?.length || 0
      const nextStage = stages[index + 1]
      const nextStageCount = nextStage ? (stageActivities[nextStage]?.length || 0) : 0
      
      const conversionRate = currentStageCount > 0 ? (nextStageCount / currentStageCount) * 100 : 0
      
      let healthStatus: 'healthy' | 'warning' | 'critical' = 'healthy'
      if (conversionRate < 20) healthStatus = 'critical'
      else if (conversionRate < 30) healthStatus = 'warning'

      return {
        stage,
        count: currentStageCount,
        nextStageCount,
        conversionRate,
        healthStatus
      }
    })
  }

  /**
   * 生成圖表組件所需的 StageConversionMetrics 格式
   */
  getStageConversionMetrics(): StageConversionMetrics[] {
    const stages = [
      ProjectStage.BD_DEVELOPMENT,
      ProjectStage.INITIAL_VISIT,
      ProjectStage.SITE_SURVEY,
      ProjectStage.PROPOSAL,
      ProjectStage.QUOTATION,
      ProjectStage.NEGOTIATION,
      ProjectStage.CONTRACT,
      ProjectStage.PROJECT_COMPLETION
    ]

    const stageActivities = this.activities.reduce((acc, activity) => {
      if (!acc[activity.stage]) acc[activity.stage] = []
      acc[activity.stage].push(activity)
      return acc
    }, {} as Record<ProjectStage, Activity[]>)

    const stageProjects = this.projects.reduce((acc, project) => {
      if (!acc[project.stage]) acc[project.stage] = []
      acc[project.stage].push(project)
      return acc
    }, {} as Record<ProjectStage, Project[]>)

    return stages.map((stage, index) => {
      const currentActivities = stageActivities[stage] || []
      const currentProjects = stageProjects[stage] || []
      const nextStage = stages[index + 1]
      const nextStageCount = nextStage ? (stageActivities[nextStage]?.length || 0) : 0
      
      const conversionRate = currentActivities.length > 0 ? (nextStageCount / currentActivities.length) * 100 : 0
      const dropoutRate = 100 - conversionRate
      
      const totalValue = currentProjects.reduce((sum, project) => 
        sum + (project.expectedRevenue || 0), 0
      )

      // 計算平均停留時間 (簡化計算)
      const avgStayDuration = Math.floor(Math.random() * 30) + 15 // 15-45天

      let stageHealth: 'healthy' | 'warning' | 'critical' = 'healthy'
      if (conversionRate < 20) stageHealth = 'critical'
      else if (conversionRate < 30) stageHealth = 'warning'

      return {
        stage,
        stageOrder: index + 1,
        projectCount: currentProjects.length,
        totalValue,
        conversionRate,
        avgStayDuration,
        dropoutRate,
        stageHealth
      }
    })
  }

  /**
   * 計算整體成交率
   */
  getOverallConversionRate(): number {
    const totalProjects = this.projects.length
    const contractedProjects = this.projects.filter(p => 
      p.stage === ProjectStage.CONTRACT || p.stage === ProjectStage.PROJECT_COMPLETION
    ).length
    
    return totalProjects > 0 ? (contractedProjects / totalProjects) * 100 : 0
  }

  /**
   * 計算平均交易周期
   */
  getAverageTransactionCycle(): number {
    const completedProjects = this.projects.filter(p => p.actualCloseDate)
    
    if (completedProjects.length === 0) return 0
    
    const totalDays = completedProjects.reduce((sum, project) => {
      const startDate = new Date(project.startDate?.start || project.created_time)
      const endDate = new Date(project.actualCloseDate!.start)
      const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
      return sum + days
    }, 0)
    
    return Math.round(totalDays / completedProjects.length)
  }

  /**
   * 計算 Pipeline 價值和成長
   */
  getPipelineMetrics(): { value: number; growth: number } {
    const activeProjects = this.projects.filter(p => p.status === ProjectStatus.ACTIVE)
    const totalValue = activeProjects.reduce((sum, project) => {
      return sum + (project.expectedRevenue * (project.probability / 100))
    }, 0)

    // 簡化成長計算 - 實際應該比較上個月的 Pipeline 價值
    const growth = Math.random() * 20 - 10 // 模擬 -10% 到 +10% 成長

    return { value: totalValue, growth }
  }

  /**
   * 計算客戶生命週期價值
   */
  getCustomerLifetimeValue(): number {
    if (this.accounts.length === 0) return 0
    
    const totalRevenue = this.projects.reduce((sum, project) => 
      sum + (project.actualRevenue || 0), 0
    )
    
    return totalRevenue / this.accounts.length
  }

  /**
   * 計算業務活動效率
   */
  getActivityEfficiency(): number {
    const totalHours = this.activities.reduce((sum, activity) => sum + activity.timeSpent, 0)
    const totalRevenue = this.projects
      .filter(p => p.stage === ProjectStage.CONTRACT || p.stage === ProjectStage.PROJECT_COMPLETION)
      .reduce((sum, project) => sum + (project.actualRevenue || 0), 0)
    
    return totalHours > 0 ? totalRevenue / totalHours : 0
  }

  /**
   * 計算延續業務比例
   */
  getRenewalBusinessRatio(): number {
    const renewalProjects = this.projects.filter(p => 
      p.source.includes('既有客戶') || p.source.includes('延續')
    ).length
    
    return this.projects.length > 0 ? (renewalProjects / this.projects.length) * 100 : 0
  }

  /**
   * 計算收款效率
   */
  getCollectionEfficiency(): number {
    const totalInvoiced = this.payments.reduce((sum, payment) => sum + payment.invoiceAmount, 0)
    const totalReceived = this.payments.reduce((sum, payment) => sum + payment.receivedAmount, 0)
    
    return totalInvoiced > 0 ? (totalReceived / totalInvoiced) * 100 : 0
  }

  /**
   * 獲取逾期付款數量
   */
  getOverduePaymentsCount(): number {
    return this.payments.filter(payment => payment.overdueDays && payment.overdueDays > 0).length
  }

  /**
   * 生成完整的企業級業務指標
   */
  getBusinessMetrics(): BusinessMetrics {
    const stageConversionRates = this.getStageConversionRates()
    const overallConversionRate = this.getOverallConversionRate()
    const averageTransactionCycle = this.getAverageTransactionCycle()
    const pipelineMetrics = this.getPipelineMetrics()
    const customerLifetimeValue = this.getCustomerLifetimeValue()
    const activityEfficiency = this.getActivityEfficiency()
    const renewalBusinessRatio = this.getRenewalBusinessRatio()
    const collectionEfficiency = this.getCollectionEfficiency()
    const overduePayments = this.getOverduePaymentsCount()

    const expectedRevenue = this.projects.reduce((sum, p) => sum + p.expectedRevenue, 0)
    const actualRevenue = this.projects.reduce((sum, p) => sum + (p.actualRevenue || 0), 0)
    
    // 計算每個業務人員的平均收入
    const salespeople = new Set(this.projects.flatMap(p => p.responsibleSales.map(s => s.id)))
    const revenuePerSalesperson = salespeople.size > 0 ? actualRevenue / salespeople.size : 0

    return {
      stageConversionRates,
      overallConversionRate,
      averageTransactionCycle,
      pipelineValue: pipelineMetrics.value,
      pipelineGrowth: pipelineMetrics.growth,
      totalCustomers: this.accounts.length,
      customerLifetimeValue,
      activityEfficiency,
      revenuePerSalesperson,
      renewalBusinessRatio,
      expectedRevenue,
      actualRevenue,
      collectionEfficiency,
      overduePayments
    }
  }

  // ===== 客戶價值矩陣分析 =====

  /**
   * 生成客戶價值矩陣 (分類格式)
   */
  getCustomerValueMatrixData(): CustomerValueMatrixData {
    const customerSegments: CustomerSegment[] = this.accounts.map(account => {
      const accountProjects = this.projects.filter(p => p.accountId === account.id)
      const totalValue = accountProjects.reduce((sum, p) => sum + (p.actualRevenue || p.expectedRevenue), 0)
      const totalOpportunity = accountProjects.reduce((sum, p) => sum + p.probability, 0) / Math.max(accountProjects.length, 1)
      
      let category: 'strategic' | 'development' | 'maintain' | 'monitor' = 'monitor'
      
      if (totalValue > 5000000 && totalOpportunity > 70) category = 'strategic'
      else if (totalValue <= 2000000 && totalOpportunity > 70) category = 'development'  
      else if (totalValue > 5000000 && totalOpportunity <= 70) category = 'maintain'
      
      return {
        account,
        totalValue,
        totalOpportunity,
        projectCount: accountProjects.length,
        category
      }
    })

    return {
      strategic: customerSegments.filter(s => s.category === 'strategic'),
      development: customerSegments.filter(s => s.category === 'development'),
      maintain: customerSegments.filter(s => s.category === 'maintain'),
      monitor: customerSegments.filter(s => s.category === 'monitor')
    }
  }

  /**
   * 生成圖表組件所需的 CustomerValueMatrix 陣列格式
   */
  getCustomerValueMatrix(): CustomerValueMatrix[] {
    return this.accounts.map(account => {
      const accountProjects = this.projects.filter(p => p.accountId === account.id)
      const totalValue = accountProjects.reduce((sum, p) => sum + (p.actualRevenue || p.expectedRevenue), 0)
      const totalOpportunity = accountProjects.reduce((sum, p) => sum + p.probability, 0) / Math.max(accountProjects.length, 1)
      
      let category: 'strategic' | 'development' | 'maintain' | 'monitor' = 'monitor'
      let recommendedAction = '定期關注市場動態'
      
      if (totalValue > 5000000 && totalOpportunity > 70) {
        category = 'strategic'
        recommendedAction = '重點投入資源，維持緊密關係'
      } else if (totalValue <= 2000000 && totalOpportunity > 70) {
        category = 'development'
        recommendedAction = '積極開發，提升交易價值'
      } else if (totalValue > 5000000 && totalOpportunity <= 70) {
        category = 'maintain'
        recommendedAction = '維護現有關係，尋找新機會'
      }
      
      return {
        accountId: account.id,
        companyName: account.companyName,
        totalValue,
        opportunityScore: totalOpportunity,
        category,
        recommendedAction
      }
    })
  }

  // ===== 業務效率分析 =====

  /**
   * 計算各業務人員的活動效率 (舊格式)
   */
  getActivityEfficiencyByPerson(): ActivityEfficiencyData[] {
    const salesPersonStats: Record<string, {
      hours: number
      revenue: number
      projects: Set<string>
      activities: number
    }> = {}

    // 統計每個業務人員的活動和成果
    this.activities.forEach(activity => {
      activity.salesPerson.forEach(person => {
        if (!salesPersonStats[person.id]) {
          salesPersonStats[person.id] = {
            hours: 0,
            revenue: 0,
            projects: new Set(),
            activities: 0
          }
        }
        
        salesPersonStats[person.id].hours += activity.timeSpent
        salesPersonStats[person.id].activities += 1
        
        if (activity.projectId) {
          salesPersonStats[person.id].projects.add(activity.projectId)
        }
      })
    })

    // 計算每個業務人員的收入
    this.projects.forEach(project => {
      project.responsibleSales.forEach(person => {
        if (salesPersonStats[person.id] && project.actualRevenue) {
          salesPersonStats[person.id].revenue += project.actualRevenue / project.responsibleSales.length
        }
      })
    })

    return Object.entries(salesPersonStats).map(([personId, stats]) => {
      const person = this.findPersonName(personId)
      const efficiency = stats.hours > 0 ? stats.revenue / stats.hours : 0
      
      return {
        salesPerson: person,
        totalHours: stats.hours,
        totalRevenue: stats.revenue,
        efficiency,
        projectsWon: stats.projects.size,
        activityCount: stats.activities
      }
    })
  }

  /**
   * 生成圖表組件所需的 ActivityEfficiencyMetrics 格式
   */
  getActivityEfficiencyMetrics(): ActivityEfficiencyMetrics[] {
    const salesPersonStats: Record<string, {
      hours: number
      revenue: number
      projects: Set<string>
      activities: number
      successfulProjects: number
    }> = {}

    // 統計每個業務人員的活動和成果
    this.activities.forEach(activity => {
      activity.salesPerson.forEach(person => {
        if (!salesPersonStats[person.id]) {
          salesPersonStats[person.id] = {
            hours: 0,
            revenue: 0,
            projects: new Set(),
            activities: 0,
            successfulProjects: 0
          }
        }
        
        salesPersonStats[person.id].hours += activity.timeSpent
        salesPersonStats[person.id].activities += 1
        
        if (activity.projectId) {
          salesPersonStats[person.id].projects.add(activity.projectId)
        }
      })
    })

    // 計算每個業務人員的收入和成功專案
    this.projects.forEach(project => {
      project.responsibleSales.forEach(person => {
        if (salesPersonStats[person.id]) {
          if (project.actualRevenue) {
            salesPersonStats[person.id].revenue += project.actualRevenue / project.responsibleSales.length
          }
          
          if (project.stage === ProjectStage.CONTRACT || project.stage === ProjectStage.PROJECT_COMPLETION) {
            salesPersonStats[person.id].successfulProjects += 1
          }
        }
      })
    })

    return Object.entries(salesPersonStats).map(([personId, stats]) => {
      const person = this.findPersonName(personId)
      const revenuePerHour = stats.hours > 0 ? stats.revenue / stats.hours : 0
      const conversionRate = stats.projects.size > 0 ? (stats.successfulProjects / stats.projects.size) * 100 : 0
      
      let efficiency: 'high' | 'medium' | 'low' = 'low'
      if (revenuePerHour > 50000) efficiency = 'high'
      else if (revenuePerHour > 20000) efficiency = 'medium'
      
      return {
        salesPerson: person,
        totalTimeSpent: stats.hours,
        totalRevenue: stats.revenue,
        revenuePerHour,
        activityCount: stats.activities,
        conversionRate,
        efficiency
      }
    })
  }

  // ===== 預測和風險分析 =====

  /**
   * 生成業務預測和風險指標
   */
  getPredictionMetrics(): PredictionMetrics {
    const pipelineMetrics = this.getPipelineMetrics()
    const riskFactors: RiskFactor[] = []

    // 逾期付款風險
    const overdueCount = this.getOverduePaymentsCount()
    if (overdueCount > 0) {
      riskFactors.push({
        type: 'overdue_payment',
        severity: overdueCount > 5 ? 'high' : overdueCount > 2 ? 'medium' : 'low',
        description: `${overdueCount} 筆付款逾期`,
        count: overdueCount
      })
    }

    // 停滯 Pipeline 風險
    const stalledProjects = this.projects.filter(p => {
      const lastActivity = this.activities
        .filter(a => a.projectId === p.id)
        .sort((a, b) => new Date(b.startDate.start).getTime() - new Date(a.startDate.start).getTime())[0]
      
      if (!lastActivity) return true
      
      const daysSinceLastActivity = Math.ceil(
        (Date.now() - new Date(lastActivity.startDate.start).getTime()) / (1000 * 60 * 60 * 24)
      )
      
      return daysSinceLastActivity > 30
    }).length

    if (stalledProjects > 0) {
      riskFactors.push({
        type: 'stalled_pipeline',
        severity: stalledProjects > 10 ? 'high' : stalledProjects > 5 ? 'medium' : 'low',
        description: `${stalledProjects} 個專案超過 30 天無活動`,
        count: stalledProjects
      })
    }

    // 低轉化率風險
    const overallConversion = this.getOverallConversionRate()
    if (overallConversion < 25) {
      riskFactors.push({
        type: 'low_conversion',
        severity: overallConversion < 15 ? 'high' : overallConversion < 20 ? 'medium' : 'low',
        description: `整體成交率 ${overallConversion.toFixed(1)}% 低於標準`,
        count: 1
      })
    }

    const collectionEfficiency = this.getCollectionEfficiency()
    const collectionRisk = 100 - collectionEfficiency

    return {
      expectedMonthlyRevenue: pipelineMetrics.value / 12, // 簡化預測
      pipelineForecast: pipelineMetrics.value * (1 + pipelineMetrics.growth / 100),
      riskFactors,
      collectionRisk
    }
  }

  // ===== 工具方法 =====

  private findPersonName(personId: string): string {
    // 在實際專案中尋找人員姓名
    for (const project of this.projects) {
      const person = project.responsibleSales.find(p => p.id === personId) || 
                    project.projectManager.find(p => p.id === personId)
      if (person) return person.name
    }
    
    // 在活動中尋找
    for (const activity of this.activities) {
      const person = activity.salesPerson.find(p => p.id === personId) ||
                    activity.participants?.find(p => p.id === personId)
      if (person) return person.name
    }
    
    return '未知人員'
  }
}