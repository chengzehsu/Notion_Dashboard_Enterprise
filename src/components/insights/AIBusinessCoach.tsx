/**
 * AI 業務教練系統
 * 從數字到決策建議的智能分析
 */

'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TeslaMotion } from '@/components/animations/TeslaAnimationEngine';
import { useAccessibility } from '@/components/accessibility/TeslaAccessibilityProvider';
import { 
  Brain, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Target, 
  Lightbulb,
  Zap,
  ThumbsUp,
  ThumbsDown,
  MessageCircle,
  ArrowUp,
  ArrowDown
} from 'lucide-react';

interface BusinessMetrics {
  totalRevenue: number;
  conversionRate: number;
  pipelineHealth: number;
  customerSatisfaction: number;
  activityEfficiency: number;
  [key: string]: number;
}

interface AIInsight {
  id: string;
  type: 'explanation' | 'warning' | 'opportunity' | 'recommendation';
  metric: string;
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  urgency: 'immediate' | 'soon' | 'later';
  actionItems: string[];
  confidence: number; // 0-100
  context?: string;
}

interface AIBusinessCoachProps {
  metrics: BusinessMetrics;
  historicalData?: BusinessMetrics[];
  className?: string;
}

export function AIBusinessCoach({ metrics, historicalData = [], className = '' }: AIBusinessCoachProps) {
  const { preferences, announceToScreenReader } = useAccessibility();
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [selectedInsight, setSelectedInsight] = useState<AIInsight | null>(null);
  const [loading, setLoading] = useState(true);

  // AI 洞察生成引擎
  const generateInsights = useMemo(() => {
    const newInsights: AIInsight[] = [];

    // 營收分析
    if (metrics.totalRevenue) {
      const revenueGrowth = historicalData.length > 0 
        ? ((metrics.totalRevenue - historicalData[historicalData.length - 1].totalRevenue) / historicalData[historicalData.length - 1].totalRevenue) * 100
        : 0;

      if (revenueGrowth > 10) {
        newInsights.push({
          id: 'revenue-growth',
          type: 'opportunity',
          metric: 'totalRevenue',
          title: '🚀 營收成長強勁',
          description: `您的營收成長了 ${revenueGrowth.toFixed(1)}%，這是一個絕佳的成長軌跡！這表示您的業務策略正在奏效。`,
          impact: 'high',
          urgency: 'soon',
          actionItems: [
            '分析成功因素，將經驗複製到其他市場',
            '考慮增加銷售團隊規模',
            '評估擴大產能或服務範圍的可能性'
          ],
          confidence: 85,
          context: '強勁的營收成長通常表示市場需求增加和業務模式的有效性'
        });
      } else if (revenueGrowth < -5) {
        newInsights.push({
          id: 'revenue-decline',
          type: 'warning',
          metric: 'totalRevenue',
          title: '⚠️ 營收下滑需關注',
          description: `營收下降了 ${Math.abs(revenueGrowth).toFixed(1)}%，建議立即採取行動分析原因並制定恢復計劃。`,
          impact: 'high',
          urgency: 'immediate',
          actionItems: [
            '分析客戶流失原因和市場變化',
            '檢視定價策略和競爭對手動態',
            '加強客戶關係維護和新客戶開發',
            '優化產品或服務品質'
          ],
          confidence: 90,
          context: '營收下滑可能源於市場競爭加劇、客戶需求變化或內部營運問題'
        });
      }
    }

    // 轉化率分析
    if (metrics.conversionRate) {
      if (metrics.conversionRate < 0.2) {
        newInsights.push({
          id: 'low-conversion',
          type: 'warning',
          metric: 'conversionRate',
          title: '🎯 轉化率偏低',
          description: `目前轉化率為 ${(metrics.conversionRate * 100).toFixed(1)}%，低於行業平均 25-30%。這是優化的重點領域。`,
          impact: 'high',
          urgency: 'soon',
          actionItems: [
            '分析銷售漏斗各階段的瓶頸',
            '改善銷售話術和產品展示',
            '提升業務團隊的專業技能',
            '優化客戶需求匹配度'
          ],
          confidence: 88,
          context: '低轉化率通常反映銷售流程或產品市場匹配度的問題'
        });
      } else if (metrics.conversionRate > 0.4) {
        newInsights.push({
          id: 'high-conversion',
          type: 'opportunity',
          metric: 'conversionRate',
          title: '🎉 轉化率表現優異',
          description: `轉化率達到 ${(metrics.conversionRate * 100).toFixed(1)}%，遠超行業平均！您的銷售流程非常有效。`,
          impact: 'medium',
          urgency: 'later',
          actionItems: [
            '將成功經驗標準化並培訓給其他團隊',
            '考慮提高產品定價或利潤率',
            '擴大市場覆蓋範圍'
          ],
          confidence: 92,
          context: '高轉化率表示產品市場契合度良好且銷售流程優化'
        });
      }
    }

    // Pipeline 健康度分析
    if (metrics.pipelineHealth) {
      if (metrics.pipelineHealth < 60) {
        newInsights.push({
          id: 'pipeline-health',
          type: 'warning',
          metric: 'pipelineHealth',
          title: '📈 Pipeline 需要改善',
          description: `Pipeline 健康度為 ${metrics.pipelineHealth}分，建議加強潛在客戶開發和機會培養。`,
          impact: 'high',
          urgency: 'soon',
          actionItems: [
            '增加新的潛在客戶來源',
            '提升現有機會的跟進頻率',
            '檢視機會品質和成交可能性',
            '優化銷售流程的各個階段'
          ],
          confidence: 85,
          context: 'Pipeline 健康度低可能導致未來營收下滑'
        });
      }
    }

    // 活動效率分析
    if (metrics.activityEfficiency) {
      if (metrics.activityEfficiency < 0.3) {
        newInsights.push({
          id: 'activity-efficiency',
          type: 'recommendation',
          metric: 'activityEfficiency',
          title: '⚡ 提升活動效率',
          description: `業務活動效率較低，建議優化時間分配和活動品質，將更多時間投入高價值活動。`,
          impact: 'medium',
          urgency: 'soon',
          actionItems: [
            '分析高價值活動 vs 低價值活動的時間比例',
            '使用 CRM 系統追蹤活動成效',
            '培訓團隊提升單次活動的質量',
            '減少無效的會議和行政工作'
          ],
          confidence: 80,
          context: '活動效率提升能直接影響銷售成果和團隊士氣'
        });
      }
    }

    return newInsights;
  }, [metrics, historicalData]);

  useEffect(() => {
    setLoading(true);
    // 模擬 AI 分析時間
    const timer = setTimeout(() => {
      setInsights(generateInsights);
      setLoading(false);
      
      if (preferences.screenReader) {
        announceToScreenReader(`AI 分析完成，發現 ${generateInsights.length} 個業務洞察`);
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [generateInsights, preferences.screenReader, announceToScreenReader]);

  const getPriorityInsights = () => {
    return insights
      .sort((a, b) => {
        const urgencyOrder = { immediate: 3, soon: 2, later: 1 };
        const impactOrder = { high: 3, medium: 2, low: 1 };
        
        return (
          urgencyOrder[b.urgency] * impactOrder[b.impact] -
          urgencyOrder[a.urgency] * impactOrder[a.impact]
        );
      })
      .slice(0, 3);
  };

  const getInsightIcon = (type: AIInsight['type']) => {
    switch (type) {
      case 'explanation':
        return <MessageCircle className="w-5 h-5" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5" />;
      case 'opportunity':
        return <TrendingUp className="w-5 h-5" />;
      case 'recommendation':
        return <Lightbulb className="w-5 h-5" />;
      default:
        return <Brain className="w-5 h-5" />;
    }
  };

  const getInsightColor = (type: AIInsight['type']) => {
    switch (type) {
      case 'explanation':
        return 'text-tesla-electric-blue';
      case 'warning':
        return 'text-tesla-energy-orange';
      case 'opportunity':
        return 'text-tesla-neon-green';
      case 'recommendation':
        return 'text-purple-400';
      default:
        return 'text-muted-foreground';
    }
  };

  if (loading) {
    return (
      <Card className={`tesla-card ${className}`}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-tesla-electric-blue animate-pulse" />
            AI 業務教練分析中...
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-muted/20 rounded mb-2" />
                <div className="h-3 bg-muted/20 rounded w-3/4" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* 今日重點關注 */}
      <TeslaMotion variant="teslaCard">
        <Card className="tesla-card border-tesla-electric-blue/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-tesla-electric-blue" />
              📊 AI 洞察總結
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              基於您的業務數據，AI 分析出以下重要洞察
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-tesla-neon-green/10 rounded-lg border border-tesla-neon-green/30">
                <div className="text-2xl font-bold text-tesla-neon-green mb-1">
                  {insights.filter(i => i.type === 'opportunity').length}
                </div>
                <p className="text-sm text-tesla-neon-green">成長機會</p>
              </div>
              <div className="text-center p-4 bg-tesla-energy-orange/10 rounded-lg border border-tesla-energy-orange/30">
                <div className="text-2xl font-bold text-tesla-energy-orange mb-1">
                  {insights.filter(i => i.type === 'warning').length}
                </div>
                <p className="text-sm text-tesla-energy-orange">需要關注</p>
              </div>
              <div className="text-center p-4 bg-tesla-electric-blue/10 rounded-lg border border-tesla-electric-blue/30">
                <div className="text-2xl font-bold text-tesla-electric-blue mb-1">
                  {insights.filter(i => i.type === 'recommendation').length}
                </div>
                <p className="text-sm text-tesla-electric-blue">優化建議</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </TeslaMotion>

      {/* 優先洞察列表 */}
      <div className="space-y-4">
        {getPriorityInsights().map((insight, index) => (
          <TeslaMotion
            key={insight.id}
            variant="teslaCard"
          >
            <Card 
              className={`tesla-card cursor-pointer hover:border-tesla-electric-blue/50 transition-all duration-300 ${
                selectedInsight?.id === insight.id ? 'border-tesla-electric-blue ring-1 ring-tesla-electric-blue/20' : ''
              }`}
              onClick={() => setSelectedInsight(insight)}
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className={`p-2 rounded-full bg-current/10 ${getInsightColor(insight.type)}`}>
                    {getInsightIcon(insight.type)}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-foreground">
                        {insight.title}
                      </h3>
                      <Badge 
                        variant={insight.urgency === 'immediate' ? 'destructive' : 'secondary'}
                        className="text-xs"
                      >
                        {insight.urgency === 'immediate' ? '立即' : 
                         insight.urgency === 'soon' ? '近期' : '長期'}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        信心度 {insight.confidence}%
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-3">
                      {insight.description}
                    </p>
                    
                    {selectedInsight?.id === insight.id && (
                      <TeslaMotion variant="dataUpdate">
                        <div className="space-y-3 mt-4 p-4 bg-muted/10 rounded-lg">
                          <h4 className="font-medium text-foreground">🎯 建議行動</h4>
                          <ul className="space-y-2">
                            {insight.actionItems.map((action, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm">
                                <ArrowUp className="w-3 h-3 text-tesla-electric-blue mt-1 flex-shrink-0" />
                                <span>{action}</span>
                              </li>
                            ))}
                          </ul>
                          
                          {insight.context && (
                            <div className="pt-3 border-t border-muted/20">
                              <p className="text-xs text-muted-foreground italic">
                                💡 {insight.context}
                              </p>
                            </div>
                          )}
                        </div>
                      </TeslaMotion>
                    )}
                  </div>
                  
                  <div className="flex flex-col items-center gap-2">
                    <Badge 
                      variant={insight.impact === 'high' ? 'default' : 'secondary'}
                      className="text-xs"
                    >
                      {insight.impact === 'high' ? '高影響' : 
                       insight.impact === 'medium' ? '中影響' : '低影響'}
                    </Badge>
                    <div className="text-xs text-muted-foreground">
                      {selectedInsight?.id === insight.id ? '▼' : '▶'}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TeslaMotion>
        ))}
      </div>

      {/* 所有洞察列表 */}
      {insights.length > 3 && (
        <TeslaMotion variant="teslaCard">
          <Card className="tesla-card">
            <CardHeader>
              <CardTitle className="text-lg">所有 AI 洞察</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {insights.slice(3).map((insight) => (
                  <div
                    key={insight.id}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/5 cursor-pointer"
                    onClick={() => setSelectedInsight(insight)}
                  >
                    <div className={`${getInsightColor(insight.type)}`}>
                      {getInsightIcon(insight.type)}
                    </div>
                    <span className="flex-1 text-sm">{insight.title}</span>
                    <Badge variant="outline" className="text-xs">
                      {insight.confidence}%
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TeslaMotion>
      )}

      {/* 無障礙支援 */}
      <div className="sr-only">
        AI 業務教練分析完成，共發現 {insights.length} 個洞察，
        包括 {insights.filter(i => i.type === 'opportunity').length} 個機會，
        {insights.filter(i => i.type === 'warning').length} 個警示，
        {insights.filter(i => i.type === 'recommendation').length} 個建議。
      </div>
    </div>
  );
}