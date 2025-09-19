/**
 * Pipeline 8階段視覺化圖表 - Tesla 風格
 * 顯示業務推進的 8 個階段及其轉化率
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
  Cell,
  FunnelChart,
  Funnel,
  LabelList
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StageConversionMetrics } from '@/lib/business-data-models';
import { formatCurrency } from '@/lib/dashboard-data';

interface PipelineStagesChartProps {
  data: StageConversionMetrics[];
  loading?: boolean;
  className?: string;
}

interface FunnelDataItem {
  name: string;
  value: number;
  fill: string;
  stage: string;
  conversionRate: number;
}

export function PipelineStagesChart({ data, loading = false, className }: PipelineStagesChartProps) {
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
          <CardTitle className="text-tesla-blue">Pipeline 階段分析</CardTitle>
          <CardDescription>8階段業務推進轉化漏斗</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-80">
          <div className="text-center text-muted-foreground">
            <div className="text-4xl mb-2">📊</div>
            <p>暫無 Pipeline 資料</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Tesla 風格階段顏色
  const stageColors = {
    'BD/開發': '#3b82f6',      // Tesla Electric Blue
    '初次拜訪': '#06b6d4',     // Cyan
    '場勘': '#10b981',         // Emerald
    '提案': '#f59e0b',         // Amber
    '報價': '#ef4444',         // Red
    '議價': '#8b5cf6',         // Violet
    '簽約': '#22c55e',         // Green
    '結案': '#15803d'          // Dark Green
  };

  // 準備漏斗圖資料
  const funnelData: FunnelDataItem[] = data.map((stage, index) => ({
    name: stage.stage,
    value: stage.projectCount,
    fill: stageColors[stage.stage as keyof typeof stageColors] || '#6b7280',
    stage: stage.stage,
    conversionRate: stage.conversionRate
  }));

  // 準備柱狀圖資料
  const barData = data.map(stage => ({
    ...stage,
    fill: stageColors[stage.stage as keyof typeof stageColors] || '#6b7280',
    healthColor: stage.stageHealth === 'healthy' ? '#22c55e' : 
                 stage.stageHealth === 'warning' ? '#f59e0b' : '#ef4444'
  }));

  const totalPipelineValue = data.reduce((sum, stage) => sum + stage.totalValue, 0);
  const avgConversionRate = data.reduce((sum, stage) => sum + stage.conversionRate, 0) / data.length;

  // 自定義 Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="tesla-card p-4 border border-tesla-blue/30 shadow-lg">
          <h3 className="font-semibold text-tesla-blue mb-2">{label}</h3>
          <div className="space-y-1 text-sm">
            <p>專案數量: <span className="font-mono font-semibold">{data.projectCount}</span></p>
            <p>階段價值: <span className="font-mono font-semibold text-tesla-green">{formatCurrency(data.totalValue)}</span></p>
            <p>轉化率: <span className="font-mono font-semibold">{data.conversionRate.toFixed(1)}%</span></p>
            <p>平均停留: <span className="font-mono">{data.avgStayDuration.toFixed(0)} 天</span></p>
            <p>流失率: <span className="font-mono text-tesla-orange">{data.dropoutRate.toFixed(1)}%</span></p>
            <div className="flex items-center gap-2 mt-2">
              <Badge 
                variant={data.stageHealth === 'healthy' ? 'default' : 'destructive'}
                className={`
                  ${data.stageHealth === 'healthy' ? 'bg-tesla-green/20 text-tesla-green border-tesla-green/30' : ''}
                  ${data.stageHealth === 'warning' ? 'bg-tesla-orange/20 text-tesla-orange border-tesla-orange/30' : ''}
                  ${data.stageHealth === 'critical' ? 'bg-red-500/20 text-red-400 border-red-500/30' : ''}
                `}
              >
                {data.stageHealth === 'healthy' ? '健康' : 
                 data.stageHealth === 'warning' ? '警告' : '危險'}
              </Badge>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  // 漏斗圖標籤
  const renderFunnelLabel = (entry: any) => {
    return `${entry.stage}: ${entry.value}`;
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* 總覽指標 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="tesla-card tesla-glow">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-tesla-blue">
              {data.reduce((sum, stage) => sum + stage.projectCount, 0)}
            </div>
            <p className="text-sm text-muted-foreground">總 Pipeline 項目</p>
          </CardContent>
        </Card>
        
        <Card className="tesla-card tesla-glow">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-tesla-green">
              {formatCurrency(totalPipelineValue)}
            </div>
            <p className="text-sm text-muted-foreground">Pipeline 總價值</p>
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
      </div>

      {/* 漏斗圖 */}
      <Card className="tesla-card tesla-glow">
        <CardHeader>
          <CardTitle className="text-tesla-blue">Pipeline 轉化漏斗</CardTitle>
          <CardDescription>各階段專案數量及轉化流程</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <FunnelChart>
              <Tooltip content={<CustomTooltip />} />
              <Funnel
                dataKey="value"
                data={funnelData}
                isAnimationActive={true}
                animationDuration={1000}
              >
                <LabelList content={renderFunnelLabel} fill="#fff" stroke="none" />
                {funnelData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Funnel>
            </FunnelChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* 詳細階段分析 */}
      <Card className="tesla-card tesla-glow">
        <CardHeader>
          <CardTitle className="text-tesla-blue">階段詳細分析</CardTitle>
          <CardDescription>各階段健康度及轉化效率</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={barData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(59, 130, 246, 0.1)" />
              <XAxis 
                dataKey="stage" 
                stroke="#64748b"
                fontSize={12}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip content={<CustomTooltip />} />
              <Bar 
                dataKey="projectCount" 
                radius={[4, 4, 0, 0]}
                className="drop-shadow-lg"
              >
                {barData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.fill}
                    className="hover:brightness-110 transition-all duration-200"
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* 階段健康度總覽 */}
      <Card className="tesla-card">
        <CardHeader>
          <CardTitle className="text-tesla-blue">階段健康度監控</CardTitle>
          <CardDescription>各階段表現狀態及警示</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.map((stage, index) => (
              <div 
                key={index}
                className={`
                  p-4 rounded-lg border-2 transition-all duration-200 hover:scale-105
                  ${stage.stageHealth === 'healthy' ? 'border-tesla-green/30 bg-tesla-green/5' : ''}
                  ${stage.stageHealth === 'warning' ? 'border-tesla-orange/30 bg-tesla-orange/5' : ''}
                  ${stage.stageHealth === 'critical' ? 'border-red-500/30 bg-red-500/5' : ''}
                `}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-sm">{stage.stage}</h4>
                  <Badge 
                    variant={stage.stageHealth === 'healthy' ? 'default' : 'destructive'}
                    className={`
                      text-xs
                      ${stage.stageHealth === 'healthy' ? 'bg-tesla-green/20 text-tesla-green border-tesla-green/30' : ''}
                      ${stage.stageHealth === 'warning' ? 'bg-tesla-orange/20 text-tesla-orange border-tesla-orange/30' : ''}
                      ${stage.stageHealth === 'critical' ? 'bg-red-500/20 text-red-400 border-red-500/30' : ''}
                    `}
                  >
                    {stage.stageHealth === 'healthy' ? '健康' : 
                     stage.stageHealth === 'warning' ? '警告' : '危險'}
                  </Badge>
                </div>
                
                <div className="space-y-1 text-xs text-muted-foreground">
                  <div className="flex justify-between">
                    <span>項目數:</span>
                    <span className="font-mono">{stage.projectCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>轉化率:</span>
                    <span className="font-mono">{stage.conversionRate.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>停留時間:</span>
                    <span className="font-mono">{stage.avgStayDuration.toFixed(0)}天</span>
                  </div>
                  <div className="flex justify-between">
                    <span>價值:</span>
                    <span className="font-mono text-tesla-green">{formatCurrency(stage.totalValue)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default PipelineStagesChart