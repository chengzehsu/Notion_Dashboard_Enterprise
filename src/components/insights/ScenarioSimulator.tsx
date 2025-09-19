/**
 * 業務情境模擬器
 * 「如果...會怎樣」的智能預測工具
 */

'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { TeslaMotion } from '@/components/animations/TeslaAnimationEngine';
import { useAccessibility } from '@/components/accessibility/TeslaAccessibilityProvider';
import { 
  Calculator, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Users, 
  DollarSign,
  Zap,
  BarChart3,
  ArrowRight,
  PlayCircle,
  RotateCcw
} from 'lucide-react';

interface BaselineMetrics {
  totalRevenue: number;
  conversionRate: number;
  averageDealSize: number;
  salesCycleLength: number;
  customerCount: number;
  activityEfficiency: number;
}

interface ScenarioParameter {
  id: string;
  name: string;
  description: string;
  currentValue: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  icon: React.ReactNode;
}

interface ScenarioResult {
  parameter: string;
  change: number;
  newRevenue: number;
  revenueImpact: number;
  customerImpact: number;
  efficiencyImpact: number;
  confidence: number;
}

interface ScenarioSimulatorProps {
  baseline: BaselineMetrics;
  className?: string;
}

export function ScenarioSimulator({ baseline, className = '' }: ScenarioSimulatorProps) {
  const { preferences, announceToScreenReader } = useAccessibility();
  const [selectedScenarios, setSelectedScenarios] = useState<Record<string, number>>({});
  const [results, setResults] = useState<ScenarioResult[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);

  // 情境參數定義
  const scenarioParameters: ScenarioParameter[] = [
    {
      id: 'conversionRate',
      name: '轉化率提升',
      description: '提升銷售轉化率',
      currentValue: baseline.conversionRate * 100,
      min: baseline.conversionRate * 50,
      max: baseline.conversionRate * 200,
      step: 1,
      unit: '%',
      icon: <Target className="w-4 h-4" />
    },
    {
      id: 'averageDealSize',
      name: '平均交易規模',
      description: '提升單筆交易價值',
      currentValue: baseline.averageDealSize,
      min: baseline.averageDealSize * 0.8,
      max: baseline.averageDealSize * 1.5,
      step: 10000,
      unit: '元',
      icon: <DollarSign className="w-4 h-4" />
    },
    {
      id: 'salesCycleLength',
      name: '銷售週期',
      description: '縮短成交時間',
      currentValue: baseline.salesCycleLength,
      min: baseline.salesCycleLength * 0.5,
      max: baseline.salesCycleLength * 1.2,
      step: 5,
      unit: '天',
      icon: <Zap className="w-4 h-4" />
    },
    {
      id: 'activityEfficiency',
      name: '活動效率',
      description: '提升業務活動效率',
      currentValue: baseline.activityEfficiency * 100,
      min: baseline.activityEfficiency * 50,
      max: baseline.activityEfficiency * 150,
      step: 5,
      unit: '%',
      icon: <BarChart3 className="w-4 h-4" />
    },
    {
      id: 'newCustomers',
      name: '新客戶獲取',
      description: '增加新客戶數量',
      currentValue: 0,
      min: 0,
      max: baseline.customerCount * 0.5,
      step: 1,
      unit: '位',
      icon: <Users className="w-4 h-4" />
    }
  ];

  // 智能影響計算引擎
  const calculateImpact = (parameterId: string, newValue: number): ScenarioResult => {
    const parameter = scenarioParameters.find(p => p.id === parameterId)!;
    const changePercent = ((newValue - parameter.currentValue) / parameter.currentValue) * 100;
    
    let revenueMultiplier = 1;
    let customerImpactMultiplier = 1;
    let efficiencyImpactMultiplier = 1;
    let confidence = 85;

    switch (parameterId) {
      case 'conversionRate':
        // 轉化率直接影響營收
        revenueMultiplier = newValue / (baseline.conversionRate * 100);
        customerImpactMultiplier = revenueMultiplier * 0.8; // 部分來自現有客戶深度開發
        confidence = 90;
        break;
        
      case 'averageDealSize':
        // 交易規模直接影響營收
        revenueMultiplier = newValue / baseline.averageDealSize;
        efficiencyImpactMultiplier = Math.min(1.2, revenueMultiplier); // 效率略有提升
        confidence = 88;
        break;
        
      case 'salesCycleLength':
        // 週期縮短增加週轉率
        const cycleImprovement = parameter.currentValue / newValue;
        revenueMultiplier = 1 + (cycleImprovement - 1) * 0.6; // 部分轉化為營收增長
        efficiencyImpactMultiplier = cycleImprovement;
        confidence = 75;
        break;
        
      case 'activityEfficiency':
        // 效率提升影響整體表現
        const efficiencyRatio = newValue / (baseline.activityEfficiency * 100);
        revenueMultiplier = 1 + (efficiencyRatio - 1) * 0.4;
        efficiencyImpactMultiplier = efficiencyRatio;
        confidence = 80;
        break;
        
      case 'newCustomers':
        // 新客戶直接增加營收
        const newCustomerRevenue = newValue * baseline.averageDealSize * (baseline.conversionRate * 0.7); // 新客戶轉化率稍低
        revenueMultiplier = 1 + (newCustomerRevenue / baseline.totalRevenue);
        customerImpactMultiplier = 1 + (newValue / baseline.customerCount);
        confidence = 70;
        break;
    }

    const newRevenue = baseline.totalRevenue * revenueMultiplier;
    const revenueImpact = newRevenue - baseline.totalRevenue;

    return {
      parameter: parameter.name,
      change: changePercent,
      newRevenue,
      revenueImpact,
      customerImpact: (customerImpactMultiplier - 1) * 100,
      efficiencyImpact: (efficiencyImpactMultiplier - 1) * 100,
      confidence
    };
  };

  // 執行模擬
  const runSimulation = () => {
    setIsSimulating(true);
    
    // 模擬計算時間
    setTimeout(() => {
      const newResults = Object.entries(selectedScenarios).map(([parameterId, value]) => 
        calculateImpact(parameterId, value)
      );
      
      setResults(newResults);
      setIsSimulating(false);
      
      if (preferences.screenReader) {
        announceToScreenReader(`模擬完成，共分析 ${newResults.length} 個情境`);
      }
    }, 1500);
  };

  // 重置模擬
  const resetSimulation = () => {
    setSelectedScenarios({});
    setResults([]);
  };

  // 格式化數字
  const formatNumber = (num: number) => {
    if (Math.abs(num) >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (Math.abs(num) >= 1000) {
      return (num / 1000).toFixed(0) + 'K';
    }
    return Math.round(num).toLocaleString();
  };

  // 計算總體影響
  const totalImpact = useMemo(() => {
    if (results.length === 0) return null;
    
    // 組合效應計算（不是簡單相加）
    let combinedRevenueMultiplier = 1;
    let combinedEfficiencyMultiplier = 1;
    let avgConfidence = 0;
    
    results.forEach(result => {
      combinedRevenueMultiplier *= (1 + result.revenueImpact / baseline.totalRevenue);
      combinedEfficiencyMultiplier *= (1 + result.efficiencyImpact / 100);
      avgConfidence += result.confidence;
    });
    
    avgConfidence /= results.length;
    
    // 考慮組合效應的遞減效應
    const synergEffect = Math.pow(0.9, results.length - 1);
    combinedRevenueMultiplier = 1 + (combinedRevenueMultiplier - 1) * synergEffect;
    
    return {
      totalRevenueIncrease: baseline.totalRevenue * (combinedRevenueMultiplier - 1),
      totalEfficiencyGain: (combinedEfficiencyMultiplier - 1) * 100,
      confidence: avgConfidence * synergEffect
    };
  }, [results, baseline]);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* 模擬器標題 */}
      <TeslaMotion variant="teslaCard">
        <Card className="tesla-card border-tesla-electric-blue/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-tesla-electric-blue" />
              🔮 業務情境模擬器
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              預測不同策略對業務的影響，做出數據驅動的決策
            </p>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <Button 
                onClick={runSimulation}
                disabled={Object.keys(selectedScenarios).length === 0 || isSimulating}
                className="flex items-center gap-2"
              >
                {isSimulating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    模擬中...
                  </>
                ) : (
                  <>
                    <PlayCircle className="w-4 h-4" />
                    執行模擬
                  </>
                )}
              </Button>
              <Button 
                variant="outline" 
                onClick={resetSimulation}
                className="flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                重置
              </Button>
            </div>
          </CardContent>
        </Card>
      </TeslaMotion>

      {/* 參數調整區 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {scenarioParameters.map((param) => (
          <TeslaMotion key={param.id} variant="teslaCard">
            <Card className="tesla-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  {param.icon}
                  {param.name}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {param.description}
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">當前值</span>
                    <Badge variant="outline">
                      {formatNumber(param.currentValue)} {param.unit}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <Slider
                      value={[selectedScenarios[param.id] || param.currentValue]}
                      onValueChange={(value) => 
                        setSelectedScenarios(prev => ({ ...prev, [param.id]: value[0] }))
                      }
                      min={param.min}
                      max={param.max}
                      step={param.step}
                      className="w-full"
                    />
                    
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{formatNumber(param.min)} {param.unit}</span>
                      <span>{formatNumber(param.max)} {param.unit}</span>
                    </div>
                  </div>
                  
                  {selectedScenarios[param.id] && selectedScenarios[param.id] !== param.currentValue && (
                    <div className="p-3 bg-tesla-electric-blue/10 rounded-lg border border-tesla-electric-blue/30">
                      <div className="flex items-center gap-2">
                        <ArrowRight className="w-4 h-4 text-tesla-electric-blue" />
                        <span className="text-sm font-medium">
                          新值: {formatNumber(selectedScenarios[param.id])} {param.unit}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        變化: {((selectedScenarios[param.id] - param.currentValue) / param.currentValue * 100).toFixed(1)}%
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TeslaMotion>
        ))}
      </div>

      {/* 模擬結果 */}
      {results.length > 0 && (
        <TeslaMotion variant="teslaCard">
          <Card className="tesla-card border-tesla-neon-green/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-tesla-neon-green" />
                📊 模擬結果
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* 總體影響 */}
              {totalImpact && (
                <div className="mb-6 p-4 bg-tesla-neon-green/10 rounded-lg border border-tesla-neon-green/30">
                  <h3 className="font-semibold text-tesla-neon-green mb-3">總體預期影響</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-tesla-neon-green">
                        +${formatNumber(totalImpact.totalRevenueIncrease)}
                      </div>
                      <p className="text-sm text-muted-foreground">營收增加</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-tesla-electric-blue">
                        +{totalImpact.totalEfficiencyGain.toFixed(1)}%
                      </div>
                      <p className="text-sm text-muted-foreground">效率提升</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-muted-foreground">
                        {totalImpact.confidence.toFixed(0)}%
                      </div>
                      <p className="text-sm text-muted-foreground">信心度</p>
                    </div>
                  </div>
                </div>
              )}

              {/* 個別結果 */}
              <div className="space-y-4">
                {results.map((result, index) => (
                  <div 
                    key={index}
                    className="p-4 border border-muted/20 rounded-lg hover:border-tesla-electric-blue/30 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">{result.parameter}</h4>
                      <Badge variant="outline">
                        信心度 {result.confidence}%
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">營收影響</p>
                        <p className={`font-medium ${result.revenueImpact > 0 ? 'text-tesla-neon-green' : 'text-red-400'}`}>
                          {result.revenueImpact > 0 ? '+' : ''}${formatNumber(result.revenueImpact)}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">新營收</p>
                        <p className="font-medium">${formatNumber(result.newRevenue)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">客戶影響</p>
                        <p className={`font-medium ${result.customerImpact > 0 ? 'text-tesla-neon-green' : 'text-red-400'}`}>
                          {result.customerImpact > 0 ? '+' : ''}{result.customerImpact.toFixed(1)}%
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">效率影響</p>
                        <p className={`font-medium ${result.efficiencyImpact > 0 ? 'text-tesla-neon-green' : 'text-red-400'}`}>
                          {result.efficiencyImpact > 0 ? '+' : ''}{result.efficiencyImpact.toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TeslaMotion>
      )}

      {/* 使用提示 */}
      <Card className="tesla-card border-tesla-electric-blue/20">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Zap className="w-5 h-5 text-tesla-electric-blue mt-0.5" />
            <div>
              <h4 className="font-medium mb-2">💡 使用提示</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• 調整上方參數滑桿，設定想要測試的改善目標</li>
                <li>• 可以同時調整多個參數，模擬組合策略的效果</li>
                <li>• 信心度反映預測的可靠程度，建議優先關注高信心度的策略</li>
                <li>• 實際效果可能因市場環境和執行品質而有所差異</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 無障礙支援 */}
      <div className="sr-only">
        情境模擬器，當前設定 {Object.keys(selectedScenarios).length} 個參數，
        {results.length > 0 && `模擬結果顯示預期營收增加 ${totalImpact ? formatNumber(totalImpact.totalRevenueIncrease) : 0} 元`}
      </div>
    </div>
  );
}