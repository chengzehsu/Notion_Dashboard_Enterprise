/**
 * 企業級 KPI 計算引擎
 * 實現《The Model》方法論的核心業務指標計算邏輯
 */

import {
  Project,
  Account,
  Activity,
  Payment,
  ProjectStage,
  ProjectStatus,
  StageConversionMetrics,
  CustomerValueMatrix,
  ActivityEfficiencyMetrics,
  PipelineHealthMetrics,
  BusinessDataSummary
} from './business-data-models';
import { PerformanceMonitor } from './performance';

export class BusinessKPICalculator {
  private performanceMonitor = PerformanceMonitor.getInstance();

  // ===== 效能監控輔助方法 =====
  private measureSync<T>(name: string, fn: () => T): T {
    const start = performance.now();
    try {
      const result = fn();
      this.performanceMonitor.recordMetric(name, performance.now() - start);
      return result;
    } catch (error) {
      this.performanceMonitor.recordMetric(`${name}_error`, performance.now() - start);
      throw error;
    }
  }

  // ===== 8階段轉化率分析 =====

  /**
   * 計算完整的 8階段轉化漏斗分析
   */
  calculateStageConversion(projects: Project[], activities: Activity[]): StageConversionMetrics[] {
    return this.measureSync('calculate_stage_conversion', () => {
      const stages = Object.values(ProjectStage);
      const stageOrder = {
        [ProjectStage.BD_DEVELOPMENT]: 1,
        [ProjectStage.INITIAL_VISIT]: 2,
        [ProjectStage.SITE_SURVEY]: 3,
        [ProjectStage.PROPOSAL]: 4,
        [ProjectStage.QUOTATION]: 5,
        [ProjectStage.NEGOTIATION]: 6,
        [ProjectStage.CONTRACT]: 7,
        [ProjectStage.PROJECT_COMPLETION]: 8,
      };

      return stages.map((stage, index) => {
        const stageProjects = projects.filter(p => p.stage === stage);
        const stageActivities = activities.filter(a => a.stage === stage);
        
        // 計算該階段總價值
        const totalValue = stageProjects.reduce((sum, p) => sum + (p.expectedRevenue || 0), 0);
        
        // 計算轉化率（到下一階段的比率）
        let conversionRate = 0;
        if (index < stages.length - 1) {
          const nextStage = stages[index + 1];
          const nextStageProjects = projects.filter(p => p.stage === nextStage);
          conversionRate = stageProjects.length > 0 ? (nextStageProjects.length / stageProjects.length) * 100 : 0;
        } else {
          // 最後階段的轉化率是完成率
          const completedProjects = stageProjects.filter(p => p.status === ProjectStatus.COMPLETED);
          conversionRate = stageProjects.length > 0 ? (completedProjects.length / stageProjects.length) * 100 : 0;
        }

        // 計算平均停留時間
        const avgStayDuration = this.calculateAverageStayDuration(stageActivities);
        
        // 計算流失率
        const dropoutProjects = projects.filter(p => 
          p.stage === stage && p.status === ProjectStatus.CANCELLED
        );
        const dropoutRate = stageProjects.length > 0 ? (dropoutProjects.length / stageProjects.length) * 100 : 0;

        // 階段健康度評估
        const stageHealth = this.assessStageHealth(conversionRate, avgStayDuration, dropoutRate);

        return {
          stage,
          stageOrder: stageOrder[stage],
          projectCount: stageProjects.length,
          totalValue,
          conversionRate,
          avgStayDuration,
          dropoutRate,
          stageHealth
        };
      }).sort((a, b) => a.stageOrder - b.stageOrder);
    });
  }

  /**
   * 計算整體 Pipeline 轉化率
   */
  calculateOverallConversionRate(projects: Project[]): {
    leadToOpportunity: number;
    opportunityToProposal: number;
    proposalToContract: number;
    contractToCompletion: number;
    overallConversion: number;
  } {
    return this.measureSync('calculate_overall_conversion', () => {
      const totalLeads = projects.length;
      const opportunities = projects.filter(p => 
        [ProjectStage.INITIAL_VISIT, ProjectStage.SITE_SURVEY, 
         ProjectStage.PROPOSAL, ProjectStage.QUOTATION, 
         ProjectStage.NEGOTIATION, ProjectStage.CONTRACT, 
         ProjectStage.PROJECT_COMPLETION].includes(p.stage)
      ).length;
      const proposals = projects.filter(p => 
        [ProjectStage.PROPOSAL, ProjectStage.QUOTATION, 
         ProjectStage.NEGOTIATION, ProjectStage.CONTRACT, 
         ProjectStage.PROJECT_COMPLETION].includes(p.stage)
      ).length;
      const contracts = projects.filter(p => 
        [ProjectStage.CONTRACT, ProjectStage.PROJECT_COMPLETION].includes(p.stage)
      ).length;
      const completed = projects.filter(p => p.stage === ProjectStage.PROJECT_COMPLETION).length;

      return {
        leadToOpportunity: totalLeads > 0 ? (opportunities / totalLeads) * 100 : 0,
        opportunityToProposal: opportunities > 0 ? (proposals / opportunities) * 100 : 0,
        proposalToContract: proposals > 0 ? (contracts / proposals) * 100 : 0,
        contractToCompletion: contracts > 0 ? (completed / contracts) * 100 : 0,
        overallConversion: totalLeads > 0 ? (completed / totalLeads) * 100 : 0,
      };
    });
  }

  // ===== 客戶價值分析 =====

  /**
   * 客戶價值矩陣分類
   */
  categorizeCustomers(accounts: Account[], projects: Project[]): CustomerValueMatrix[] {
    return this.measureSync('categorize_customers', () => {
      return accounts.map(account => {
        const accountProjects = projects.filter(p => p.accountId === account.id);
        
        // 計算總價值（歷史 + 潛在）
        const historicalValue = accountProjects
          .filter(p => p.status === ProjectStatus.COMPLETED)
          .reduce((sum, p) => sum + (p.actualRevenue || 0), 0);
        
        const potentialValue = accountProjects
          .filter(p => p.status === ProjectStatus.ACTIVE)
          .reduce((sum, p) => sum + (p.expectedRevenue || 0) * (p.probability / 100), 0);
        
        const totalValue = historicalValue + potentialValue;
        
        // 計算機會評分
        const opportunityScore = this.calculateOpportunityScore(account, accountProjects);
        
        // 客戶分類
        const category = this.classifyCustomer(totalValue, opportunityScore);
        
        // 建議行動
        const recommendedAction = this.getRecommendedAction(category, account, accountProjects);

        return {
          accountId: account.id,
          companyName: account.companyName,
          totalValue,
          opportunityScore,
          category,
          recommendedAction
        };
      }).sort((a, b) => b.totalValue - a.totalValue);
    });
  }

  /**
   * 計算客戶生命週期價值 (CLV)
   */
  calculateCustomerLifetimeValue(account: Account, projects: Project[]): {
    historicalRevenue: number;
    averageProjectValue: number;
    projectFrequency: number;
    predictedFutureValue: number;
    totalCLV: number;
    riskAdjustedCLV: number;
  } {
    return this.measureSync('calculate_clv', () => {
      const completedProjects = projects.filter(p => 
        p.accountId === account.id && p.status === ProjectStatus.COMPLETED
      );
      
      const historicalRevenue = completedProjects.reduce((sum, p) => sum + (p.actualRevenue || 0), 0);
      const averageProjectValue = completedProjects.length > 0 ? historicalRevenue / completedProjects.length : 0;
      
      // 計算專案頻率（每年）
      const firstProject = completedProjects.sort((a, b) => 
        new Date(a.created_time).getTime() - new Date(b.created_time).getTime()
      )[0];
      
      const yearsSinceFirst = firstProject ? 
        (Date.now() - new Date(firstProject.created_time).getTime()) / (1000 * 60 * 60 * 24 * 365) : 1;
      
      const projectFrequency = yearsSinceFirst > 0 ? completedProjects.length / yearsSinceFirst : 0;
      
      // 預測未來價值（基於歷史模式和客戶規模）
      const growthMultiplier = this.getCustomerGrowthMultiplier(account);
      const predictedFutureValue = averageProjectValue * projectFrequency * 3 * growthMultiplier; // 3年預測
      
      const totalCLV = historicalRevenue + predictedFutureValue;
      
      // 風險調整
      const riskFactor = this.getCustomerRiskFactor(account, projects);
      const riskAdjustedCLV = totalCLV * (1 - riskFactor);

      return {
        historicalRevenue,
        averageProjectValue,
        projectFrequency,
        predictedFutureValue,
        totalCLV,
        riskAdjustedCLV
      };
    });
  }

  // ===== 業務活動效率分析 =====

  /**
   * 計算業務人員活動效率
   */
  calculateActivityEfficiency(activities: Activity[], projects: Project[]): ActivityEfficiencyMetrics[] {
    return this.measureSync('calculate_activity_efficiency', () => {
      // 按業務人員分組
      const salesPersonMap = new Map<string, {
        activities: Activity[];
        projects: Set<string>;
        totalTimeSpent: number;
        totalRevenue: number;
      }>();

      activities.forEach(activity => {
        activity.salesPerson?.forEach(person => {
          if (!salesPersonMap.has(person.id)) {
            salesPersonMap.set(person.id, {
              activities: [],
              projects: new Set(),
              totalTimeSpent: 0,
              totalRevenue: 0
            });
          }
          
          const personData = salesPersonMap.get(person.id)!;
          personData.activities.push(activity);
          personData.projects.add(activity.projectId);
          personData.totalTimeSpent += activity.timeSpent || 0;
        });
      });

      // 計算每位業務的收入
      salesPersonMap.forEach((personData, personId) => {
        personData.projects.forEach(projectId => {
          const project = projects.find(p => p.id === projectId);
          if (project && project.status === ProjectStatus.COMPLETED) {
            personData.totalRevenue += project.actualRevenue || 0;
          }
        });
      });

      return Array.from(salesPersonMap.entries()).map(([personId, data]) => {
        const revenuePerHour = data.totalTimeSpent > 0 ? data.totalRevenue / data.totalTimeSpent : 0;
        const activityCount = data.activities.length;
        
        // 計算轉化率
        const completedProjects = Array.from(data.projects).filter(projectId => {
          const project = projects.find(p => p.id === projectId);
          return project && project.status === ProjectStatus.COMPLETED;
        });
        const conversionRate = data.projects.size > 0 ? 
          (completedProjects.length / data.projects.size) * 100 : 0;

        // 效率評級
        const efficiency = this.classifyEfficiency(revenuePerHour, conversionRate);

        // 取得業務人員姓名
        const salesPerson = data.activities[0]?.salesPerson?.find(p => p.id === personId)?.name || `User-${personId.slice(0, 8)}`;

        return {
          salesPerson,
          totalTimeSpent: data.totalTimeSpent,
          totalRevenue: data.totalRevenue,
          revenuePerHour,
          activityCount,
          conversionRate,
          efficiency
        };
      }).sort((a, b) => b.revenuePerHour - a.revenuePerHour);
    });
  }

  /**
   * 分析活動類型效果
   */
  analyzeActivityTypeEffectiveness(activities: Activity[], projects: Project[]): {
    [stage in ProjectStage]?: {
      totalActivities: number;
      averageTimeSpent: number;
      successRate: number;
      averageRevenue: number;
      efficiency: number;
    }
  } {
    return this.measureSync('analyze_activity_effectiveness', () => {
      const stageStats: any = {};

      Object.values(ProjectStage).forEach(stage => {
        const stageActivities = activities.filter(a => a.stage === stage);
        const stageProjectIds = new Set(stageActivities.map(a => a.projectId));
        
        const successfulProjects = Array.from(stageProjectIds).filter(projectId => {
          const project = projects.find(p => p.id === projectId);
          return project && project.status === ProjectStatus.COMPLETED;
        });

        const totalRevenue = successfulProjects.reduce((sum, projectId) => {
          const project = projects.find(p => p.id === projectId);
          return sum + (project?.actualRevenue || 0);
        }, 0);

        const totalTimeSpent = stageActivities.reduce((sum, a) => sum + (a.timeSpent || 0), 0);
        const averageTimeSpent = stageActivities.length > 0 ? totalTimeSpent / stageActivities.length : 0;
        const successRate = stageProjectIds.size > 0 ? (successfulProjects.length / stageProjectIds.size) * 100 : 0;
        const averageRevenue = successfulProjects.length > 0 ? totalRevenue / successfulProjects.length : 0;
        const efficiency = totalTimeSpent > 0 ? totalRevenue / totalTimeSpent : 0;

        stageStats[stage] = {
          totalActivities: stageActivities.length,
          averageTimeSpent,
          successRate,
          averageRevenue,
          efficiency
        };
      });

      return stageStats;
    });
  }

  // ===== Pipeline 健康度分析 =====

  /**
   * 計算 Pipeline 健康度指標
   */
  calculatePipelineHealth(projects: Project[], activities: Activity[]): PipelineHealthMetrics {
    return this.measureSync('calculate_pipeline_health', () => {
      const activeProjects = projects.filter(p => p.status === ProjectStatus.ACTIVE);
      
      // 計算 Pipeline 價值
      const totalPipelineValue = activeProjects.reduce((sum, p) => sum + (p.expectedRevenue || 0), 0);
      const weightedPipelineValue = activeProjects.reduce((sum, p) => 
        sum + (p.expectedRevenue || 0) * (p.probability / 100), 0
      );
      
      // 計算平均交易規模
      const averageDealSize = activeProjects.length > 0 ? totalPipelineValue / activeProjects.length : 0;
      
      // 計算速度指標
      const velocityMetrics = this.calculateVelocityMetrics(activities, projects);
      
      // 健康評分計算
      const healthScore = this.calculateHealthScore(activeProjects, velocityMetrics);
      
      // 風險因素識別
      const riskFactors = this.identifyRiskFactors(activeProjects, velocityMetrics);
      
      // 改善建議
      const recommendations = this.generateRecommendations(activeProjects, velocityMetrics, riskFactors);

      return {
        totalPipelineValue,
        weightedPipelineValue,
        averageDealSize,
        velocityMetrics,
        healthScore,
        riskFactors,
        recommendations
      };
    });
  }

  /**
   * Pipeline 趨勢分析
   */
  analyzePipelineTrends(projects: Project[], months: number = 12): {
    monthlyPipelineValue: Array<{ month: string; value: number; count: number }>;
    growthRate: number;
    seasonalPattern: string[];
    forecast: Array<{ month: string; predictedValue: number }>;
  } {
    return this.measureSync('analyze_pipeline_trends', () => {
      const now = new Date();
      const monthlyData: { [key: string]: { value: number; count: number } } = {};

      // 生成過去 N 個月的資料
      for (let i = months - 1; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        monthlyData[monthKey] = { value: 0, count: 0 };
      }

      // 計算每月 Pipeline 價值
      projects.forEach(project => {
        const createdDate = new Date(project.created_time);
        const monthKey = `${createdDate.getFullYear()}-${String(createdDate.getMonth() + 1).padStart(2, '0')}`;
        
        if (monthlyData[monthKey]) {
          monthlyData[monthKey].value += project.expectedRevenue || 0;
          monthlyData[monthKey].count += 1;
        }
      });

      const monthlyPipelineValue = Object.entries(monthlyData).map(([month, data]) => ({
        month,
        value: data.value,
        count: data.count
      }));

      // 計算成長率
      const recentValues = monthlyPipelineValue.slice(-3).map(m => m.value);
      const earlierValues = monthlyPipelineValue.slice(-6, -3).map(m => m.value);
      const recentAvg = recentValues.reduce((sum, v) => sum + v, 0) / recentValues.length;
      const earlierAvg = earlierValues.reduce((sum, v) => sum + v, 0) / earlierValues.length;
      const growthRate = earlierAvg > 0 ? ((recentAvg - earlierAvg) / earlierAvg) * 100 : 0;

      // 季節性模式分析
      const seasonalPattern = this.identifySeasonalPattern(monthlyPipelineValue);
      
      // 預測未來 3 個月
      const forecast = this.generateForecast(monthlyPipelineValue, 3);

      return {
        monthlyPipelineValue,
        growthRate,
        seasonalPattern,
        forecast
      };
    });
  }

  // ===== 私有方法 - 計算輔助函數 =====

  private calculateAverageStayDuration(activities: Activity[]): number {
    const durations = activities
      .filter(a => a.actualEndDate && a.startDate)
      .map(a => {
        const start = new Date(a.startDate.start);
        const end = new Date(a.actualEndDate!.start);
        return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      });

    return durations.length > 0 ? durations.reduce((sum, d) => sum + d, 0) / durations.length : 0;
  }

  private assessStageHealth(conversionRate: number, avgDuration: number, dropoutRate: number): 'healthy' | 'warning' | 'critical' {
    if (conversionRate < 20 || dropoutRate > 30 || avgDuration > 60) {
      return 'critical';
    }
    if (conversionRate < 40 || dropoutRate > 15 || avgDuration > 30) {
      return 'warning';
    }
    return 'healthy';
  }

  private calculateOpportunityScore(account: Account, projects: Project[]): number {
    let score = 0;
    
    // 公司規模評分 (0-30分)
    if (account.annualRevenue > 100000000) score += 30; // 1億以上
    else if (account.annualRevenue > 50000000) score += 25; // 5000萬以上
    else if (account.annualRevenue > 10000000) score += 20; // 1000萬以上
    else score += 10;

    // 決策影響力 (0-20分)
    if (account.decisionInfluence === '高') score += 20;
    else if (account.decisionInfluence === '中') score += 15;
    else score += 10;

    // 專案成功歷史 (0-25分)
    const completedProjects = projects.filter(p => p.status === ProjectStatus.COMPLETED);
    if (completedProjects.length > 3) score += 25;
    else if (completedProjects.length > 1) score += 20;
    else if (completedProjects.length > 0) score += 15;
    else score += 5;

    // 戰略價值 (0-25分)
    score += (account.strategicValue / 10) * 25;

    return Math.min(Math.round(score), 100);
  }

  private classifyCustomer(totalValue: number, opportunityScore: number): 'strategic' | 'development' | 'maintain' | 'monitor' {
    const highValue = totalValue > 5000000; // 500萬以上
    const highOpportunity = opportunityScore > 70;

    if (highValue && highOpportunity) return 'strategic';
    if (!highValue && highOpportunity) return 'development';
    if (highValue && !highOpportunity) return 'maintain';
    return 'monitor';
  }

  private getRecommendedAction(category: string, _account: Account, _projects: Project[]): string {
    switch (category) {
      case 'strategic':
        return '重點投資，指派最佳業務團隊，優先資源配置';
      case 'development':
        return '積極開發，提升關係層級，尋找更多機會點';
      case 'maintain':
        return '維持關係，定期接觸，注意競爭對手動態';
      case 'monitor':
        return '基本維護，關注變化，評估是否值得投入';
      default:
        return '需要進一步評估';
    }
  }

  private getCustomerGrowthMultiplier(account: Account): number {
    // 基於產業和公司成長潛力的倍數
    let multiplier = 1.0;
    
    if (account.growthPotential > 8) multiplier += 0.5;
    else if (account.growthPotential > 6) multiplier += 0.3;
    else if (account.growthPotential < 4) multiplier -= 0.2;
    
    // 產業成長性加成
    const growthIndustries = ['科技業', '醫療業', '金融業'];
    if (growthIndustries.includes(account.industry)) {
      multiplier += 0.2;
    }
    
    return Math.max(multiplier, 0.5);
  }

  private getCustomerRiskFactor(account: Account, projects: Project[]): number {
    let riskFactor = 0.1; // 基礎風險 10%
    
    // 專案失敗歷史
    const failedProjects = projects.filter(p => p.status === ProjectStatus.CANCELLED);
    const totalProjects = projects.length;
    if (totalProjects > 0) {
      riskFactor += (failedProjects.length / totalProjects) * 0.3;
    }
    
    // 決策影響力低增加風險
    if (account.decisionInfluence === '低') riskFactor += 0.2;
    
    // 關係強度評估
    if (account.strategicValue < 5) riskFactor += 0.15;
    
    return Math.min(riskFactor, 0.8); // 最大風險 80%
  }

  private classifyEfficiency(revenuePerHour: number, conversionRate: number): 'high' | 'medium' | 'low' {
    if (revenuePerHour > 20000 && conversionRate > 30) return 'high';
    if (revenuePerHour > 10000 && conversionRate > 20) return 'medium';
    return 'low';
  }

  private calculateVelocityMetrics(activities: Activity[], projects: Project[]): {
    avgTimePerStage: { [stage in ProjectStage]: number };
    totalCycleTime: number;
    fastestDeal: number;
    slowestDeal: number;
  } {
    const stageData: any = {};
    Object.values(ProjectStage).forEach(stage => {
      const stageActivities = activities.filter(a => a.stage === stage);
      const avgTime = this.calculateAverageStayDuration(stageActivities);
      stageData[stage] = avgTime;
    });

    // 計算完整週期時間
    const completedProjects = projects.filter(p => 
      p.status === ProjectStatus.COMPLETED && p.actualCloseDate
    );
    
    const cycleTimes = completedProjects.map(p => {
      const start = new Date(p.created_time);
      const end = new Date(p.actualCloseDate!.start);
      return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    });

    return {
      avgTimePerStage: stageData,
      totalCycleTime: cycleTimes.length > 0 ? cycleTimes.reduce((sum, t) => sum + t, 0) / cycleTimes.length : 0,
      fastestDeal: cycleTimes.length > 0 ? Math.min(...cycleTimes) : 0,
      slowestDeal: cycleTimes.length > 0 ? Math.max(...cycleTimes) : 0
    };
  }

  private calculateHealthScore(projects: Project[], velocityMetrics: any): number {
    let score = 100;

    // Pipeline 分佈評分
    const stageDistribution = this.getStageDistribution(projects);
    if (stageDistribution[ProjectStage.BD_DEVELOPMENT] > 0.5) score -= 20; // 太多早期階段
    if (stageDistribution[ProjectStage.CONTRACT] < 0.1) score -= 15; // 成交階段太少

    // 速度評分
    if (velocityMetrics.totalCycleTime > 120) score -= 15; // 週期過長
    if (velocityMetrics.totalCycleTime > 180) score -= 15; // 週期太長

    // 價值分佈評分
    const avgProbability = projects.reduce((sum, p) => sum + p.probability, 0) / projects.length;
    if (avgProbability < 30) score -= 10; // 平均成功率低

    return Math.max(score, 0);
  }

  private getStageDistribution(projects: Project[]): { [stage in ProjectStage]: number } {
    const distribution: any = {};
    Object.values(ProjectStage).forEach(stage => {
      distribution[stage] = projects.filter(p => p.stage === stage).length / projects.length;
    });
    return distribution;
  }

  private identifyRiskFactors(projects: Project[], velocityMetrics: any): string[] {
    const risks: string[] = [];

    if (velocityMetrics.totalCycleTime > 120) {
      risks.push('平均成交週期過長（>120天）');
    }

    const stageDistribution = this.getStageDistribution(projects);
    if (stageDistribution[ProjectStage.BD_DEVELOPMENT] > 0.4) {
      risks.push('Pipeline 前端比例過高，缺乏成熟商機');
    }

    if (stageDistribution[ProjectStage.CONTRACT] < 0.05) {
      risks.push('即將成交的項目過少，短期收入風險高');
    }

    const avgProbability = projects.reduce((sum, p) => sum + p.probability, 0) / projects.length;
    if (avgProbability < 25) {
      risks.push('整體項目成功率偏低（<25%）');
    }

    return risks;
  }

  private generateRecommendations(_projects: Project[], _velocityMetrics: any, risks: string[]): string[] {
    const recommendations: string[] = [];

    if (risks.includes('平均成交週期過長（>120天）')) {
      recommendations.push('優化銷售流程，設定各階段時間上限，加強客戶需求確認');
    }

    if (risks.includes('Pipeline 前端比例過高，缺乏成熟商機')) {
      recommendations.push('加強Lead品質篩選，重點投入高潛力項目，提升轉化效率');
    }

    if (risks.includes('即將成交的項目過少，短期收入風險高')) {
      recommendations.push('緊急加強成交階段項目追蹤，必要時投入高階主管資源');
    }

    return recommendations;
  }

  private identifySeasonalPattern(monthlyData: any[]): string[] {
    // 簡化的季節性分析
    const patterns: string[] = [];
    
    // 分析季度表現
    const quarters = [
      { name: 'Q1', months: [1, 2, 3] },
      { name: 'Q2', months: [4, 5, 6] },
      { name: 'Q3', months: [7, 8, 9] },
      { name: 'Q4', months: [10, 11, 12] }
    ];

    quarters.forEach(quarter => {
      const quarterData = monthlyData.filter(m => {
        const month = parseInt(m.month.split('-')[1]);
        return quarter.months.includes(month);
      });
      
      const avgValue = quarterData.reduce((sum, m) => sum + m.value, 0) / quarterData.length;
      const overallAvg = monthlyData.reduce((sum, m) => sum + m.value, 0) / monthlyData.length;
      
      if (avgValue > overallAvg * 1.2) {
        patterns.push(`${quarter.name} 為業績高峰期`);
      } else if (avgValue < overallAvg * 0.8) {
        patterns.push(`${quarter.name} 為業績低谷期`);
      }
    });

    return patterns;
  }

  private generateForecast(historicalData: any[], months: number): Array<{ month: string; predictedValue: number }> {
    // 簡單的線性回歸預測
    const values = historicalData.map(d => d.value);
    const n = values.length;
    
    let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
    values.forEach((y, x) => {
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumXX += x * x;
    });

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    const forecast: Array<{ month: string; predictedValue: number }> = [];
    const lastMonth = new Date(historicalData[historicalData.length - 1].month + '-01');
    
    for (let i = 1; i <= months; i++) {
      const nextMonth = new Date(lastMonth.getFullYear(), lastMonth.getMonth() + i, 1);
      const monthKey = `${nextMonth.getFullYear()}-${String(nextMonth.getMonth() + 1).padStart(2, '0')}`;
      const predictedValue = Math.max(slope * (n + i - 1) + intercept, 0);
      
      forecast.push({
        month: monthKey,
        predictedValue: Math.round(predictedValue)
      });
    }

    return forecast;
  }

  // ===== 綜合業務報告 =====

  /**
   * 生成完整的業務數據摘要
   */
  generateBusinessSummary(
    projects: Project[], 
    accounts: Account[], 
    activities: Activity[], 
    payments: Payment[]
  ): BusinessDataSummary {
    return this.measureSync('generate_business_summary', () => {
      const projectsByStage: { [stage in ProjectStage]?: number } = {};
      Object.values(ProjectStage).forEach(stage => {
        projectsByStage[stage] = projects.filter(p => p.stage === stage).length;
      });

      const accountsByIndustry: { [industry in string]?: number } = {};
      accounts.forEach(account => {
        accountsByIndustry[account.industry] = (accountsByIndustry[account.industry] || 0) + 1;
      });

      const activitiesByStage: { [stage in ProjectStage]?: number } = {};
      Object.values(ProjectStage).forEach(stage => {
        activitiesByStage[stage] = activities.filter(a => a.stage === stage).length;
      });

      return {
        projects: {
          total: projects.length,
          byStage: projectsByStage as any,
          totalValue: projects.reduce((sum, p) => sum + (p.expectedRevenue || 0), 0)
        },
        accounts: {
          total: accounts.length,
          byIndustry: accountsByIndustry as any,
          avgRevenue: accounts.reduce((sum, a) => sum + a.annualRevenue, 0) / accounts.length
        },
        activities: {
          total: activities.length,
          totalTimeSpent: activities.reduce((sum, a) => sum + (a.timeSpent || 0), 0),
          byStage: activitiesByStage as any
        },
        payments: {
          total: payments.length,
          totalInvoiced: payments.reduce((sum, p) => sum + p.invoiceAmount, 0),
          totalReceived: payments.reduce((sum, p) => sum + p.receivedAmount, 0),
          overdue: payments.filter(p => p.overdueDays && p.overdueDays > 0).length
        }
      };
    });
  }
}

// 單例模式
export const businessKPICalculator = new BusinessKPICalculator();