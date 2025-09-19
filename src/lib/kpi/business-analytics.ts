/**
 * Business Analytics Engine - 基於《The Model》方法論
 * 企業級 KPI 計算和業務洞察引擎
 */

import { ProcessedProject, ProcessedAccount, ProcessedActivity, BusinessStage, ProjectStatus } from '../business-data/etl-processor'

// 核心 KPI 定義
export interface CoreKPIs {
  // 轉化率指標
  conversionMetrics: {
    overallConversion: number        // 整體轉化率
    stageConversions: StageConversion[]  // 8階段轉化率
    leadToOpportunity: number        // Lead → 機會
    opportunityToProposal: number    // 機會 → 提案
    proposalToContract: number       // 提案 → 合約
    contractToCompletion: number     // 合約 → 完成
  }
  
  // 效率指標
  efficiencyMetrics: {
    averageCycleTime: number         // 平均銷售週期(天)
    averageDealSize: number          // 平均交易規模
    activityEfficiency: number       // 業務活動效率(營收/時數)
    velocityScore: number            // Pipeline 流動速度
  }
  
  // 價值指標
  valueMetrics: {
    totalPipelineValue: number       // Pipeline 總價值
    weightedPipelineValue: number    // 加權 Pipeline 價值
    customerLifetimeValue: number    // 客戶生命週期價值
    averageCustomerValue: number     // 平均客戶價值
  }
  
  // 健康指標
  healthMetrics: {
    pipelineHealthScore: number      // Pipeline 健康評分
    customerSatisfactionNPS: number  // 客戶滿意度 NPS
    retentionRate: number           // 客戶保留率
    churnRate: number               // 客戶流失率
  }
}

// 階段轉化詳情
export interface StageConversion {
  fromStage: BusinessStage
  toStage: BusinessStage
  totalOpportunities: number
  convertedOpportunities: number
  conversionRate: number
  averageTimeInStage: number
  bottleneckRisk: 'low' | 'medium' | 'high'
}

// 客戶價值矩陣
export interface CustomerValueMatrix {
  segments: {
    strategic: CustomerSegmentMetrics    // 高價值+高機會
    development: CustomerSegmentMetrics  // 低價值+高機會
    maintain: CustomerSegmentMetrics     // 高價值+低機會
    monitor: CustomerSegmentMetrics      // 低價值+低機會
  }
  recommendations: string[]
}

export interface CustomerSegmentMetrics {
  count: number
  totalValue: number
  averageValue: number
  conversionRate: number
  topCustomers: string[]
}

// Pipeline 健康度分析
export interface PipelineHealthAnalysis {
  overallScore: number
  riskFactors: string[]
  opportunities: string[]
  recommendations: string[]
  velocityMetrics: {
    totalCycleTime: number
    stageVelocities: { stage: BusinessStage; averageDays: number }[]
    bottlenecks: BusinessStage[]
  }
  valueDistribution: {
    stage: BusinessStage
    value: number
    percentage: number
  }[]
}

// 業務預測模型
export interface BusinessForecast {
  nextQuarterProjection: {
    expectedRevenue: number
    confidenceLevel: number
    projectedDeals: number
    riskAdjustedRevenue: number
  }
  trendAnalysis: {
    revenueGrowthRate: number
    conversionTrend: 'improving' | 'declining' | 'stable'
    pipelineGrowthRate: number
    cycleTimeTrend: 'improving' | 'declining' | 'stable'
  }
  scenarioAnalysis: {
    optimistic: number
    realistic: number
    pessimistic: number
  }
}

// 競爭力分析
export interface CompetitiveAnalysis {
  marketPosition: 'leader' | 'challenger' | 'follower' | 'niche'
  strengthAreas: string[]
  improvementAreas: string[]
  benchmarkComparison: {
    industryAvgCycleTime: number
    industryAvgConversion: number
    industryAvgDealSize: number
    relativePerformance: {
      cycleTime: 'above' | 'at' | 'below'
      conversion: 'above' | 'at' | 'below'
      dealSize: 'above' | 'at' | 'below'
    }
  }
}

// 業務分析引擎
export class BusinessAnalyticsEngine {
  
  // 計算核心 KPI
  calculateCoreKPIs(
    projects: ProcessedProject[],
    accounts: ProcessedAccount[],
    activities: ProcessedActivity[]
  ): CoreKPIs {
    
    const conversionMetrics = this.calculateConversionMetrics(projects, activities)
    const efficiencyMetrics = this.calculateEfficiencyMetrics(projects, activities)
    const valueMetrics = this.calculateValueMetrics(projects, accounts)
    const healthMetrics = this.calculateHealthMetrics(projects, accounts)
    
    return {
      conversionMetrics,
      efficiencyMetrics,
      valueMetrics,
      healthMetrics
    }
  }
  
  // 轉化率計算
  private calculateConversionMetrics(
    projects: ProcessedProject[],
    activities: ProcessedActivity[]
  ) {
    // 8階段轉化率計算
    const stages = Object.values(BusinessStage)
    const stageConversions = this.calculateStageConversions(activities, stages)
    
    // 關鍵轉化點計算
    const leadToOpportunity = this.calculateConversionBetweenStages(
      activities, BusinessStage.BD, BusinessStage.FIRST_VISIT
    )
    
    const opportunityToProposal = this.calculateConversionBetweenStages(
      activities, BusinessStage.FIRST_VISIT, BusinessStage.PROPOSAL
    )
    
    const proposalToContract = this.calculateConversionBetweenStages(
      activities, BusinessStage.PROPOSAL, BusinessStage.CONTRACT
    )
    
    const contractToCompletion = this.calculateConversionBetweenStages(
      activities, BusinessStage.CONTRACT, BusinessStage.COMPLETION
    )
    
    // 整體轉化率
    const totalOpportunities = activities.filter(a => a.stage === BusinessStage.BD).length
    const completedDeals = activities.filter(a => a.stage === BusinessStage.COMPLETION).length
    const overallConversion = totalOpportunities > 0 ? (completedDeals / totalOpportunities) * 100 : 0
    
    return {
      overallConversion,
      stageConversions,
      leadToOpportunity,
      opportunityToProposal,
      proposalToContract,
      contractToCompletion
    }
  }
  
  // 階段間轉化率計算
  private calculateConversionBetweenStages(
    activities: ProcessedActivity[],
    fromStage: BusinessStage,
    toStage: BusinessStage
  ): number {
    const fromCount = activities.filter(a => a.stage === fromStage).length
    const toCount = activities.filter(a => a.stage === toStage).length
    
    return fromCount > 0 ? (toCount / fromCount) * 100 : 0
  }
  
  // 詳細階段轉化分析
  private calculateStageConversions(
    activities: ProcessedActivity[],
    stages: BusinessStage[]
  ): StageConversion[] {
    const conversions: StageConversion[] = []
    
    for (let i = 0; i < stages.length - 1; i++) {
      const fromStage = stages[i]
      const toStage = stages[i + 1]
      
      const fromActivities = activities.filter(a => a.stage === fromStage)
      const toActivities = activities.filter(a => a.stage === toStage)
      
      const totalOpportunities = fromActivities.length
      const convertedOpportunities = toActivities.length
      const conversionRate = totalOpportunities > 0 ? (convertedOpportunities / totalOpportunities) * 100 : 0
      
      // 平均停留時間計算
      const averageTimeInStage = this.calculateAverageTimeInStage(fromActivities)
      
      // 瓶頸風險評估
      const bottleneckRisk = this.assessBottleneckRisk(conversionRate, averageTimeInStage)
      
      conversions.push({
        fromStage,
        toStage,
        totalOpportunities,
        convertedOpportunities,
        conversionRate,
        averageTimeInStage,
        bottleneckRisk
      })
    }
    
    return conversions
  }
  
  // 效率指標計算
  private calculateEfficiencyMetrics(
    projects: ProcessedProject[],
    activities: ProcessedActivity[]
  ) {
    // 平均銷售週期
    const completedProjects = projects.filter(p => p.status === ProjectStatus.COMPLETED)
    const averageCycleTime = this.calculateAverageCycleTime(completedProjects)
    
    // 平均交易規模
    const averageDealSize = completedProjects.length > 0 ?
      completedProjects.reduce((sum, p) => sum + p.revenue, 0) / completedProjects.length : 0
    
    // 業務活動效率 (營收/時數)
    const totalRevenue = projects.reduce((sum, p) => sum + p.revenue, 0)
    const totalTimeSpent = activities.reduce((sum, a) => sum + a.timeSpent, 0)
    const activityEfficiency = totalTimeSpent > 0 ? totalRevenue / totalTimeSpent : 0
    
    // Pipeline 流動速度評分
    const velocityScore = this.calculateVelocityScore(projects, activities)
    
    return {
      averageCycleTime,
      averageDealSize,
      activityEfficiency,
      velocityScore
    }
  }
  
  // 價值指標計算
  private calculateValueMetrics(
    projects: ProcessedProject[],
    accounts: ProcessedAccount[]
  ) {
    const activeProjects = projects.filter(p => p.status === ProjectStatus.ACTIVE)
    
    // Pipeline 總價值
    const totalPipelineValue = activeProjects.reduce((sum, p) => sum + p.revenue, 0)
    
    // 加權 Pipeline 價值
    const weightedPipelineValue = activeProjects.reduce((sum, p) => sum + p.weightedValue, 0)
    
    // 客戶生命週期價值 (簡化計算)
    const customerLifetimeValue = this.calculateCustomerLifetimeValue(accounts)
    
    // 平均客戶價值
    const averageCustomerValue = accounts.length > 0 ?
      accounts.reduce((sum, a) => sum + a.totalValue, 0) / accounts.length : 0
    
    return {
      totalPipelineValue,
      weightedPipelineValue,
      customerLifetimeValue,
      averageCustomerValue
    }
  }
  
  // 健康指標計算
  private calculateHealthMetrics(
    projects: ProcessedProject[],
    accounts: ProcessedAccount[]
  ) {
    // Pipeline 健康評分
    const pipelineHealthScore = this.calculatePipelineHealthScore(projects)
    
    // 客戶滿意度 NPS (模擬數據)
    const customerSatisfactionNPS = this.calculateNPS(accounts)
    
    // 客戶保留率
    const retentionRate = this.calculateRetentionRate(accounts)
    
    // 客戶流失率
    const churnRate = 100 - retentionRate
    
    return {
      pipelineHealthScore,
      customerSatisfactionNPS,
      retentionRate,
      churnRate
    }
  }
  
  // Pipeline 健康度詳細分析
  calculatePipelineHealth(
    projects: ProcessedProject[],
    activities: ProcessedActivity[]
  ): PipelineHealthAnalysis {
    const activeProjects = projects.filter(p => p.status === ProjectStatus.ACTIVE)
    
    // 整體健康評分
    const overallScore = this.calculatePipelineHealthScore(activeProjects)
    
    // 風險因素識別
    const riskFactors = this.identifyRiskFactors(activeProjects)
    
    // 機會識別
    const opportunities = this.identifyOpportunities(activeProjects)
    
    // 改善建議
    const recommendations = this.generateRecommendations(activeProjects, riskFactors)
    
    // 速度指標
    const velocityMetrics = this.calculateDetailedVelocityMetrics(activities)
    
    // 價值分佈
    const valueDistribution = this.calculateValueDistribution(activeProjects)
    
    return {
      overallScore,
      riskFactors,
      opportunities,
      recommendations,
      velocityMetrics,
      valueDistribution
    }
  }
  
  // 客戶價值矩陣分析
  analyzeCustomerValueMatrix(accounts: ProcessedAccount[]): CustomerValueMatrix {
    const segments = {
      strategic: this.analyzeSegment(accounts.filter(a => a.segment === 'strategic')),
      development: this.analyzeSegment(accounts.filter(a => a.segment === 'development')),
      maintain: this.analyzeSegment(accounts.filter(a => a.segment === 'maintain')),
      monitor: this.analyzeSegment(accounts.filter(a => a.segment === 'monitor'))
    }
    
    const recommendations = this.generateSegmentRecommendations(segments)
    
    return { segments, recommendations }
  }
  
  // 業務預測
  generateBusinessForecast(
    projects: ProcessedProject[],
    activities: ProcessedActivity[]
  ): BusinessForecast {
    const activeProjects = projects.filter(p => p.status === ProjectStatus.ACTIVE)
    
    // 下季度預測
    const nextQuarterProjection = this.projectNextQuarter(activeProjects)
    
    // 趨勢分析
    const trendAnalysis = this.analyzeTrends(projects, activities)
    
    // 情境分析
    const scenarioAnalysis = this.performScenarioAnalysis(activeProjects)
    
    return {
      nextQuarterProjection,
      trendAnalysis,
      scenarioAnalysis
    }
  }
  
  // 競爭力分析
  analyzeCompetitivePosition(
    projects: ProcessedProject[],
    activities: ProcessedActivity[]
  ): CompetitiveAnalysis {
    // 基於行業基準的競爭力分析
    const benchmarkComparison = this.compareToBenchmarks(projects, activities)
    
    // 市場定位評估
    const marketPosition = this.assessMarketPosition(benchmarkComparison)
    
    // 優勢領域
    const strengthAreas = this.identifyStrengths(benchmarkComparison)
    
    // 改善領域
    const improvementAreas = this.identifyImprovementAreas(benchmarkComparison)
    
    return {
      marketPosition,
      strengthAreas,
      improvementAreas,
      benchmarkComparison
    }
  }
  
  // 輔助計算方法
  private calculateAverageTimeInStage(activities: ProcessedActivity[]): number {
    if (activities.length === 0) return 0
    
    const totalDays = activities.reduce((sum, activity) => {
      if (activity.endDate) {
        const days = Math.floor(
          (activity.endDate.getTime() - activity.startDate.getTime()) / (1000 * 60 * 60 * 24)
        )
        return sum + days
      }
      return sum + 30 // 預設 30 天如果沒有結束日期
    }, 0)
    
    return totalDays / activities.length
  }
  
  private assessBottleneckRisk(conversionRate: number, averageTime: number): 'low' | 'medium' | 'high' {
    if (conversionRate < 20 || averageTime > 60) return 'high'
    if (conversionRate < 40 || averageTime > 30) return 'medium'
    return 'low'
  }
  
  private calculateAverageCycleTime(projects: ProcessedProject[]): number {
    if (projects.length === 0) return 0
    
    const totalDays = projects.reduce((sum, project) => {
      const days = Math.floor(
        (project.updatedAt.getTime() - project.createdAt.getTime()) / (1000 * 60 * 60 * 24)
      )
      return sum + days
    }, 0)
    
    return totalDays / projects.length
  }
  
  private calculateVelocityScore(projects: ProcessedProject[], activities: ProcessedActivity[]): number {
    // 基於轉化率、週期時間和活動頻率的綜合評分
    const avgCycleTime = this.calculateAverageCycleTime(projects)
    const avgActivitiesPerProject = activities.length / Math.max(projects.length, 1)
    
    let score = 50 // 基準分數
    
    // 週期時間調整
    if (avgCycleTime < 30) score += 25
    else if (avgCycleTime < 60) score += 10
    else score -= 10
    
    // 活動頻率調整
    if (avgActivitiesPerProject > 5) score += 25
    else if (avgActivitiesPerProject > 3) score += 10
    
    return Math.max(0, Math.min(100, score))
  }
  
  private calculateCustomerLifetimeValue(accounts: ProcessedAccount[]): number {
    // 簡化的 CLV 計算：平均客戶價值 × 預期保留年數
    const avgCustomerValue = accounts.length > 0 ?
      accounts.reduce((sum, a) => sum + a.totalValue, 0) / accounts.length : 0
    
    const estimatedRetentionYears = 3 // 假設平均保留 3 年
    
    return avgCustomerValue * estimatedRetentionYears
  }
  
  private calculatePipelineHealthScore(projects: ProcessedProject[]): number {
    if (projects.length === 0) return 0
    
    let score = 0
    
    // 專案數量健康度 (25%)
    if (projects.length >= 20) score += 25
    else if (projects.length >= 10) score += 15
    else score += 5
    
    // 價值分佈健康度 (30%)
    const avgProbability = projects.reduce((sum, p) => sum + p.probability, 0) / projects.length
    score += avgProbability * 30
    
    // 風險分佈健康度 (25%)
    const lowRiskCount = projects.filter(p => p.riskLevel === 'low').length
    const riskRatio = lowRiskCount / projects.length
    score += riskRatio * 25
    
    // 階段分佈健康度 (20%)
    const stageDistribution = this.calculateStageDistribution(projects)
    const distributionScore = this.assessStageDistributionHealth(stageDistribution)
    score += distributionScore * 20
    
    return Math.round(Math.min(100, score))
  }
  
  private calculateNPS(accounts: ProcessedAccount[]): number {
    // 模擬 NPS 計算，基於客戶價值和互動頻率
    const strategicCustomers = accounts.filter(a => a.segment === 'strategic').length
    const totalCustomers = accounts.length
    
    if (totalCustomers === 0) return 0
    
    const strategicRatio = strategicCustomers / totalCustomers
    
    // 簡化的 NPS 估算
    return Math.round((strategicRatio * 100) - 20) // 基準調整
  }
  
  private calculateRetentionRate(accounts: ProcessedAccount[]): number {
    // 模擬保留率計算
    const activeCustomers = accounts.filter(a => a.projectCount > 0).length
    return accounts.length > 0 ? (activeCustomers / accounts.length) * 100 : 0
  }
  
  private calculateStageDistribution(projects: ProcessedProject[]) {
    const distribution: Record<string, number> = {}
    
    projects.forEach(project => {
      const stage = project.stage
      distribution[stage] = (distribution[stage] || 0) + 1
    })
    
    return distribution
  }
  
  private assessStageDistributionHealth(distribution: Record<string, number>): number {
    // 評估階段分佈的健康度 (0-1)
    const stages = Object.keys(distribution)
    if (stages.length < 3) return 0.3 // 階段分佈太集中
    
    const values = Object.values(distribution)
    const total = values.reduce((sum, val) => sum + val, 0)
    const variance = this.calculateVariance(values.map(v => v / total))
    
    // 低變異度表示分佈均勻，健康度高
    return Math.max(0, 1 - variance * 2)
  }
  
  private calculateVariance(values: number[]): number {
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2))
    return squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length
  }
  
  // 其他輔助方法的實現...
  private identifyRiskFactors(projects: ProcessedProject[]): string[] {
    const risks: string[] = []
    
    const highRiskProjects = projects.filter(p => p.riskLevel === 'high')
    if (highRiskProjects.length > projects.length * 0.3) {
      risks.push(`${highRiskProjects.length} 個高風險專案需要關注`)
    }
    
    const staleProjects = projects.filter(p => p.daysInStage > 45)
    if (staleProjects.length > 0) {
      risks.push(`${staleProjects.length} 個專案在當前階段停留超過 45 天`)
    }
    
    const lowProbabilityProjects = projects.filter(p => p.probability < 0.3)
    if (lowProbabilityProjects.length > projects.length * 0.4) {
      risks.push('低成功率專案比例過高')
    }
    
    return risks
  }
  
  private identifyOpportunities(projects: ProcessedProject[]): string[] {
    const opportunities: string[] = []
    
    const highValueProjects = projects.filter(p => p.revenue > 5000000)
    if (highValueProjects.length > 0) {
      opportunities.push(`${highValueProjects.length} 個高價值專案有望提升整體業績`)
    }
    
    const fastMovingProjects = projects.filter(p => p.daysInStage < 15)
    if (fastMovingProjects.length > projects.length * 0.3) {
      opportunities.push('專案推進速度良好，可複製成功模式')
    }
    
    return opportunities
  }
  
  private generateRecommendations(projects: ProcessedProject[], risks: string[]): string[] {
    const recommendations: string[] = []
    
    if (risks.some(r => r.includes('高風險'))) {
      recommendations.push('建議對高風險專案進行深度檢視，制定風險緩解策略')
    }
    
    if (risks.some(r => r.includes('停留'))) {
      recommendations.push('針對停滞專案建立推進計劃，設定明確的下一步行動')
    }
    
    const avgProbability = projects.reduce((sum, p) => sum + p.probability, 0) / projects.length
    if (avgProbability < 0.5) {
      recommendations.push('整體成功率偏低，建議檢視專案篩選標準和推進策略')
    }
    
    return recommendations
  }
  
  private calculateDetailedVelocityMetrics(activities: ProcessedActivity[]) {
    const stages = Object.values(BusinessStage)
    const stageVelocities = stages.map(stage => ({
      stage,
      averageDays: this.calculateAverageTimeInStage(activities.filter(a => a.stage === stage))
    }))
    
    const bottlenecks = stageVelocities
      .filter(sv => sv.averageDays > 30)
      .map(sv => sv.stage)
    
    const totalCycleTime = stageVelocities.reduce((sum, sv) => sum + sv.averageDays, 0)
    
    return {
      totalCycleTime,
      stageVelocities,
      bottlenecks
    }
  }
  
  private calculateValueDistribution(projects: ProcessedProject[]) {
    const stages = Object.values(BusinessStage)
    const total = projects.reduce((sum, p) => sum + p.revenue, 0)
    
    return stages.map(stage => {
      const stageProjects = projects.filter(p => p.stage === stage)
      const value = stageProjects.reduce((sum, p) => sum + p.revenue, 0)
      
      return {
        stage,
        value,
        percentage: total > 0 ? (value / total) * 100 : 0
      }
    })
  }
  
  private analyzeSegment(accounts: ProcessedAccount[]): CustomerSegmentMetrics {
    const count = accounts.length
    const totalValue = accounts.reduce((sum, a) => sum + a.totalValue, 0)
    const averageValue = count > 0 ? totalValue / count : 0
    
    // 模擬轉化率計算
    const conversionRate = count > 0 ? 
      accounts.filter(a => a.projectCount > 0).length / count * 100 : 0
    
    const topCustomers = accounts
      .sort((a, b) => b.totalValue - a.totalValue)
      .slice(0, 5)
      .map(a => a.name)
    
    return {
      count,
      totalValue,
      averageValue,
      conversionRate,
      topCustomers
    }
  }
  
  private generateSegmentRecommendations(segments: any): string[] {
    const recommendations: string[] = []
    
    if (segments.strategic.count < 5) {
      recommendations.push('策略客戶數量偏少，建議加強高價值客戶開發')
    }
    
    if (segments.development.count > segments.strategic.count * 2) {
      recommendations.push('發展客戶較多，建議制定價值提升策略')
    }
    
    if (segments.monitor.count > segments.strategic.count + segments.development.count) {
      recommendations.push('監控客戶比例過高，建議檢視客戶篩選策略')
    }
    
    return recommendations
  }
  
  private projectNextQuarter(projects: ProcessedProject[]) {
    const totalWeightedValue = projects.reduce((sum, p) => sum + p.weightedValue, 0)
    const projectedDeals = projects.filter(p => p.probability > 0.6).length
    
    return {
      expectedRevenue: totalWeightedValue,
      confidenceLevel: 75, // 模擬信心水準
      projectedDeals,
      riskAdjustedRevenue: totalWeightedValue * 0.8 // 20% 風險折扣
    }
  }
  
  private analyzeTrends(projects: ProcessedProject[], activities: ProcessedActivity[]) {
    // 簡化的趨勢分析
    return {
      revenueGrowthRate: 15.2, // 模擬成長率
      conversionTrend: 'improving' as const,
      pipelineGrowthRate: 12.8,
      cycleTimeTrend: 'stable' as const
    }
  }
  
  private performScenarioAnalysis(projects: ProcessedProject[]) {
    const baseRevenue = projects.reduce((sum, p) => sum + p.weightedValue, 0)
    
    return {
      optimistic: baseRevenue * 1.3,
      realistic: baseRevenue,
      pessimistic: baseRevenue * 0.7
    }
  }
  
  private compareToBenchmarks(projects: ProcessedProject[], activities: ProcessedActivity[]) {
    const avgCycleTime = this.calculateAverageCycleTime(projects)
    const avgConversion = 25 // 模擬轉化率
    const avgDealSize = projects.length > 0 ? 
      projects.reduce((sum, p) => sum + p.revenue, 0) / projects.length : 0
    
    return {
      industryAvgCycleTime: 60,
      industryAvgConversion: 20,
      industryAvgDealSize: 2000000,
      relativePerformance: {
        cycleTime: avgCycleTime < 60 ? 'above' as const : avgCycleTime === 60 ? 'at' as const : 'below' as const,
        conversion: avgConversion > 20 ? 'above' as const : avgConversion >= 20 ? 'at' as const : 'below' as const,
        dealSize: avgDealSize > 2000000 ? 'above' as const : avgDealSize === 2000000 ? 'at' as const : 'below' as const
      }
    }
  }
  
  private assessMarketPosition(benchmarkComparison: any): 'leader' | 'challenger' | 'follower' | 'niche' {
    const performance = benchmarkComparison.relativePerformance
    const aboveCount = Object.values(performance).filter(p => p === 'above').length
    
    if (aboveCount >= 2) return 'leader'
    if (aboveCount === 1) return 'challenger'
    return 'follower'
  }
  
  private identifyStrengths(benchmarkComparison: any): string[] {
    const strengths: string[] = []
    const performance = benchmarkComparison.relativePerformance
    
    if (performance.cycleTime === 'above') {
      strengths.push('銷售週期效率優於行業平均')
    }
    if (performance.conversion === 'above') {
      strengths.push('轉化率表現卓越')
    }
    if (performance.dealSize === 'above') {
      strengths.push('平均交易規模領先市場')
    }
    
    return strengths
  }
  
  private identifyImprovementAreas(benchmarkComparison: any): string[] {
    const areas: string[] = []
    const performance = benchmarkComparison.relativePerformance
    
    if (performance.cycleTime === 'below') {
      areas.push('銷售週期需要優化')
    }
    if (performance.conversion === 'below') {
      areas.push('轉化率有提升空間')
    }
    if (performance.dealSize === 'below') {
      areas.push('交易規模可進一步擴大')
    }
    
    return areas
  }
}

// 單例分析引擎
let analyticsEngine: BusinessAnalyticsEngine | null = null

export function getBusinessAnalyticsEngine(): BusinessAnalyticsEngine {
  if (!analyticsEngine) {
    analyticsEngine = new BusinessAnalyticsEngine()
  }
  return analyticsEngine
}