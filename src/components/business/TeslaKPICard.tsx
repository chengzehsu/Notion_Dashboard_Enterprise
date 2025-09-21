/**
 * TeslaKPICard - Tesla 風格業務指標卡片
 * 
 * 專為業務指標設計的視覺化組件，具有數字動畫、趨勢指示和 Tesla 美學
 */

'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { TeslaCard } from '@/components/ui/TeslaCard';
import { TeslaCounter, TeslaLoading } from '@/components/animations/TeslaAnimationEngine';
import { useTeslaAnimation } from '@/hooks/use-tesla-animation';

// 趨勢方向
export type TeslaTrend = 'up' | 'down' | 'stable' | 'unknown';

// KPI 狀態
export type TeslaKPIStatus = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

// 數字格式化函數類型
export type TeslaNumberFormatter = (value: number) => string;

// Tesla KPI 卡片屬性
export interface TeslaKPICardProps {
  // 基本資訊
  label: string;
  value: number;
  previousValue?: number;
  target?: number;
  
  // 顯示控制
  formatter?: TeslaNumberFormatter;
  precision?: number;
  prefix?: string;
  suffix?: string;
  
  // 趨勢和變化
  trend?: TeslaTrend;
  changePercent?: number;
  changeValue?: number;
  showTrend?: boolean;
  
  // 視覺狀態
  status?: TeslaKPIStatus;
  loading?: boolean;
  
  // 圖標和裝飾
  icon?: React.ReactNode;
  subtitle?: string;
  description?: string;
  
  // 樣式自定義
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'minimal' | 'gradient' | 'glow';
  className?: string;
  
  // 動畫控制
  enableCountAnimation?: boolean;
  animationDuration?: number;
  animationDelay?: number;
  
  // 互動
  onClick?: () => void;
  onHover?: (isHovering: boolean) => void;
}

// 預設格式化函數
const defaultFormatters: Record<string, TeslaNumberFormatter> = {
  number: (value: number) => value.toLocaleString(),
  currency: (value: number) => `NT$ ${value.toLocaleString()}`,
  percent: (value: number) => `${value.toFixed(1)}%`,
  decimal: (value: number) => value.toFixed(2),
  compact: (value: number) => {
    if (value >= 1e9) return `${(value / 1e9).toFixed(1)}B`;
    if (value >= 1e6) return `${(value / 1e6).toFixed(1)}M`;
    if (value >= 1e3) return `${(value / 1e3).toFixed(1)}K`;
    return value.toString();
  },
};

// 趨勢圖標組件
const TrendIcon: React.FC<{ trend: TeslaTrend; className?: string }> = ({ trend, className = '' }) => {
  const icons = {
    up: (
      <svg className={`w-4 h-4 ${className}`} fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
      </svg>
    ),
    down: (
      <svg className={`w-4 h-4 ${className}`} fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M16.707 10.293a1 1 0 010 1.414l-6 6a1 1 0 01-1.414 0l-6-6a1 1 0 111.414-1.414L9 14.586V3a1 1 0 012 0v11.586l4.293-4.293a1 1 0 011.414 0z" clipRule="evenodd" />
      </svg>
    ),
    stable: (
      <svg className={`w-4 h-4 ${className}`} fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
      </svg>
    ),
    unknown: (
      <svg className={`w-4 h-4 ${className}`} fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
      </svg>
    ),
  };

  return icons[trend] || icons.unknown;
};

// 狀態配色
const statusColors = {
  success: {
    primary: 'text-tesla-neon-green-500',
    secondary: 'text-tesla-neon-green-400',
    bg: 'bg-tesla-neon-green-500/10',
    border: 'border-tesla-neon-green-500/20',
    glow: 'shadow-tesla-glow-success',
  },
  warning: {
    primary: 'text-tesla-energy-orange-500',
    secondary: 'text-tesla-energy-orange-400',
    bg: 'bg-tesla-energy-orange-500/10',
    border: 'border-tesla-energy-orange-500/20',
    glow: 'shadow-tesla-glow-warning',
  },
  danger: {
    primary: 'text-tesla-alert-red-500',
    secondary: 'text-tesla-alert-red-400',
    bg: 'bg-tesla-alert-red-500/10',
    border: 'border-tesla-alert-red-500/20',
    glow: 'shadow-tesla-glow-error',
  },
  info: {
    primary: 'text-tesla-electric-blue-500',
    secondary: 'text-tesla-electric-blue-400',
    bg: 'bg-tesla-electric-blue-500/10',
    border: 'border-tesla-electric-blue-500/20',
    glow: 'shadow-tesla-glow-electric',
  },
  neutral: {
    primary: 'text-tesla-foreground',
    secondary: 'text-tesla-foreground/70',
    bg: 'bg-tesla-muted/20',
    border: 'border-tesla-border',
    glow: 'shadow-tesla-md',
  },
};

// 趨勢配色
const trendColors = {
  up: 'text-tesla-neon-green-500',
  down: 'text-tesla-alert-red-500',
  stable: 'text-tesla-steel',
  unknown: 'text-tesla-steel',
};

// 尺寸配置
const sizeConfigs = {
  sm: {
    card: 'p-4',
    value: 'text-2xl font-bold',
    label: 'text-sm font-medium',
    subtitle: 'text-xs',
    icon: 'w-6 h-6',
    trend: 'text-sm',
  },
  md: {
    card: 'p-6',
    value: 'text-3xl font-bold',
    label: 'text-base font-medium',
    subtitle: 'text-sm',
    icon: 'w-8 h-8',
    trend: 'text-base',
  },
  lg: {
    card: 'p-8',
    value: 'text-4xl font-bold',
    label: 'text-lg font-medium',
    subtitle: 'text-base',
    icon: 'w-10 h-10',
    trend: 'text-lg',
  },
  xl: {
    card: 'p-10',
    value: 'text-5xl font-bold',
    label: 'text-xl font-medium',
    subtitle: 'text-lg',
    icon: 'w-12 h-12',
    trend: 'text-xl',
  },
};

// 主要 KPI 卡片組件
export const TeslaKPICard: React.FC<TeslaKPICardProps> = ({
  label,
  value,
  previousValue,
  target,
  formatter = defaultFormatters.number,
  precision = 0,
  prefix = '',
  suffix = '',
  trend,
  changePercent,
  changeValue,
  showTrend = true,
  status = 'neutral',
  loading = false,
  icon,
  subtitle,
  description,
  size = 'md',
  variant = 'default',
  className = '',
  enableCountAnimation = true,
  animationDuration = 1000,
  animationDelay = 0,
  onClick,
  onHover,
}) => {
  // 動畫和狀態
  const [isHovering, setIsHovering] = useState(false);
  const [displayValue, setDisplayValue] = useState(enableCountAnimation ? 0 : value);

  const { 
    getAnimationClasses, 
    shouldReduceAnimations 
  } = useTeslaAnimation({
    variant: 'teslaEntrance',
    delay: animationDelay,
  });

  // 數字動畫效果
  useEffect(() => {
    if (!enableCountAnimation || shouldReduceAnimations) {
      setDisplayValue(value);
      return;
    }

    const startTime = Date.now();
    const startValue = displayValue;
    const difference = value - startValue;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / animationDuration, 1);
      
      // Tesla 特色緩動函數
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentValue = startValue + (difference * easeOut);
      
      setDisplayValue(currentValue);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    const timeout = setTimeout(() => {
      requestAnimationFrame(animate);
    }, animationDelay);

    return () => clearTimeout(timeout);
  }, [value, enableCountAnimation, animationDuration, animationDelay, shouldReduceAnimations, displayValue]);

  // 計算趨勢和變化
  const calculatedTrend = useMemo(() => {
    if (trend) return trend;
    if (previousValue === undefined) return 'unknown';
    
    if (value > previousValue) return 'up';
    if (value < previousValue) return 'down';
    return 'stable';
  }, [trend, value, previousValue]);

  const calculatedChangePercent = useMemo(() => {
    if (changePercent !== undefined) return changePercent;
    if (previousValue === undefined || previousValue === 0) return 0;
    
    return ((value - previousValue) / previousValue) * 100;
  }, [changePercent, value, previousValue]);

  const calculatedChangeValue = useMemo(() => {
    if (changeValue !== undefined) return changeValue;
    if (previousValue === undefined) return 0;
    
    return value - previousValue;
  }, [changeValue, value, previousValue]);

  // 動態狀態計算
  const dynamicStatus = useMemo(() => {
    if (status !== 'neutral') return status;
    
    if (target) {
      const progress = value / target;
      if (progress >= 1) return 'success';
      if (progress >= 0.8) return 'info';
      if (progress >= 0.6) return 'warning';
      return 'danger';
    }
    
    if (calculatedTrend === 'up') return 'success';
    if (calculatedTrend === 'down') return 'warning';
    return 'neutral';
  }, [status, value, target, calculatedTrend]);

  // 樣式配置
  const sizeConfig = sizeConfigs[size];
  const statusConfig = statusColors[dynamicStatus];
  
  // 卡片變體樣式
  const variantClasses = useMemo(() => {
    const base = 'transition-all duration-300';
    
    switch (variant) {
      case 'minimal':
        return `${base} border-0 bg-transparent shadow-none`;
      case 'gradient':
        return `${base} bg-gradient-to-br from-tesla-card to-tesla-muted/50`;
      case 'glow':
        return `${base} ${statusConfig.glow}`;
      default:
        return base;
    }
  }, [variant, statusConfig.glow]);

  // 互動處理
  const handleMouseEnter = () => {
    setIsHovering(true);
    onHover?.(true);
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    onHover?.(false);
  };

  // 載入狀態
  if (loading) {
    return (
      <TeslaCard
        variant="default"
        className={`${sizeConfig.card} ${className}`}
        animation="pulse"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="h-4 bg-tesla-muted rounded w-24 animate-pulse" />
            {icon && <div className={`${sizeConfig.icon} bg-tesla-muted rounded animate-pulse`} />}
          </div>
          <div className="h-8 bg-tesla-muted rounded w-32 animate-pulse" />
          {showTrend && (
            <div className="flex items-center gap-2">
              <div className="h-3 bg-tesla-muted rounded w-16 animate-pulse" />
              <div className="h-3 bg-tesla-muted rounded w-12 animate-pulse" />
            </div>
          )}
        </div>
      </TeslaCard>
    );
  }

  return (
    <TeslaCard
      variant={variant === 'minimal' ? 'minimal' : 'default'}
      className={`
        ${sizeConfig.card} 
        ${variantClasses}
        ${isHovering ? 'transform -translate-y-1' : ''}
        ${onClick ? 'cursor-pointer' : ''}
        ${getAnimationClasses()}
        ${className}
      `}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* 頭部：標籤和圖標 */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex-1">
          <h3 className={`${sizeConfig.label} text-tesla-foreground/90`}>
            {label}
          </h3>
          {subtitle && (
            <p className={`${sizeConfig.subtitle} text-tesla-foreground/60 mt-1`}>
              {subtitle}
            </p>
          )}
        </div>
        {icon && (
          <div className={`${sizeConfig.icon} ${statusConfig.primary} flex-shrink-0`}>
            {icon}
          </div>
        )}
      </div>

      {/* 主要數值 */}
      <div className="mb-3">
        <div className={`${sizeConfig.value} ${statusConfig.primary} font-tesla-numeric tracking-tight`}>
          {prefix}
          <TeslaCounter
            value={displayValue}
            duration={animationDuration}
            format={formatter}
          />
          {suffix}
        </div>
        
        {/* 目標進度 */}
        {target && (
          <div className="mt-2">
            <div className="flex justify-between items-center text-sm text-tesla-foreground/60 mb-1">
              <span>進度</span>
              <span>{formatter(target)}</span>
            </div>
            <div className="w-full bg-tesla-muted rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-1000 ${statusConfig.primary.replace('text-', 'bg-')}`}
                style={{ width: `${Math.min((value / target) * 100, 100)}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* 趨勢和變化 */}
      {showTrend && (calculatedChangePercent !== 0 || calculatedChangeValue !== 0) && (
        <div className="flex items-center gap-2">
          <div className={`flex items-center gap-1 ${trendColors[calculatedTrend]}`}>
            <TrendIcon trend={calculatedTrend} />
            <span className={`${sizeConfig.trend} font-medium`}>
              {Math.abs(calculatedChangePercent).toFixed(1)}%
            </span>
          </div>
          <span className="text-tesla-foreground/60 text-sm">
            ({calculatedChangeValue > 0 ? '+' : ''}{formatter(calculatedChangeValue)})
          </span>
        </div>
      )}

      {/* 描述 */}
      {description && (
        <p className={`${sizeConfig.subtitle} text-tesla-foreground/60 mt-3 leading-relaxed`}>
          {description}
        </p>
      )}
    </TeslaCard>
  );
};

// KPI 卡片組 - 用於展示多個相關指標
interface TeslaKPIGridProps {
  children: React.ReactNode;
  columns?: 1 | 2 | 3 | 4 | 5 | 6;
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const TeslaKPIGrid: React.FC<TeslaKPIGridProps> = ({
  children,
  columns = 3,
  gap = 'md',
  className = '',
}) => {
  const gapClasses = {
    sm: 'gap-3',
    md: 'gap-6',
    lg: 'gap-8',
  };

  const columnClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
    5: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5',
    6: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6',
  };

  return (
    <div className={`grid ${columnClasses[columns]} ${gapClasses[gap]} ${className}`}>
      {children}
    </div>
  );
};

// 簡化的 KPI 指標組件
interface TeslaKPIIndicatorProps {
  label: string;
  value: number;
  status: TeslaKPIStatus;
  size?: 'sm' | 'md';
  formatter?: TeslaNumberFormatter;
}

export const TeslaKPIIndicator: React.FC<TeslaKPIIndicatorProps> = ({
  label,
  value,
  status,
  size = 'sm',
  formatter = defaultFormatters.number,
}) => {
  const statusConfig = statusColors[status];
  const sizeConfig = sizeConfigs[size];

  return (
    <div className={`flex items-center gap-3 ${sizeConfig.card} rounded-lg ${statusConfig.bg} ${statusConfig.border} border`}>
      <div className={`w-3 h-3 rounded-full ${statusConfig.primary.replace('text-', 'bg-')}`} />
      <div className="flex-1">
        <div className={`${sizeConfig.label} text-tesla-foreground/90`}>{label}</div>
        <div className={`${sizeConfig.value} ${statusConfig.primary} font-tesla-numeric`}>
          {formatter(value)}
        </div>
      </div>
    </div>
  );
};

// 導出預設格式化函數
export { defaultFormatters };

export default TeslaKPICard;