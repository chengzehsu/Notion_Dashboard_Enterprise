/**
 * TeslaCharts - Tesla 風格 Recharts 組件集
 * 
 * 預先配置好 Tesla 樣式的 Recharts 圖表組件
 */

'use client';

import React from 'react';
import {
  BarChart as RechartsBarChart,
  LineChart as RechartsLineChart,
  AreaChart as RechartsAreaChart,
  PieChart as RechartsPieChart,
  ScatterChart as RechartsScatterChart,
  RadarChart as RechartsRadarChart,
  Bar,
  Line,
  Area,
  Pie,
  Cell,
  Scatter,
  Radar,
  RadialBar,
  RadialBarChart as RechartsRadialBarChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from 'recharts';
import { TeslaChartWrapper, TeslaChartWrapperProps } from './TeslaChartWrapper';
import { 
  teslaChartColors, 
  teslaRechartsTheme, 
  teslaChartTypeConfigs,
  getTeslaChartTheme 
} from './TeslaChartTheme';
import { useTeslaTheme } from '@/components/theme/TeslaThemeProvider';

// Tesla 柱狀圖
interface TeslaBarChartProps extends Omit<TeslaChartWrapperProps, 'children'> {
  data: any[];
  xKey: string;
  yKeys: string[];
  colors?: string[];
  stacked?: boolean;
  horizontal?: boolean;
  showGrid?: boolean;
  showTooltip?: boolean;
  showLegend?: boolean;
}

export const TeslaBarChart: React.FC<TeslaBarChartProps> = ({
  data,
  xKey,
  yKeys,
  colors = teslaChartColors.primary,
  stacked = false,
  horizontal = false,
  showGrid = true,
  showTooltip = true,
  showLegend = true,
  ...wrapperProps
}) => {
  const { theme } = useTeslaTheme();
  const chartTheme = getTeslaChartTheme(theme as any);
  const typeConfig = teslaChartTypeConfigs.bar;

  const ChartComponent = horizontal ? RechartsBarChart : RechartsBarChart;
  const xAxisKey = horizontal ? undefined : xKey;
  const yAxisKey = horizontal ? xKey : undefined;

  return (
    <TeslaChartWrapper type="bar" {...wrapperProps}>
      <ChartComponent data={data}>
        {showGrid && (
          <CartesianGrid {...chartTheme.grid} />
        )}
        
        <XAxis 
          dataKey={xAxisKey}
          {...chartTheme.axis}
          tick={{
            ...chartTheme.axis.tick,
            fill: chartTheme.text.secondary,
          }}
        />
        
        <YAxis 
          dataKey={yAxisKey}
          {...chartTheme.axis}
          tick={{
            ...chartTheme.axis.tick,
            fill: chartTheme.text.secondary,
          }}
        />
        
        {showTooltip && (
          <Tooltip {...chartTheme.tooltip} />
        )}
        
        {showLegend && (
          <Legend {...chartTheme.legend} />
        )}
        
        {yKeys.map((key, index) => (
          <Bar
            key={key}
            dataKey={key}
            fill={colors[index % colors.length]}
            radius={typeConfig.radius as any}
            strokeWidth={typeConfig.strokeWidth}
            stackId={stacked ? 'stack' : undefined}
          />
        ))}
      </ChartComponent>
    </TeslaChartWrapper>
  );
};

// Tesla 線圖
interface TeslaLineChartProps extends Omit<TeslaChartWrapperProps, 'children'> {
  data: any[];
  xKey: string;
  yKeys: string[];
  colors?: string[];
  curved?: boolean;
  showDots?: boolean;
  showGrid?: boolean;
  showTooltip?: boolean;
  showLegend?: boolean;
}

export const TeslaLineChart: React.FC<TeslaLineChartProps> = ({
  data,
  xKey,
  yKeys,
  colors = teslaChartColors.primary,
  curved = true,
  showDots = false,
  showGrid = true,
  showTooltip = true,
  showLegend = true,
  ...wrapperProps
}) => {
  const { theme } = useTeslaTheme();
  const chartTheme = getTeslaChartTheme(theme as any);
  const typeConfig = teslaChartTypeConfigs.line;

  return (
    <TeslaChartWrapper type="line" {...wrapperProps}>
      <RechartsLineChart data={data}>
        {showGrid && (
          <CartesianGrid {...chartTheme.grid} />
        )}
        
        <XAxis 
          dataKey={xKey}
          {...chartTheme.axis}
          tick={{
            ...chartTheme.axis.tick,
            fill: chartTheme.text.secondary,
          }}
        />
        
        <YAxis 
          {...chartTheme.axis}
          tick={{
            ...chartTheme.axis.tick,
            fill: chartTheme.text.secondary,
          }}
        />
        
        {showTooltip && (
          <Tooltip {...chartTheme.tooltip} />
        )}
        
        {showLegend && (
          <Legend {...chartTheme.legend} />
        )}
        
        {yKeys.map((key, index) => (
          <Line
            key={key}
            type={curved ? 'monotone' : 'linear'}
            dataKey={key}
            stroke={colors[index % colors.length]}
            strokeWidth={typeConfig.strokeWidth}
            dot={showDots ? {
              ...typeConfig.dot,
              fill: colors[index % colors.length],
            } : false}
            activeDot={{
              ...typeConfig.activeDot,
              fill: colors[index % colors.length],
            }}
          />
        ))}
      </RechartsLineChart>
    </TeslaChartWrapper>
  );
};

// Tesla 區域圖
interface TeslaAreaChartProps extends Omit<TeslaChartWrapperProps, 'children'> {
  data: any[];
  xKey: string;
  yKeys: string[];
  colors?: string[];
  stacked?: boolean;
  curved?: boolean;
  showGrid?: boolean;
  showTooltip?: boolean;
  showLegend?: boolean;
}

export const TeslaAreaChart: React.FC<TeslaAreaChartProps> = ({
  data,
  xKey,
  yKeys,
  colors = teslaChartColors.primary,
  stacked = false,
  curved = true,
  showGrid = true,
  showTooltip = true,
  showLegend = true,
  ...wrapperProps
}) => {
  const { theme } = useTeslaTheme();
  const chartTheme = getTeslaChartTheme(theme as any);
  const typeConfig = teslaChartTypeConfigs.area;

  return (
    <TeslaChartWrapper type="area" {...wrapperProps}>
      <RechartsAreaChart data={data}>
        {showGrid && (
          <CartesianGrid {...chartTheme.grid} />
        )}
        
        <XAxis 
          dataKey={xKey}
          {...chartTheme.axis}
          tick={{
            ...chartTheme.axis.tick,
            fill: chartTheme.text.secondary,
          }}
        />
        
        <YAxis 
          {...chartTheme.axis}
          tick={{
            ...chartTheme.axis.tick,
            fill: chartTheme.text.secondary,
          }}
        />
        
        {showTooltip && (
          <Tooltip {...chartTheme.tooltip} />
        )}
        
        {showLegend && (
          <Legend {...chartTheme.legend} />
        )}
        
        {yKeys.map((key, index) => (
          <Area
            key={key}
            type={curved ? 'monotone' : 'linear'}
            dataKey={key}
            stroke={colors[index % colors.length]}
            fill={colors[index % colors.length]}
            strokeWidth={typeConfig.strokeWidth}
            fillOpacity={typeConfig.fillOpacity}
            dot={typeConfig.dot}
            activeDot={{
              ...typeConfig.activeDot,
              fill: colors[index % colors.length],
            }}
            stackId={stacked ? 'stack' : undefined}
          />
        ))}
      </RechartsAreaChart>
    </TeslaChartWrapper>
  );
};

// Tesla 餅圖
interface TeslaPieChartProps extends Omit<TeslaChartWrapperProps, 'children'> {
  data: any[];
  nameKey: string;
  valueKey: string;
  colors?: string[];
  innerRadius?: number;
  showLabels?: boolean;
  showTooltip?: boolean;
  showLegend?: boolean;
}

export const TeslaPieChart: React.FC<TeslaPieChartProps> = ({
  data,
  nameKey,
  valueKey,
  colors = teslaChartColors.primary,
  innerRadius,
  showLabels = false,
  showTooltip = true,
  showLegend = true,
  ...wrapperProps
}) => {
  const { theme } = useTeslaTheme();
  const chartTheme = getTeslaChartTheme(theme as any);
  const typeConfig = innerRadius ? teslaChartTypeConfigs.donut : teslaChartTypeConfigs.pie;

  return (
    <TeslaChartWrapper type={innerRadius ? "donut" : "pie"} {...wrapperProps}>
      <RechartsPieChart>
        {showTooltip && (
          <Tooltip {...chartTheme.tooltip} />
        )}
        
        {showLegend && (
          <Legend {...chartTheme.legend} />
        )}
        
        <Pie
          data={data}
          dataKey={valueKey}
          nameKey={nameKey}
          cx="50%"
          cy="50%"
          innerRadius={innerRadius || typeConfig.innerRadius}
          outerRadius={typeConfig.outerRadius}
          paddingAngle={typeConfig.paddingAngle}
          label={showLabels ? (entry: any) => `${entry[nameKey]}: ${entry[valueKey]}` : false}
          labelLine={false}
        >
          {data.map((entry, index) => (
            <Cell 
              key={`cell-${index}`} 
              fill={colors[index % colors.length]} 
            />
          ))}
        </Pie>
      </RechartsPieChart>
    </TeslaChartWrapper>
  );
};

// Tesla 散點圖
interface TeslaScatterChartProps extends Omit<TeslaChartWrapperProps, 'children'> {
  data: any[];
  xKey: string;
  yKey: string;
  zKey?: string; // 氣泡大小
  color?: string;
  showGrid?: boolean;
  showTooltip?: boolean;
}

export const TeslaScatterChart: React.FC<TeslaScatterChartProps> = ({
  data,
  xKey,
  yKey,
  zKey,
  color = teslaChartColors.primary[0],
  showGrid = true,
  showTooltip = true,
  ...wrapperProps
}) => {
  const { theme } = useTeslaTheme();
  const chartTheme = getTeslaChartTheme(theme as any);

  return (
    <TeslaChartWrapper type="scatter" {...wrapperProps}>
      <RechartsScatterChart data={data}>
        {showGrid && (
          <CartesianGrid {...chartTheme.grid} />
        )}
        
        <XAxis 
          dataKey={xKey}
          type="number"
          {...chartTheme.axis}
          tick={{
            ...chartTheme.axis.tick,
            fill: chartTheme.text.secondary,
          }}
        />
        
        <YAxis 
          dataKey={yKey}
          type="number"
          {...chartTheme.axis}
          tick={{
            ...chartTheme.axis.tick,
            fill: chartTheme.text.secondary,
          }}
        />
        
        {showTooltip && (
          <Tooltip {...chartTheme.tooltip} />
        )}
        
        <Scatter
          data={data}
          fill={color}
        />
      </RechartsScatterChart>
    </TeslaChartWrapper>
  );
};

// Tesla 雷達圖
interface TeslaRadarChartProps extends Omit<TeslaChartWrapperProps, 'children'> {
  data: any[];
  categories: string[];
  series: Array<{
    key: string;
    name: string;
    color?: string;
  }>;
  showGrid?: boolean;
  showTooltip?: boolean;
  showLegend?: boolean;
}

export const TeslaRadarChart: React.FC<TeslaRadarChartProps> = ({
  data,
  categories,
  series,
  showGrid = true,
  showTooltip = true,
  showLegend = true,
  ...wrapperProps
}) => {
  const { theme } = useTeslaTheme();
  const chartTheme = getTeslaChartTheme(theme as any);

  return (
    <TeslaChartWrapper type="radar" {...wrapperProps}>
      <RechartsRadarChart data={data}>
        {showGrid && (
          <PolarGrid gridType="polygon" />
        )}
        
        <PolarAngleAxis 
          dataKey="category"
          tick={{
            ...chartTheme.axis.tick,
            fill: chartTheme.text.secondary,
          }}
        />
        
        <PolarRadiusAxis 
          angle={0}
          domain={[0, 100]}
          tick={{
            ...chartTheme.axis.tick,
            fill: chartTheme.text.secondary,
          }}
        />
        
        {showTooltip && (
          <Tooltip {...chartTheme.tooltip} />
        )}
        
        {showLegend && (
          <Legend {...chartTheme.legend} />
        )}
        
        {series.map((s, index) => (
          <Radar
            key={s.key}
            name={s.name}
            dataKey={s.key}
            stroke={s.color || teslaChartColors.primary[index % teslaChartColors.primary.length]}
            fill={s.color || teslaChartColors.primary[index % teslaChartColors.primary.length]}
            fillOpacity={0.1}
            strokeWidth={2}
          />
        ))}
      </RechartsRadarChart>
    </TeslaChartWrapper>
  );
};

// Tesla 徑形進度圖
interface TeslaRadialBarChartProps extends Omit<TeslaChartWrapperProps, 'children'> {
  data: any[];
  valueKey: string;
  nameKey?: string;
  colors?: string[];
  innerRadius?: number;
  showTooltip?: boolean;
  showLegend?: boolean;
}

export const TeslaRadialBarChart: React.FC<TeslaRadialBarChartProps> = ({
  data,
  valueKey,
  nameKey,
  colors = teslaChartColors.primary,
  innerRadius = 20,
  showTooltip = true,
  showLegend = true,
  ...wrapperProps
}) => {
  const { theme } = useTeslaTheme();
  const chartTheme = getTeslaChartTheme(theme as any);

  return (
    <TeslaChartWrapper type="donut" {...wrapperProps}>
      <RechartsRadialBarChart
        data={data}
        innerRadius={innerRadius}
        outerRadius={140}
      >
        {showTooltip && (
          <Tooltip {...chartTheme.tooltip} />
        )}
        
        {showLegend && (
          <Legend {...chartTheme.legend} />
        )}
        
        <RadialBar
          dataKey={valueKey}
          cornerRadius={4}
          fill={colors[0]}
        />
      </RechartsRadialBarChart>
    </TeslaChartWrapper>
  );
};

// 導出所有圖表組件
export {
  TeslaChartWrapper,
  teslaChartColors,
  teslaRechartsTheme,
  getTeslaChartTheme,
};

export default {
  TeslaBarChart,
  TeslaLineChart,
  TeslaAreaChart,
  TeslaPieChart,
  TeslaScatterChart,
  TeslaRadarChart,
  TeslaRadialBarChart,
  TeslaChartWrapper,
};