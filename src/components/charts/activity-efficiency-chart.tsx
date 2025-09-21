/**
 * 業務活動效率分析圖表 - Tesla 風格
 * 顯示各業務人員的活動效率和轉化率
 */

'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ComposedChart,
  Line,
  ScatterChart,
  Scatter,
  Cell
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ActivityEfficiencyMetrics } from '@/lib/business-data-models';
import { formatCurrency } from '@/lib/dashboard-data';

interface ActivityEfficiencyChartProps {
  data: ActivityEfficiencyMetrics[];
  loading?: boolean;
  className?: string;
}

export function ActivityEfficiencyChart({ data, loading = false, className }: ActivityEfficiencyChartProps) {
  if (loading) {
    return (
      <Card className={`tesla-card ${className}`}>
        <CardHeader>
          <div className="h-6 bg-gradient-to-r from-blue-500/20 to-transparent rounded animate-pulse" />
          <div className="h-4 bg-gradient-to-r from-blue-500/10 to-transparent rounded animate-pulse" />
        </CardHeader>
        <CardContent>
          <div className="h-80 bg-gradient-to-br from-blue-500/5 to-purple-500/5 rounded animate-pulse" />
        </CardContent>
      </Card>
    );
  }

  if (!data?.length) {
    return (
      <Card className={`tesla-card ${className}`}>
        <CardHeader>
          <CardTitle className="text-tesla-blue">業務活動效率分析</CardTitle>
          <CardDescription>業務人員績效和轉化率統計</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-80">
          <div className="text-center text-muted-foreground">
            <div className="text-4xl mb-2">📈</div>
            <p>暫無活動效率資料</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Tesla 風格效率等級顏色
  const efficiencyColors = {
    high: '#22c55e',     // Tesla Green
    medium: '#f59e0b',   // Tesla Orange  
    low: '#ef4444'       // Red
  };

  // 排序資料（按每小時營收）
  const sortedData = [...data].sort((a, b) => b.revenuePerHour - a.revenuePerHour);
  
  // 準備圖表資料
  const chartData = sortedData.map((person, index) => ({
    ...person,
    rank: index + 1,
    fill: efficiencyColors[person.efficiency],
    efficiencyScore: person.efficiency === 'high' ? 3 : person.efficiency === 'medium' ? 2 : 1
  }));

  // 計算統計指標
  const totalRevenue = data.reduce((sum, d) => sum + d.totalRevenue, 0);
  const totalTimeSpent = data.reduce((sum, d) => sum + d.totalTimeSpent, 0);
  const avgRevenuePerHour = totalTimeSpent > 0 ? totalRevenue / totalTimeSpent : 0;
  const avgConversionRate = data.reduce((sum, d) => sum + d.conversionRate, 0) / data.length;

  const efficiencyStats = {
    high: data.filter(d => d.efficiency === 'high').length,
    medium: data.filter(d => d.efficiency === 'medium').length,
    low: data.filter(d => d.efficiency === 'low').length,
  };

  // 自定義 Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="tesla-card p-4 border border-tesla-blue/30 shadow-lg">
          <h3 className="font-semibold text-tesla-blue mb-2">{data.salesPerson}</h3>
          <div className="space-y-1 text-sm">
            <p>每小時營收: <span className="font-mono font-semibold text-tesla-green">{formatCurrency(data.revenuePerHour)}</span></p>
            <p>總營收: <span className="font-mono font-semibold">{formatCurrency(data.totalRevenue)}</span></p>
            <p>投入時間: <span className="font-mono">{data.totalTimeSpent.toFixed(0)} 小時</span></p>
            <p>活動次數: <span className="font-mono">{data.activityCount}</span></p>
            <p>轉化率: <span className="font-mono">{data.conversionRate.toFixed(1)}%</span></p>
            <div className="flex items-center gap-2 mt-2">
              <Badge 
                className="text-xs"
                style={{ 
                  backgroundColor: `${efficiencyColors[data.efficiency as keyof typeof efficiencyColors]}20`,
                  color: efficiencyColors[data.efficiency as keyof typeof efficiencyColors],
                  borderColor: `${efficiencyColors[data.efficiency as keyof typeof efficiencyColors]}30`
                }}
              >
                {data.efficiency === 'high' ? '高效率' : 
                 data.efficiency === 'medium' ? '中效率' : '低效率'}
              </Badge>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  // 效率分佈餅圖資料
  const efficiencyDistribution = [
    { name: '高效率', value: efficiencyStats.high, fill: efficiencyColors.high },
    { name: '中效率', value: efficiencyStats.medium, fill: efficiencyColors.medium },
    { name: '低效率', value: efficiencyStats.low, fill: efficiencyColors.low },
  ].filter(item => item.value > 0);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* 總覽指標 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="tesla-card tesla-glow">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-tesla-blue">
              {data.length}
            </div>
            <p className="text-sm text-muted-foreground">活躍業務人員</p>
          </CardContent>
        </Card>
        
        <Card className="tesla-card tesla-glow">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-tesla-green">
              {formatCurrency(avgRevenuePerHour)}
            </div>
            <p className="text-sm text-muted-foreground">平均時薪</p>
          </CardContent>
        </Card>
        
        <Card className="tesla-card tesla-glow">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-tesla-blue">
              {avgConversionRate.toFixed(1)}%
            </div>
            <p className="text-sm text-muted-foreground">平均轉化率</p>
          </CardContent>
        </Card>

        <Card className="tesla-card success-glow">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-tesla-green">
              {efficiencyStats.high}
            </div>
            <p className="text-sm text-muted-foreground">高效率人員</p>
          </CardContent>
        </Card>
      </div>

      {/* 業務人員效率排行 */}
      <Card className="tesla-card tesla-glow">
        <CardHeader>
          <CardTitle className="text-tesla-blue">業務效率排行榜</CardTitle>
          <CardDescription>按每小時營收排序的業務人員績效</CardDescription>
        </CardHeader>
        <CardContent>
          {/* 業務效率排行柱狀圖 */}
          <div className="h-[400px] mb-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(156, 163, 175, 0.2)" />
                <XAxis 
                  dataKey="salesPerson" 
                  stroke="rgba(156, 163, 175, 0.7)"
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis 
                  stroke="rgba(156, 163, 175, 0.7)"
                  label={{ value: '每小時營收', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="revenuePerHour" radius={[2, 2, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          {/* 簡化資料表格 */}
          <div className="space-y-4 h-[200px] overflow-y-auto">
            {chartData.map((item, index) => (
              <div key={index} className="flex justify-between items-center p-3 border rounded-lg">
                <div>
                  <span className="font-medium">{item.salesPerson}</span>
                  <div className="text-sm text-muted-foreground">
                    每小時: {formatCurrency(item.revenuePerHour)} | 總計: {formatCurrency(item.totalRevenue)}
                  </div>
                </div>
                <Badge style={{backgroundColor: item.fill}}>{item.efficiency}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 轉化率 vs 活動量分析 */}
      <Card className="tesla-card tesla-glow">
        <CardHeader>
          <CardTitle className="text-tesla-blue">轉化率 vs 活動量分析</CardTitle>
          <CardDescription>業務活動量與轉化效果的關係</CardDescription>
        </CardHeader>
        <CardContent>
          {/* 轉化率 vs 活動量散點圖 */}
          <div className="h-[350px] mb-4">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart
                data={chartData}
                margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(156, 163, 175, 0.2)" />
                <XAxis 
                  type="number"
                  dataKey="activityCount" 
                  name="活動次數"
                  stroke="rgba(156, 163, 175, 0.7)"
                />
                <YAxis 
                  type="number"
                  dataKey="conversionRate" 
                  name="轉化率"
                  stroke="rgba(156, 163, 175, 0.7)"
                />
                <Tooltip content={<CustomTooltip />} />
                <Scatter dataKey="conversionRate" fill="#22d3ee">
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          
          {/* 簡化分析 */}
          <div className="space-y-4 h-[200px] overflow-y-auto">
            {chartData.map((item, index) => (
              <div key={index} className="flex justify-between items-center p-3 border rounded-lg">
                <div>
                  <span className="font-medium">{item.salesPerson}</span>
                  <div className="text-sm text-muted-foreground">
                    活動數: {item.activityCount} | 轉化率: {(item.conversionRate * 100).toFixed(1)}%
                  </div>
                </div>
                <Progress value={item.conversionRate * 100} className="w-20" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 詳細績效列表 */}
      <Card className="tesla-card">
        <CardHeader>
          <CardTitle className="text-tesla-blue">詳細績效報表</CardTitle>
          <CardDescription>個人業務活動詳細統計</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {chartData.map((person, index) => (
              <div 
                key={index}
                className={`
                  p-4 rounded-lg border-2 transition-all duration-200 hover:scale-[1.02]
                  ${person.efficiency === 'high' ? 'border-tesla-green/30 bg-tesla-green/5' : ''}
                  ${person.efficiency === 'medium' ? 'border-tesla-orange/30 bg-tesla-orange/5' : ''}
                  ${person.efficiency === 'low' ? 'border-red-500/30 bg-red-500/5' : ''}
                `}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-muted-foreground">#{person.rank}</span>
                      <h4 className="font-semibold">{person.salesPerson}</h4>
                    </div>
                    <Badge 
                      className="text-xs"
                      style={{ 
                        backgroundColor: `${person.fill}20`,
                        color: person.fill,
                        borderColor: `${person.fill}30`
                      }}
                    >
                      {person.efficiency === 'high' ? '高效率' : 
                       person.efficiency === 'medium' ? '中效率' : '低效率'}
                    </Badge>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-lg font-bold text-tesla-green">
                      {formatCurrency(person.revenuePerHour)}/hr
                    </div>
                    <div className="text-sm text-muted-foreground">
                      轉化率: {person.conversionRate.toFixed(1)}%
                    </div>
                  </div>
                </div>
                
                {/* 進度條 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span>總營收</span>
                      <span className="font-mono">{formatCurrency(person.totalRevenue)}</span>
                    </div>
                    <Progress 
                      value={(person.totalRevenue / Math.max(...data.map(d => d.totalRevenue))) * 100} 
                      className="h-2"
                    />
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span>投入時間</span>
                      <span className="font-mono">{person.totalTimeSpent.toFixed(0)}h</span>
                    </div>
                    <Progress 
                      value={(person.totalTimeSpent / Math.max(...data.map(d => d.totalTimeSpent))) * 100} 
                      className="h-2"
                    />
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span>活動次數</span>
                      <span className="font-mono">{person.activityCount}</span>
                    </div>
                    <Progress 
                      value={(person.activityCount / Math.max(...data.map(d => d.activityCount))) * 100} 
                      className="h-2"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 效率分佈和改善建議 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 效率分佈 */}
        <Card className="tesla-card">
          <CardHeader>
            <CardTitle className="text-tesla-blue">效率等級分佈</CardTitle>
            <CardDescription>團隊整體效率結構分析</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {efficiencyDistribution.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: item.fill }}
                    ></div>
                    <span className="font-medium">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold" style={{ color: item.fill }}>
                      {item.value}
                    </span>
                    <span className="text-sm text-muted-foreground">人</span>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-6 p-4 bg-tesla-blue/5 border border-tesla-blue/20 rounded-lg">
              <h5 className="font-semibold text-tesla-blue mb-2">團隊健康度</h5>
              <p className="text-sm text-muted-foreground">
                高效率人員比例: <span className="font-mono text-tesla-green">
                  {((efficiencyStats.high / data.length) * 100).toFixed(1)}%
                </span>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* 改善建議 */}
        <Card className="tesla-card">
          <CardHeader>
            <CardTitle className="text-tesla-blue">效率提升建議</CardTitle>
            <CardDescription>基於數據分析的優化方向</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {efficiencyStats.high > 0 && (
                <div className="p-3 bg-tesla-green/5 border border-tesla-green/20 rounded-lg">
                  <h5 className="font-semibold text-tesla-green mb-1">🏆 高效團隊</h5>
                  <p className="text-sm text-muted-foreground">
                    推廣成功經驗，建立最佳實踐分享機制
                  </p>
                </div>
              )}
              
              {efficiencyStats.medium > 0 && (
                <div className="p-3 bg-tesla-orange/5 border border-tesla-orange/20 rounded-lg">
                  <h5 className="font-semibold text-tesla-orange mb-1">📈 潛力開發</h5>
                  <p className="text-sm text-muted-foreground">
                    提供進階培訓，改善活動策略和客戶管理
                  </p>
                </div>
              )}
              
              {efficiencyStats.low > 0 && (
                <div className="p-3 bg-red-500/5 border border-red-500/20 rounded-lg">
                  <h5 className="font-semibold text-red-400 mb-1">🎯 重點改善</h5>
                  <p className="text-sm text-muted-foreground">
                    基礎技能培訓，一對一輔導，優化工作方法
                  </p>
                </div>
              )}
              
              <div className="p-3 bg-tesla-blue/5 border border-tesla-blue/20 rounded-lg">
                <h5 className="font-semibold text-tesla-blue mb-1">💡 整體優化</h5>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• 建立標準化的客戶接觸流程</li>
                  <li>• 加強 CRM 系統的使用培訓</li>
                  <li>• 定期進行績效回顧和改善</li>
                  <li>• 設立階段性激勵機制</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default ActivityEfficiencyChart