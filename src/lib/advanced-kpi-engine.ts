/**
 * Advanced KPI Engine with Predictive Analytics
 * Enterprise-grade business intelligence system
 */

import { ProcessedNotionData } from './unified-notion-service';

// Enhanced data types for advanced analytics
export interface BusinessMetrics {
  // Core KPIs
  totalRevenue: number;
  projectedRevenue: number;
  conversionRate: number;
  averageDealSize: number;
  salesCycleLength: number;
  customerAcquisitionCost: number;
  customerLifetimeValue: number;
  
  // Predictive metrics
  forecastAccuracy: number;
  trendDirection: 'up' | 'down' | 'stable';
  seasonalityFactor: number;
  riskScore: number;
  opportunityScore: number;
  
  // Efficiency metrics
  salesEfficiency: number;
  marketingROI: number;
  teamProductivity: number;
  processEfficiency: number;
}

export interface PredictiveInsights {
  nextQuarterRevenue: {
    predicted: number;
    confidence: number;
    range: { min: number; max: number };
  };
  customerChurnRisk: {
    highRisk: string[];
    mediumRisk: string[];
    lowRisk: string[];
  };
  marketOpportunities: {
    segments: Array<{
      name: string;
      potential: number;
      effort: number;
      priority: 'high' | 'medium' | 'low';
    }>;
  };
  resourceOptimization: {
    recommendations: string[];
    impactScore: number;
  };
}

export interface StageConversionAnalysis {
  stage: string;
  currentRate: number;
  benchmarkRate: number;
  improvement: number;
  bottleneck: boolean;
  recommendations: string[];
  timeSpent: number;
  efficiency: number;
}

export interface CustomerSegmentation {
  strategic: CustomerSegment;    // High Value + High Opportunity
  development: CustomerSegment;  // High Opportunity + Lower Value
  maintenance: CustomerSegment;  // High Value + Lower Opportunity
  monitor: CustomerSegment;      // Lower Value + Lower Opportunity
}

export interface CustomerSegment {
  count: number;
  totalValue: number;
  averageValue: number;
  conversionRate: number;
  customers: Array<{
    id: string;
    name: string;
    value: number;
    opportunity: number;
    lastActivity: string;
    riskLevel: 'low' | 'medium' | 'high';
  }>;
}

class AdvancedKPIEngine {
  private static instance: AdvancedKPIEngine;
  
  static getInstance(): AdvancedKPIEngine {
    if (!AdvancedKPIEngine.instance) {
      AdvancedKPIEngine.instance = new AdvancedKPIEngine();
    }
    return AdvancedKPIEngine.instance;
  }

  /**
   * Calculate comprehensive business metrics
   */
  calculateBusinessMetrics(data: {
    projects: ProcessedNotionData[];
    accounts: ProcessedNotionData[];
    activities: ProcessedNotionData[];
    contacts: ProcessedNotionData[];
    payments: ProcessedNotionData[];
  }): BusinessMetrics {
    const { projects, accounts, activities, payments } = data;

    // Calculate core revenue metrics
    const totalRevenue = this.calculateTotalRevenue(projects);
    const projectedRevenue = this.calculateProjectedRevenue(projects);
    const conversionRate = this.calculateOverallConversionRate(projects, activities);
    const averageDealSize = this.calculateAverageDealSize(projects);
    const salesCycleLength = this.calculateSalesCycleLength(activities, projects);
    
    // Calculate customer metrics
    const customerAcquisitionCost = this.calculateCAC(activities, projects);
    const customerLifetimeValue = this.calculateCLV(accounts, projects);
    
    // Calculate efficiency metrics
    const salesEfficiency = this.calculateSalesEfficiency(activities, projects);
    const teamProductivity = this.calculateTeamProductivity(activities);
    
    // Predictive analytics
    const { trendDirection, seasonalityFactor } = this.analyzeTrends(projects);
    const riskScore = this.calculateRiskScore(projects, activities);
    const opportunityScore = this.calculateOpportunityScore(projects, accounts);
    
    return {
      totalRevenue,
      projectedRevenue,
      conversionRate,
      averageDealSize,
      salesCycleLength,
      customerAcquisitionCost,
      customerLifetimeValue,
      forecastAccuracy: this.calculateForecastAccuracy(projects),
      trendDirection,
      seasonalityFactor,
      riskScore,
      opportunityScore,
      salesEfficiency,
      marketingROI: this.calculateMarketingROI(projects, activities),
      teamProductivity,
      processEfficiency: this.calculateProcessEfficiency(activities),
    };
  }

  /**
   * Generate predictive insights using advanced analytics
   */
  generatePredictiveInsights(data: {
    projects: ProcessedNotionData[];
    accounts: ProcessedNotionData[];
    activities: ProcessedNotionData[];
  }): PredictiveInsights {
    const { projects, accounts, activities } = data;

    return {
      nextQuarterRevenue: this.predictNextQuarterRevenue(projects),
      customerChurnRisk: this.assessCustomerChurnRisk(accounts, activities),
      marketOpportunities: this.identifyMarketOpportunities(projects, accounts),
      resourceOptimization: this.optimizeResources(activities, projects),
    };
  }

  /**
   * Analyze 8-stage conversion funnel with deep insights
   */
  analyzeStageConversion(activities: ProcessedNotionData[]): StageConversionAnalysis[] {
    const stages = [
      'BD/開發', '初次拜訪', '場勘', '提案',
      '報價', '議價', '簽約', '結案'
    ];

    const benchmarks = {
      'BD/開發': 0.6,
      '初次拜訪': 0.7,
      '場勘': 0.8,
      '提案': 0.6,
      '報價': 0.7,
      '議價': 0.8,
      '簽約': 0.9,
      '結案': 0.95,
    };

    return stages.map((stage, index) => {
      const stageActivities = activities.filter(a => a.properties.業務階段 === stage);
      const nextStage = stages[index + 1];
      const nextStageActivities = nextStage 
        ? activities.filter(a => a.properties.業務階段 === nextStage)
        : stageActivities;

      const currentRate = stageActivities.length > 0 
        ? nextStageActivities.length / stageActivities.length 
        : 0;
      const benchmarkRate = benchmarks[stage as keyof typeof benchmarks] || 0.7;
      const improvement = (benchmarkRate - currentRate) * 100;
      const bottleneck = currentRate < benchmarkRate * 0.8;

      // Calculate time spent in stage
      const timeSpent = this.calculateAverageTimeInStage(stageActivities);
      const efficiency = this.calculateStageEfficiency(stageActivities, timeSpent);

      return {
        stage,
        currentRate: Math.round(currentRate * 100) / 100,
        benchmarkRate,
        improvement: Math.round(improvement),
        bottleneck,
        recommendations: this.generateStageRecommendations(stage, currentRate, benchmarkRate),
        timeSpent,
        efficiency,
      };
    });
  }

  /**
   * Advanced customer segmentation using value and opportunity matrix
   */
  segmentCustomers(accounts: ProcessedNotionData[], projects: ProcessedNotionData[]): CustomerSegmentation {
    const customerData = accounts.map(account => {
      const customerProjects = projects.filter(p => p.properties.關聯客戶?.[0] === account.id);
      const totalValue = customerProjects.reduce((sum, p) => sum + (p.properties.實際收入 || 0), 0);
      const avgOpportunity = customerProjects.length > 0
        ? customerProjects.reduce((sum, p) => sum + (p.properties.成案率 || 0), 0) / customerProjects.length
        : 0;
      
      return {
        id: account.id,
        name: account.properties.客戶名稱 || 'Unknown',
        value: totalValue,
        opportunity: avgOpportunity,
        lastActivity: this.getLastActivityDate(account.id, projects),
        riskLevel: this.assessCustomerRisk(account, customerProjects),
      };
    });

    // Define thresholds
    const valueThreshold = this.calculatePercentile(customerData.map(c => c.value), 75);
    const opportunityThreshold = 50; // 50% opportunity threshold

    const segments = {
      strategic: customerData.filter(c => c.value >= valueThreshold && c.opportunity >= opportunityThreshold),
      development: customerData.filter(c => c.value < valueThreshold && c.opportunity >= opportunityThreshold),
      maintenance: customerData.filter(c => c.value >= valueThreshold && c.opportunity < opportunityThreshold),
      monitor: customerData.filter(c => c.value < valueThreshold && c.opportunity < opportunityThreshold),
    };

    return {
      strategic: this.createSegmentSummary(segments.strategic),
      development: this.createSegmentSummary(segments.development),
      maintenance: this.createSegmentSummary(segments.maintenance),
      monitor: this.createSegmentSummary(segments.monitor),
    };
  }

  // Private helper methods
  private calculateTotalRevenue(projects: ProcessedNotionData[]): number {
    return projects.reduce((sum, project) => {
      return sum + (project.properties.實際收入 || 0);
    }, 0);
  }

  private calculateProjectedRevenue(projects: ProcessedNotionData[]): number {
    return projects.reduce((sum, project) => {
      const expectedRevenue = project.properties.營收規模 || 0;
      const probability = (project.properties.成案率 || 0) / 100;
      return sum + (expectedRevenue * probability);
    }, 0);
  }

  private calculateOverallConversionRate(projects: ProcessedNotionData[], activities: ProcessedNotionData[]): number {
    const totalProjects = projects.length;
    const closedProjects = projects.filter(p => 
      p.properties.業務階段 === '結案' || p.properties.實際收入 > 0
    ).length;
    
    return totalProjects > 0 ? closedProjects / totalProjects : 0;
  }

  private calculateAverageDealSize(projects: ProcessedNotionData[]): number {
    const closedDeals = projects.filter(p => p.properties.實際收入 > 0);
    if (closedDeals.length === 0) return 0;
    
    const totalRevenue = closedDeals.reduce((sum, p) => sum + p.properties.實際收入, 0);
    return totalRevenue / closedDeals.length;
  }

  private calculateSalesCycleLength(activities: ProcessedNotionData[], projects: ProcessedNotionData[]): number {
    const completedProjects = projects.filter(p => p.properties.實際收入 > 0);
    
    const cycleLengths = completedProjects.map(project => {
      const projectActivities = activities.filter(a => a.properties.關聯專案?.[0] === project.id);
      if (projectActivities.length === 0) return 0;
      
      const startDate = new Date(Math.min(...projectActivities.map(a => new Date(a.properties.開始日期 || a.created_time).getTime())));
      const endDate = new Date(Math.max(...projectActivities.map(a => new Date(a.properties.實際結束日期 || a.last_edited_time).getTime())));
      
      return Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    }).filter(length => length > 0);
    
    return cycleLengths.length > 0 
      ? cycleLengths.reduce((sum, length) => sum + length, 0) / cycleLengths.length 
      : 0;
  }

  private calculateCAC(activities: ProcessedNotionData[], projects: ProcessedNotionData[]): number {
    const totalActivityCost = activities.reduce((sum, activity) => {
      const hours = activity.properties.花費時數 || 0;
      const hourlyRate = 1000; // Assumed hourly rate
      return sum + (hours * hourlyRate);
    }, 0);
    
    const newCustomers = projects.filter(p => p.properties.來源?.includes('新客戶')).length;
    
    return newCustomers > 0 ? totalActivityCost / newCustomers : 0;
  }

  private calculateCLV(accounts: ProcessedNotionData[], projects: ProcessedNotionData[]): number {
    const customerValues = accounts.map(account => {
      const customerProjects = projects.filter(p => p.properties.關聯客戶?.[0] === account.id);
      const totalValue = customerProjects.reduce((sum, p) => sum + (p.properties.實際收入 || 0), 0);
      const projectCount = customerProjects.length;
      const avgProjectValue = projectCount > 0 ? totalValue / projectCount : 0;
      
      // Estimate customer lifespan (simplified)
      const estimatedLifespan = 3; // years
      const projectsPerYear = Math.max(1, projectCount / estimatedLifespan);
      
      return avgProjectValue * projectsPerYear * estimatedLifespan;
    }).filter(value => value > 0);
    
    return customerValues.length > 0 
      ? customerValues.reduce((sum, value) => sum + value, 0) / customerValues.length 
      : 0;
  }

  private calculateSalesEfficiency(activities: ProcessedNotionData[], projects: ProcessedNotionData[]): number {
    const totalHours = activities.reduce((sum, a) => sum + (a.properties.花費時數 || 0), 0);
    const totalRevenue = projects.reduce((sum, p) => sum + (p.properties.實際收入 || 0), 0);
    
    return totalHours > 0 ? totalRevenue / totalHours : 0;
  }

  private calculateTeamProductivity(activities: ProcessedNotionData[]): number {
    const teamActivities = activities.reduce((acc, activity) => {
      const person = activity.properties.責任業務?.[0]?.name || 'Unknown';
      if (!acc[person]) {
        acc[person] = { activities: 0, hours: 0 };
      }
      acc[person].activities++;
      acc[person].hours += activity.properties.花費時數 || 0;
      return acc;
    }, {} as Record<string, { activities: number; hours: number }>);
    
    const productivityScores = Object.values(teamActivities).map(team => 
      team.hours > 0 ? team.activities / team.hours : 0
    );
    
    return productivityScores.length > 0 
      ? productivityScores.reduce((sum, score) => sum + score, 0) / productivityScores.length 
      : 0;
  }

  private analyzeTrends(projects: ProcessedNotionData[]): { trendDirection: 'up' | 'down' | 'stable'; seasonalityFactor: number } {
    // Simplified trend analysis
    const recentProjects = projects.filter(p => {
      const projectDate = new Date(p.created_time);
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
      return projectDate >= threeMonthsAgo;
    });
    
    const olderProjects = projects.filter(p => {
      const projectDate = new Date(p.created_time);
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
      return projectDate >= sixMonthsAgo && projectDate < threeMonthsAgo;
    });
    
    const recentRevenue = recentProjects.reduce((sum, p) => sum + (p.properties.實際收入 || 0), 0);
    const olderRevenue = olderProjects.reduce((sum, p) => sum + (p.properties.實際收入 || 0), 0);
    
    let trendDirection: 'up' | 'down' | 'stable' = 'stable';
    if (recentRevenue > olderRevenue * 1.1) {
      trendDirection = 'up';
    } else if (recentRevenue < olderRevenue * 0.9) {
      trendDirection = 'down';
    }
    
    return {
      trendDirection,
      seasonalityFactor: 1.0, // Simplified
    };
  }

  private calculateRiskScore(projects: ProcessedNotionData[], activities: ProcessedNotionData[]): number {
    let riskFactors = 0;
    
    // Risk factor 1: Low conversion rate
    const conversionRate = this.calculateOverallConversionRate(projects, activities);
    if (conversionRate < 0.2) riskFactors += 0.3;
    
    // Risk factor 2: Long sales cycles
    const avgCycle = this.calculateSalesCycleLength(activities, projects);
    if (avgCycle > 90) riskFactors += 0.2;
    
    // Risk factor 3: Low activity levels
    const recentActivities = activities.filter(a => {
      const activityDate = new Date(a.created_time);
      const oneMonthAgo = new Date();
      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
      return activityDate >= oneMonthAgo;
    });
    if (recentActivities.length < activities.length * 0.3) riskFactors += 0.2;
    
    return Math.min(1, riskFactors);
  }

  private calculateOpportunityScore(projects: ProcessedNotionData[], accounts: ProcessedNotionData[]): number {
    let opportunityFactors = 0;
    
    // Opportunity factor 1: High-value prospects
    const highValueProjects = projects.filter(p => (p.properties.營收規模 || 0) > 1000000);
    if (highValueProjects.length > projects.length * 0.2) opportunityFactors += 0.3;
    
    // Opportunity factor 2: Large accounts
    const largeAccounts = accounts.filter(a => (a.properties.年營收 || 0) > 10000000);
    if (largeAccounts.length > accounts.length * 0.1) opportunityFactors += 0.3;
    
    // Opportunity factor 3: Growth potential
    const growthProjects = projects.filter(p => (p.properties.成案率 || 0) > 70);
    if (growthProjects.length > projects.length * 0.3) opportunityFactors += 0.4;
    
    return Math.min(1, opportunityFactors);
  }

  private predictNextQuarterRevenue(projects: ProcessedNotionData[]): { predicted: number; confidence: number; range: { min: number; max: number } } {
    const currentQuarterRevenue = this.calculateTotalRevenue(projects);
    const projected = this.calculateProjectedRevenue(projects);
    
    // Simple prediction model
    const predicted = (currentQuarterRevenue + projected) / 2;
    const confidence = 0.75; // Simplified confidence
    const variance = predicted * 0.2;
    
    return {
      predicted,
      confidence,
      range: {
        min: predicted - variance,
        max: predicted + variance,
      },
    };
  }

  private assessCustomerChurnRisk(accounts: ProcessedNotionData[], activities: ProcessedNotionData[]): { highRisk: string[]; mediumRisk: string[]; lowRisk: string[] } {
    const riskAssessment = accounts.map(account => {
      const recentActivities = activities.filter(a => {
        const activityDate = new Date(a.created_time);
        const twoMonthsAgo = new Date();
        twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);
        return a.properties.關聯客戶?.[0] === account.id && activityDate >= twoMonthsAgo;
      });
      
      let riskLevel: 'high' | 'medium' | 'low' = 'low';
      if (recentActivities.length === 0) {
        riskLevel = 'high';
      } else if (recentActivities.length < 3) {
        riskLevel = 'medium';
      }
      
      return {
        name: account.properties.客戶名稱 || 'Unknown',
        risk: riskLevel,
      };
    });
    
    return {
      highRisk: riskAssessment.filter(r => r.risk === 'high').map(r => r.name),
      mediumRisk: riskAssessment.filter(r => r.risk === 'medium').map(r => r.name),
      lowRisk: riskAssessment.filter(r => r.risk === 'low').map(r => r.name),
    };
  }

  private identifyMarketOpportunities(projects: ProcessedNotionData[], accounts: ProcessedNotionData[]): { segments: Array<{ name: string; potential: number; effort: number; priority: 'high' | 'medium' | 'low' }> } {
    // Simplified market opportunity analysis
    const industries = accounts.reduce((acc, account) => {
      const industry = account.properties.產業 || 'Unknown';
      if (!acc[industry]) {
        acc[industry] = { count: 0, totalValue: 0 };
      }
      acc[industry].count++;
      
      const accountProjects = projects.filter(p => p.properties.關聯客戶?.[0] === account.id);
      acc[industry].totalValue += accountProjects.reduce((sum, p) => sum + (p.properties.實際收入 || 0), 0);
      
      return acc;
    }, {} as Record<string, { count: number; totalValue: number }>);
    
    const segments = Object.entries(industries).map(([name, data]) => {
      const potential = data.totalValue / data.count; // Average value per customer
      const effort = data.count < 5 ? 1 : data.count < 15 ? 0.7 : 0.4; // Lower effort for established segments
      
      let priority: 'high' | 'medium' | 'low' = 'low';
      if (potential > 500000 && effort > 0.6) priority = 'high';
      else if (potential > 200000 || effort > 0.5) priority = 'medium';
      
      return { name, potential, effort, priority };
    });
    
    return { segments };
  }

  private optimizeResources(activities: ProcessedNotionData[], projects: ProcessedNotionData[]): { recommendations: string[]; impactScore: number } {
    const recommendations: string[] = [];
    let impactScore = 0;
    
    // Analyze efficiency by stage
    const stageEfficiency = this.analyzeStageConversion(activities);
    const bottlenecks = stageEfficiency.filter(s => s.bottleneck);
    
    if (bottlenecks.length > 0) {
      recommendations.push(`Focus on improving ${bottlenecks[0].stage} stage (${bottlenecks[0].improvement}% below benchmark)`);
      impactScore += 0.3;
    }
    
    // Analyze team productivity
    const teamProductivity = this.calculateTeamProductivity(activities);
    if (teamProductivity < 0.5) {
      recommendations.push('Consider additional training or tools to improve team productivity');
      impactScore += 0.2;
    }
    
    // Analyze high-value opportunities
    const highValueProjects = projects.filter(p => (p.properties.營收規模 || 0) > 1000000 && (p.properties.成案率 || 0) > 50);
    if (highValueProjects.length > 0) {
      recommendations.push(`Prioritize ${highValueProjects.length} high-value, high-probability opportunities`);
      impactScore += 0.4;
    }
    
    return { recommendations, impactScore };
  }

  // Additional helper methods
  private calculateForecastAccuracy(projects: ProcessedNotionData[]): number {
    // Simplified forecast accuracy calculation
    return 0.85; // 85% accuracy placeholder
  }

  private calculateMarketingROI(projects: ProcessedNotionData[], activities: ProcessedNotionData[]): number {
    // Simplified marketing ROI calculation
    const totalRevenue = this.calculateTotalRevenue(projects);
    const marketingCost = activities.length * 1000; // Simplified cost calculation
    return marketingCost > 0 ? totalRevenue / marketingCost : 0;
  }

  private calculateProcessEfficiency(activities: ProcessedNotionData[]): number {
    // Simplified process efficiency calculation
    const completedActivities = activities.filter(a => a.properties.實際結束日期);
    return activities.length > 0 ? completedActivities.length / activities.length : 0;
  }

  private calculatePercentile(values: number[], percentile: number): number {
    const sorted = values.sort((a, b) => a - b);
    const index = Math.ceil((percentile / 100) * sorted.length) - 1;
    return sorted[index] || 0;
  }

  private createSegmentSummary(customers: Array<{ id: string; name: string; value: number; opportunity: number; lastActivity: string; riskLevel: 'low' | 'medium' | 'high' }>): CustomerSegment {
    return {
      count: customers.length,
      totalValue: customers.reduce((sum, c) => sum + c.value, 0),
      averageValue: customers.length > 0 ? customers.reduce((sum, c) => sum + c.value, 0) / customers.length : 0,
      conversionRate: customers.length > 0 ? customers.reduce((sum, c) => sum + c.opportunity, 0) / customers.length / 100 : 0,
      customers,
    };
  }

  private getLastActivityDate(accountId: string, projects: ProcessedNotionData[]): string {
    const accountProjects = projects.filter(p => p.properties.關聯客戶?.[0] === accountId);
    if (accountProjects.length === 0) return 'No activity';
    
    const latestActivity = accountProjects.reduce((latest, project) => {
      const projectDate = new Date(project.last_edited_time);
      return projectDate > latest ? projectDate : latest;
    }, new Date(0));
    
    return latestActivity.toISOString().split('T')[0];
  }

  private assessCustomerRisk(account: ProcessedNotionData, projects: ProcessedNotionData[]): 'low' | 'medium' | 'high' {
    if (projects.length === 0) return 'high';
    
    const recentProjects = projects.filter(p => {
      const projectDate = new Date(p.created_time);
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
      return projectDate >= threeMonthsAgo;
    });
    
    if (recentProjects.length === 0) return 'high';
    if (recentProjects.length < 2) return 'medium';
    return 'low';
  }

  private generateStageRecommendations(stage: string, currentRate: number, benchmarkRate: number): string[] {
    const recommendations: string[] = [];
    
    if (currentRate < benchmarkRate * 0.8) {
      switch (stage) {
        case 'BD/開發':
          recommendations.push('Improve lead qualification criteria');
          recommendations.push('Enhance prospecting techniques');
          break;
        case '初次拜訪':
          recommendations.push('Better preparation for first meetings');
          recommendations.push('Focus on discovery questions');
          break;
        case '提案':
          recommendations.push('Customize proposals to client needs');
          recommendations.push('Include clear value propositions');
          break;
        case '議價':
          recommendations.push('Improve negotiation skills training');
          recommendations.push('Develop flexible pricing strategies');
          break;
        default:
          recommendations.push('Review and optimize process');
      }
    }
    
    return recommendations;
  }

  private calculateAverageTimeInStage(activities: ProcessedNotionData[]): number {
    if (activities.length === 0) return 0;
    
    const durations = activities.map(activity => {
      const startDate = new Date(activity.properties.開始日期 || activity.created_time);
      const endDate = new Date(activity.properties.實際結束日期 || activity.last_edited_time);
      return Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    }).filter(duration => duration > 0);
    
    return durations.length > 0 
      ? durations.reduce((sum, duration) => sum + duration, 0) / durations.length 
      : 0;
  }

  private calculateStageEfficiency(activities: ProcessedNotionData[], timeSpent: number): number {
    if (activities.length === 0 || timeSpent === 0) return 0;
    
    const completedActivities = activities.filter(a => a.properties.實際結束日期);
    const completionRate = completedActivities.length / activities.length;
    const timeEfficiency = Math.max(0, 1 - (timeSpent / 30)); // 30 days as benchmark
    
    return (completionRate + timeEfficiency) / 2;
  }
}

export const advancedKPIEngine = AdvancedKPIEngine.getInstance();