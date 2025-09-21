/**
 * Tesla Chart Theme System - Recharts 客製化主題
 * 
 * 完整的 Tesla 風格圖表主題系統，支援暗色/亮色模式和動畫
 */

// Tesla 圖表色彩配置
export const teslaChartColors = {
  // 主要色彩序列
  primary: [
    '#22d3ee', // Tesla Electric Blue
    '#3b82f6', // Tesla Secondary Blue
    '#10b981', // Tesla Neon Green
    '#f59e0b', // Tesla Energy Orange
    '#ef4444', // Tesla Alert Red
    '#8b5cf6', // Tesla Purple
    '#06b6d4', // Tesla Cyan
    '#f97316', // Tesla Warm Orange
  ],
  
  // 漸變色彩
  gradients: {
    electric: ['#22d3ee', '#3b82f6'],
    success: ['#10b981', '#059669'],
    warning: ['#f59e0b', '#d97706'],
    error: ['#ef4444', '#dc2626'],
    neutral: ['#6b7280', '#4b5563'],
  },
  
  // 背景和文字
  background: {
    light: '#ffffff',
    dark: '#0f172a',
    card: 'rgba(30, 41, 59, 0.6)',
    grid: 'rgba(34, 211, 238, 0.1)',
  },
  
  text: {
    primary: '#f8fafc',
    secondary: 'rgba(248, 250, 252, 0.7)',
    muted: 'rgba(248, 250, 252, 0.5)',
  },
};

// Tesla 圖表字體配置
export const teslaChartFonts = {
  primary: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  mono: 'JetBrains Mono, "Fira Code", Consolas, monospace',
  sizes: {
    xs: '10px',
    sm: '12px',
    md: '14px',
    lg: '16px',
    xl: '18px',
  },
};

// Recharts 主題配置
export const teslaRechartsTheme = {
  // 網格配置
  grid: {
    stroke: teslaChartColors.background.grid,
    strokeWidth: 1,
    strokeDasharray: '2 2',
  },
  
  // 座標軸配置
  axis: {
    tick: {
      fill: teslaChartColors.text.secondary,
      fontSize: teslaChartFonts.sizes.sm,
      fontFamily: teslaChartFonts.primary,
    },
    axisLine: {
      stroke: teslaChartColors.background.grid,
      strokeWidth: 1,
    },
    tickLine: {
      stroke: teslaChartColors.background.grid,
      strokeWidth: 1,
    },
  },
  
  // 圖例配置
  legend: {
    iconType: 'circle' as const,
    wrapperStyle: {
      fontSize: teslaChartFonts.sizes.sm,
      fontFamily: teslaChartFonts.primary,
      color: teslaChartColors.text.secondary,
    },
  },
  
  // 工具提示配置
  tooltip: {
    contentStyle: {
      backgroundColor: teslaChartColors.background.card,
      border: `1px solid ${teslaChartColors.background.grid}`,
      borderRadius: '8px',
      color: teslaChartColors.text.primary,
      fontSize: teslaChartFonts.sizes.sm,
      fontFamily: teslaChartFonts.primary,
      boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
      backdropFilter: 'blur(10px)',
    },
    cursor: {
      stroke: teslaChartColors.primary[0],
      strokeWidth: 1,
      strokeDasharray: '2 2',
    },
  },
};

// Tesla 圖表動畫配置
export const teslaChartAnimations = {
  // 入場動畫
  entrance: {
    duration: 800,
    easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
  },
  
  // 更新動畫
  update: {
    duration: 500,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
  
  // 懸停動畫
  hover: {
    duration: 200,
    easing: 'ease-out',
  },
};

// 響應式斷點配置
export const teslaChartBreakpoints = {
  mobile: 480,
  tablet: 768,
  desktop: 1024,
  large: 1280,
};

// 圖表尺寸配置
export const teslaChartSizes = {
  mobile: {
    height: 200,
    margin: { top: 10, right: 10, bottom: 20, left: 10 },
    fontSize: teslaChartFonts.sizes.xs,
  },
  tablet: {
    height: 300,
    margin: { top: 20, right: 20, bottom: 40, left: 20 },
    fontSize: teslaChartFonts.sizes.sm,
  },
  desktop: {
    height: 400,
    margin: { top: 20, right: 30, bottom: 40, left: 30 },
    fontSize: teslaChartFonts.sizes.md,
  },
};

// 圖表類型特定配置
export const teslaChartTypeConfigs = {
  // 柱狀圖
  bar: {
    barSize: 40,
    radius: [2, 2, 0, 0],
    strokeWidth: 0,
  },
  
  // 線圖
  line: {
    strokeWidth: 2,
    dot: {
      r: 4,
      strokeWidth: 2,
    },
    activeDot: {
      r: 6,
      strokeWidth: 0,
    },
  },
  
  // 區域圖
  area: {
    strokeWidth: 2,
    fillOpacity: 0.3,
    dot: false,
    activeDot: {
      r: 4,
      strokeWidth: 0,
    },
  },
  
  // 餅圖
  pie: {
    innerRadius: 0,
    outerRadius: 80,
    paddingAngle: 2,
    dataKey: 'value',
  },
  
  // 甜甜圈圖
  donut: {
    innerRadius: 40,
    outerRadius: 80,
    paddingAngle: 2,
    dataKey: 'value',
  },
};

// 主題變體
export type TeslaChartTheme = 'light' | 'dark' | 'auto';

// 根據主題獲取色彩配置
export const getTeslaChartTheme = (theme: TeslaChartTheme = 'dark') => {
  const isDark = theme === 'dark' || (theme === 'auto' && 
    typeof window !== 'undefined' && 
    window.matchMedia('(prefers-color-scheme: dark)').matches);
  
  return {
    ...teslaRechartsTheme,
    colors: teslaChartColors.primary,
    background: isDark ? teslaChartColors.background.dark : teslaChartColors.background.light,
    text: {
      primary: isDark ? teslaChartColors.text.primary : '#1e293b',
      secondary: isDark ? teslaChartColors.text.secondary : 'rgba(30, 41, 59, 0.7)',
      muted: isDark ? teslaChartColors.text.muted : 'rgba(30, 41, 59, 0.5)',
    },
    grid: {
      ...teslaRechartsTheme.grid,
      stroke: isDark ? teslaChartColors.background.grid : 'rgba(30, 41, 59, 0.1)',
    },
  };
};

// 導出所有配置
export default {
  colors: teslaChartColors,
  fonts: teslaChartFonts,
  theme: teslaRechartsTheme,
  animations: teslaChartAnimations,
  breakpoints: teslaChartBreakpoints,
  sizes: teslaChartSizes,
  typeConfigs: teslaChartTypeConfigs,
  getTeslaChartTheme,
};