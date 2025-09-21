/**
 * 客戶價值矩陣圖表 - Tesla 風格
 * 基於客戶總價值和機會評分的四象限分析
 */

'use client';

import React from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CustomerValueMatrix } from '@/lib/business-data-models';
import { formatCurrency } from '@/lib/dashboard-data';

interface CustomerValueMatrixProps {
  data: CustomerValueMatrix[];
  loading?: boolean;
  className?: string;
}

interface MatrixDataPoint extends CustomerValueMatrix {
  x: number; // opportunityScore
  y: number; // totalValue (log scale for better visualization)
  z: number; // size for bubble chart
  fill: string;
}

export function CustomerValueMatrixChart({ data, loading = false, className }: CustomerValueMatrixProps) {
  if (loading) {
    return (
      <Card className={`tesla-card ${className}`}>
        <CardHeader>
          <div className="h-6 bg-gradient-to-r from-blue-500/20 to-transparent rounded animate-pulse" />
          <div className="h-4 bg-gradient-to-r from-blue-500/10 to-transparent rounded animate-pulse" />
        </CardHeader>
        <CardContent>
          <div className="h-96 bg-gradient-to-br from-blue-500/5 to-purple-500/5 rounded animate-pulse" />
        </CardContent>
      </Card>
    );
  }

  if (!data?.length) {
    return (
      <Card className={`tesla-card ${className}`}>
        <CardHeader>
          <CardTitle className="text-tesla-blue">客戶價值矩陣</CardTitle>
          <CardDescription>客戶分類及策略建議</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-96">
          <div className="text-center text-muted-foreground">
            <div className="text-4xl mb-2">🎯</div>
            <p>暫無客戶資料</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Tesla 風格客戶分類顏色
  const categoryColors = {
    strategic: '#22c55e',    // Tesla Green - 戰略客戶
    development: '#3b82f6',  // Tesla Blue - 發展客戶
    maintain: '#f59e0b',     // Tesla Orange - 維護客戶
    monitor: '#6b7280'       // Gray - 監控客戶
  };

  // 計算對數值以便更好地視覺化（避免極端值影響）
  const maxValue = Math.max(...data.map(d => d.totalValue));
  const minValue = Math.min(...data.filter(d => d.totalValue > 0).map(d => d.totalValue));
  
  // 準備散點圖資料
  const scatterData: MatrixDataPoint[] = data.map(customer => {
    // 使用對數縮放處理極端值
    const normalizedValue = customer.totalValue > 0 
      ? Math.log10(customer.totalValue) / Math.log10(maxValue) * 100
      : 0;
    
    return {
      ...customer,
      x: customer.opportunityScore,
      y: normalizedValue,
      z: Math.max(customer.totalValue / 1000000, 0.5), // 氣泡大小（百萬為單位）
      fill: categoryColors[customer.category]
    };
  });

  // 分類統計
  const categoryStats = {
    strategic: data.filter(d => d.category === 'strategic').length,
    development: data.filter(d => d.category === 'development').length,
    maintain: data.filter(d => d.category === 'maintain').length,
    monitor: data.filter(d => d.category === 'monitor').length,
  };

  const totalValue = data.reduce((sum, d) => sum + d.totalValue, 0);
  
  // 按象限分組客戶數據
  const matrixData = {
    strategic: data.filter(d => d.category === 'strategic'),
    development: data.filter(d => d.category === 'development'),
    maintain: data.filter(d => d.category === 'maintain'),
    monitor: data.filter(d => d.category === 'monitor'),
  };

  // 自定義 Tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload as CustomerValueMatrix;
      return (
        <div className="tesla-card p-4 border border-tesla-blue/30 shadow-lg max-w-xs">
          <h3 className="font-semibold text-tesla-blue mb-2 truncate">{data.companyName}</h3>
          <div className="space-y-1 text-sm">
            <p>總價值: <span className="font-mono font-semibold text-tesla-green">{formatCurrency(data.totalValue)}</span></p>
            <p>機會評分: <span className="font-mono font-semibold">{data.opportunityScore}/100</span></p>
            <div className="flex items-center gap-2 mt-2">
              <Badge 
                className={`text-xs`}
                style={{ 
                  backgroundColor: `${categoryColors[data.category]}20`,
                  color: categoryColors[data.category],
                  borderColor: `${categoryColors[data.category]}30`
                }}
              >
                {data.category === 'strategic' ? '戰略客戶' :
                 data.category === 'development' ? '發展客戶' :
                 data.category === 'maintain' ? '維護客戶' : '監控客戶'}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
              {data.recommendedAction}
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  // 四象限背景區域
  const QuadrantBackground = () => (
    <>
      {/* 戰略客戶區域 (右上) */}
      <defs>
        <pattern id="strategic-pattern" patternUnits="userSpaceOnUse" width="10" height="10">
          <rect width="10" height="10" fill="rgba(34, 197, 94, 0.03)" />
          <circle cx="5" cy="5" r="1" fill="rgba(34, 197, 94, 0.1)" />
        </pattern>
        
        {/* 發展客戶區域 (左上) */}
        <pattern id="development-pattern" patternUnits="userSpaceOnUse" width="10" height="10">
          <rect width="10" height="10" fill="rgba(59, 130, 246, 0.03)" />
          <circle cx="5" cy="5" r="1" fill="rgba(59, 130, 246, 0.1)" />
        </pattern>
        
        {/* 維護客戶區域 (右下) */}
        <pattern id="maintain-pattern" patternUnits="userSpaceOnUse" width="10" height="10">
          <rect width="10" height="10" fill="rgba(245, 158, 11, 0.03)" />
          <circle cx="5" cy="5" r="1" fill="rgba(245, 158, 11, 0.1)" />
        </pattern>
        
        {/* 監控客戶區域 (左下) */}
        <pattern id="monitor-pattern" patternUnits="userSpaceOnUse" width="10" height="10">
          <rect width="10" height="10" fill="rgba(107, 114, 128, 0.03)" />
          <circle cx="5" cy="5" r="1" fill="rgba(107, 114, 128, 0.1)" />
        </pattern>
      </defs>
    </>
  );

  return (
    <div className={`space-y-6 ${className}`}>
      {/* 總覽指標 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="tesla-card success-glow">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-tesla-green">
              {categoryStats.strategic}
            </div>
            <p className="text-sm text-muted-foreground">戰略客戶</p>
          </CardContent>
        </Card>
        
        <Card className="tesla-card tesla-glow">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-tesla-blue">
              {categoryStats.development}
            </div>
            <p className="text-sm text-muted-foreground">發展客戶</p>
          </CardContent>
        </Card>
        
        <Card className="tesla-card warning-glow">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-tesla-orange">
              {categoryStats.maintain}
            </div>
            <p className="text-sm text-muted-foreground">維護客戶</p>
          </CardContent>
        </Card>
        
        <Card className="tesla-card">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-muted-foreground">
              {categoryStats.monitor}
            </div>
            <p className="text-sm text-muted-foreground">監控客戶</p>
          </CardContent>
        </Card>
      </div>

      {/* 價值矩陣散點圖 */}
      <Card className="tesla-card tesla-glow">
        <CardHeader>
          <CardTitle className="text-tesla-blue">客戶價值-機會矩陣</CardTitle>
          <CardDescription>
            基於客戶總價值和機會評分的四象限分析 
            <span className="text-xs text-muted-foreground block mt-1">
              氣泡大小代表客戶價值，Y軸為對數縮放
            </span>
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* 客戶價值-機會散點圖 */}
          <div className="h-[500px] mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart
                data={scatterData}
                margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(156, 163, 175, 0.2)" />
                <XAxis 
                  type="number" 
                  dataKey="x" 
                  name="機會評分" 
                  unit="%" 
                  domain={[0, 100]}
                  stroke="rgba(156, 163, 175, 0.7)"
                />
                <YAxis 
                  type="number" 
                  dataKey="y" 
                  name="價值" 
                  domain={[0, 100]}
                  stroke="rgba(156, 163, 175, 0.7)"
                />
                <Tooltip content={<CustomTooltip />} />
                
                {/* 參考線 - 四象限分割 */}
                <ReferenceLine x={50} stroke="rgba(59, 130, 246, 0.3)" strokeDasharray="5 5" />
                <ReferenceLine y={50} stroke="rgba(59, 130, 246, 0.3)" strokeDasharray="5 5" />
                
                {/* 四象限背景標籤使用絕對定位 */}
                
                <Scatter dataKey="y" fill="#8884d8">
                  {scatterData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          
          {/* 四象限列表 */}
          <div className="grid grid-cols-2 gap-4 h-[300px]">
            {/* Strategic (高價值高機會) */}
            <div className="p-4 border rounded-lg bg-green-50 dark:bg-green-950">
              <h3 className="font-semibold text-green-700 dark:text-green-300 mb-3">Strategic (策略)</h3>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {matrixData.strategic.map((customer, index) => (
                  <div key={index} className="p-2 bg-white dark:bg-gray-800 rounded text-sm">
                    <div className="font-medium">{customer.companyName}</div>
                    <div className="text-xs text-muted-foreground">
                      價值: {formatCurrency(customer.totalValue)} | 機會: {customer.opportunityScore}%
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Development (高機會低價值) */}
            <div className="p-4 border rounded-lg bg-blue-50 dark:bg-blue-950">
              <h3 className="font-semibold text-blue-700 dark:text-blue-300 mb-3">Development (發展)</h3>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {matrixData.development.map((customer, index) => (
                  <div key={index} className="p-2 bg-white dark:bg-gray-800 rounded text-sm">
                    <div className="font-medium">{customer.companyName}</div>
                    <div className="text-xs text-muted-foreground">
                      價值: {formatCurrency(customer.totalValue)} | 機會: {customer.opportunityScore}%
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Maintain (高價值低機會) */}
            <div className="p-4 border rounded-lg bg-orange-50 dark:bg-orange-950">
              <h3 className="font-semibold text-orange-700 dark:text-orange-300 mb-3">Maintain (維護)</h3>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {matrixData.maintain.map((customer, index) => (
                  <div key={index} className="p-2 bg-white dark:bg-gray-800 rounded text-sm">
                    <div className="font-medium">{customer.companyName}</div>
                    <div className="text-xs text-muted-foreground">
                      價值: {formatCurrency(customer.totalValue)} | 機會: {customer.opportunityScore}%
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Monitor (低價值低機會) */}
            <div className="p-4 border rounded-lg bg-gray-50 dark:bg-gray-900">
              <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-3">Monitor (監控)</h3>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {matrixData.monitor.map((customer, index) => (
                  <div key={index} className="p-2 bg-white dark:bg-gray-800 rounded text-sm">
                    <div className="font-medium">{customer.companyName}</div>
                    <div className="text-xs text-muted-foreground">
                      價值: {formatCurrency(customer.totalValue)} | 機會: {customer.opportunityScore}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* 象限標籤 */}
          <div className="relative -mt-6 px-4">
            <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground">
              <div className="text-left">
                <span className="inline-flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-tesla-blue"></div>
                  發展客戶 (低價值/高機會)
                </span>
              </div>
              <div className="text-right">
                <span className="inline-flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-tesla-green"></div>
                  戰略客戶 (高價值/高機會)
                </span>
              </div>
              <div className="text-left">
                <span className="inline-flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-gray-500"></div>
                  監控客戶 (低價值/低機會)
                </span>
              </div>
              <div className="text-right">
                <span className="inline-flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-tesla-orange"></div>
                  維護客戶 (高價值/低機會)
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 客戶分類列表 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 戰略客戶 */}
        <Card className="tesla-card success-glow">
          <CardHeader>
            <CardTitle className="text-tesla-green flex items-center gap-2">
              🎯 戰略客戶
              <Badge className="bg-tesla-green/20 text-tesla-green border-tesla-green/30">
                {categoryStats.strategic}
              </Badge>
            </CardTitle>
            <CardDescription>高價值 + 高機會，重點投資對象</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {data.filter(d => d.category === 'strategic').slice(0, 10).map((customer, index) => (
                <div key={index} className="flex justify-between items-center p-2 rounded bg-tesla-green/5 border border-tesla-green/20">
                  <span className="font-medium text-sm truncate flex-1">{customer.companyName}</span>
                  <span className="text-xs text-tesla-green font-mono ml-2">
                    {formatCurrency(customer.totalValue)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 發展客戶 */}
        <Card className="tesla-card tesla-glow">
          <CardHeader>
            <CardTitle className="text-tesla-blue flex items-center gap-2">
              🚀 發展客戶
              <Badge className="bg-tesla-blue/20 text-tesla-blue border-tesla-blue/30">
                {categoryStats.development}
              </Badge>
            </CardTitle>
            <CardDescription>高機會 + 低價值，積極開發對象</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {data.filter(d => d.category === 'development').slice(0, 10).map((customer, index) => (
                <div key={index} className="flex justify-between items-center p-2 rounded bg-tesla-blue/5 border border-tesla-blue/20">
                  <span className="font-medium text-sm truncate flex-1">{customer.companyName}</span>
                  <span className="text-xs text-tesla-blue font-mono ml-2">
                    評分: {customer.opportunityScore}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 維護客戶 */}
        <Card className="tesla-card warning-glow">
          <CardHeader>
            <CardTitle className="text-tesla-orange flex items-center gap-2">
              🛡️ 維護客戶
              <Badge className="bg-tesla-orange/20 text-tesla-orange border-tesla-orange/30">
                {categoryStats.maintain}
              </Badge>
            </CardTitle>
            <CardDescription>高價值 + 低機會，關係維護重點</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {data.filter(d => d.category === 'maintain').slice(0, 10).map((customer, index) => (
                <div key={index} className="flex justify-between items-center p-2 rounded bg-tesla-orange/5 border border-tesla-orange/20">
                  <span className="font-medium text-sm truncate flex-1">{customer.companyName}</span>
                  <span className="text-xs text-tesla-orange font-mono ml-2">
                    {formatCurrency(customer.totalValue)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 監控客戶 */}
        <Card className="tesla-card">
          <CardHeader>
            <CardTitle className="text-muted-foreground flex items-center gap-2">
              👁️ 監控客戶
              <Badge className="bg-gray-500/20 text-gray-500 border-gray-500/30">
                {categoryStats.monitor}
              </Badge>
            </CardTitle>
            <CardDescription>低價值 + 低機會，基本維護</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {data.filter(d => d.category === 'monitor').slice(0, 10).map((customer, index) => (
                <div key={index} className="flex justify-between items-center p-2 rounded bg-gray-500/5 border border-gray-500/20">
                  <span className="font-medium text-sm truncate flex-1">{customer.companyName}</span>
                  <span className="text-xs text-muted-foreground font-mono ml-2">
                    評分: {customer.opportunityScore}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 策略建議總結 */}
      <Card className="tesla-card">
        <CardHeader>
          <CardTitle className="text-tesla-blue">策略建議總結</CardTitle>
          <CardDescription>基於客戶分佈的業務重點建議</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <h4 className="font-semibold text-tesla-green">優先投資</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• 戰略客戶：指派最佳業務團隊，優先資源配置</li>
                <li>• 發展客戶：積極開發，提升關係層級</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-tesla-orange">維護監控</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• 維護客戶：定期接觸，注意競爭對手動態</li>
                <li>• 監控客戶：基本維護，評估投入價值</li>
              </ul>
            </div>
          </div>
          
          <div className="mt-4 p-4 bg-tesla-blue/5 border border-tesla-blue/20 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-tesla-blue animate-pulse"></div>
              <span className="font-semibold text-tesla-blue text-sm">客戶組合健康度</span>
            </div>
            <p className="text-xs text-muted-foreground">
              當前客戶總價值：<span className="font-mono text-tesla-green">{formatCurrency(totalValue)}</span>
              <br />
              建議重點關注戰略客戶 ({categoryStats.strategic} 個) 和發展客戶 ({categoryStats.development} 個) 的業務拓展
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default CustomerValueMatrixChart