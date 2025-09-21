/**
 * TeslaSkeleton - Tesla 風格骨架屏載入組件
 * 
 * 智能載入狀態組件，具有多種變體和動畫效果
 */

'use client';

import React, { forwardRef } from 'react';
import { useTeslaAnimation } from '@/hooks/use-tesla-animation';

// Tesla 骨架屏變體
export type TeslaSkeletonVariant = 
  | 'text' 
  | 'avatar' 
  | 'button' 
  | 'card' 
  | 'chart' 
  | 'table'
  | 'custom';

// Tesla 骨架屏尺寸
export type TeslaSkeletonSize = 'sm' | 'md' | 'lg' | 'xl';

// Tesla 骨架屏動畫類型
export type TeslaSkeletonAnimation = 
  | 'pulse' 
  | 'shimmer' 
  | 'wave' 
  | 'electric'
  | 'none';

// Tesla 骨架屏屬性
export interface TeslaSkeletonProps {
  variant?: TeslaSkeletonVariant;
  size?: TeslaSkeletonSize;
  animation?: TeslaSkeletonAnimation;
  width?: string | number;
  height?: string | number;
  count?: number;
  className?: string;
  rounded?: boolean;
  children?: React.ReactNode;
  
  // 進階配置
  gradient?: boolean;
  speed?: 'slow' | 'normal' | 'fast';
  direction?: 'ltr' | 'rtl';
  
  // 可訪問性
  'aria-label'?: string;
  'aria-describedby'?: string;
}

// 預設配置
const skeletonVariants = {
  text: {
    width: '100%',
    height: '1rem',
    rounded: true,
  },
  avatar: {
    width: '3rem',
    height: '3rem',
    rounded: true,
  },
  button: {
    width: '6rem',
    height: '2.5rem',
    rounded: true,
  },
  card: {
    width: '100%',
    height: '12rem',
    rounded: true,
  },
  chart: {
    width: '100%',
    height: '20rem',
    rounded: true,
  },
  table: {
    width: '100%',
    height: '2.5rem',
    rounded: false,
  },
  custom: {
    width: '100%',
    height: '1rem',
    rounded: false,
  },
};

const sizeConfigs = {
  sm: {
    text: { height: '0.75rem' },
    avatar: { width: '2rem', height: '2rem' },
    button: { height: '2rem' },
    card: { height: '8rem' },
    chart: { height: '16rem' },
    table: { height: '2rem' },
  },
  md: {
    text: { height: '1rem' },
    avatar: { width: '3rem', height: '3rem' },
    button: { height: '2.5rem' },
    card: { height: '12rem' },
    chart: { height: '20rem' },
    table: { height: '2.5rem' },
  },
  lg: {
    text: { height: '1.25rem' },
    avatar: { width: '4rem', height: '4rem' },
    button: { height: '3rem' },
    card: { height: '16rem' },
    chart: { height: '24rem' },
    table: { height: '3rem' },
  },
  xl: {
    text: { height: '1.5rem' },
    avatar: { width: '5rem', height: '5rem' },
    button: { height: '3.5rem' },
    card: { height: '20rem' },
    chart: { height: '28rem' },
    table: { height: '3.5rem' },
  },
};

const animationConfigs = {
  pulse: 'tesla-loading-pulse',
  shimmer: 'tesla-loading-shimmer',
  wave: 'tesla-skeleton-wave',
  electric: 'tesla-skeleton-electric',
  none: '',
};

const speedConfigs = {
  slow: '3s',
  normal: '2s',
  fast: '1s',
};

// 主要骨架屏組件
export const TeslaSkeleton = forwardRef<HTMLDivElement, TeslaSkeletonProps>(
  (
    {
      variant = 'text',
      size = 'md',
      animation = 'shimmer',
      width,
      height,
      count = 1,
      className = '',
      rounded = true,
      children,
      gradient = true,
      speed = 'normal',
      direction = 'ltr',
      'aria-label': ariaLabel = '載入中...',
      'aria-describedby': ariaDescribedBy,
    },
    ref
  ) => {
    const { shouldReduceAnimations } = useTeslaAnimation({
      variant: 'teslaEntrance',
    });

    // 計算最終尺寸
    const baseConfig = skeletonVariants[variant];
    const sizeConfig = sizeConfigs[size][variant] || {};
    
    const finalWidth = width || sizeConfig.width || baseConfig.width;
    const finalHeight = height || sizeConfig.height || baseConfig.height;
    const finalRounded = rounded ?? baseConfig.rounded;

    // 動畫類別
    const animationClass = shouldReduceAnimations ? '' : animationConfigs[animation];
    
    // 基礎樣式
    const baseClasses = [
      'bg-tesla-muted/40',
      'animate-pulse',
      finalRounded ? 'rounded-lg' : '',
      gradient ? 'bg-gradient-to-r from-tesla-muted/20 via-tesla-muted/40 to-tesla-muted/20' : '',
      animationClass,
      className,
    ].filter(Boolean).join(' ');

    // 樣式物件
    const style: React.CSSProperties = {
      width: finalWidth,
      height: finalHeight,
      animationDuration: shouldReduceAnimations ? undefined : speedConfigs[speed],
      animationDirection: direction === 'rtl' ? 'reverse' : 'normal',
    };

    // 渲染單個骨架元素
    const renderSkeleton = (index: number) => (
      <div
        key={index}
        ref={index === 0 ? ref : undefined}
        className={baseClasses}
        style={style}
        role="status"
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        aria-busy="true"
      >
        {children}
      </div>
    );

    // 多個骨架元素
    if (count > 1) {
      return (
        <div className="space-y-2">
          {Array.from({ length: count }, (_, index) => renderSkeleton(index))}
        </div>
      );
    }

    return renderSkeleton(0);
  }
);

TeslaSkeleton.displayName = 'TeslaSkeleton';

// 複合骨架屏組件 - 文字段落
interface TeslaSkeletonTextProps {
  lines?: number;
  lineHeights?: number[];
  className?: string;
  size?: TeslaSkeletonSize;
  animation?: TeslaSkeletonAnimation;
}

export const TeslaSkeletonText: React.FC<TeslaSkeletonTextProps> = ({
  lines = 3,
  lineHeights = [100, 90, 60], // 百分比
  className = '',
  size = 'md',
  animation = 'shimmer',
}) => {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }, (_, index) => {
        const widthPercent = lineHeights[index] || lineHeights[lineHeights.length - 1] || 100;
        return (
          <TeslaSkeleton
            key={index}
            variant="text"
            size={size}
            animation={animation}
            width={`${widthPercent}%`}
          />
        );
      })}
    </div>
  );
};

// 複合骨架屏組件 - 使用者資訊卡
interface TeslaSkeletonUserCardProps {
  showAvatar?: boolean;
  showBio?: boolean;
  className?: string;
  size?: TeslaSkeletonSize;
}

export const TeslaSkeletonUserCard: React.FC<TeslaSkeletonUserCardProps> = ({
  showAvatar = true,
  showBio = true,
  className = '',
  size = 'md',
}) => {
  return (
    <div className={`flex items-start gap-4 ${className}`}>
      {showAvatar && (
        <TeslaSkeleton variant="avatar" size={size} animation="pulse" />
      )}
      <div className="flex-1 space-y-2">
        <TeslaSkeleton variant="text" width="60%" size={size} />
        <TeslaSkeleton variant="text" width="40%" size={size} />
        {showBio && (
          <TeslaSkeletonText lines={2} lineHeights={[90, 70]} size={size} />
        )}
      </div>
    </div>
  );
};

// 複合骨架屏組件 - 表格
interface TeslaSkeletonTableProps {
  rows?: number;
  columns?: number;
  showHeader?: boolean;
  className?: string;
  size?: TeslaSkeletonSize;
}

export const TeslaSkeletonTable: React.FC<TeslaSkeletonTableProps> = ({
  rows = 5,
  columns = 4,
  showHeader = true,
  className = '',
  size = 'md',
}) => {
  return (
    <div className={`space-y-2 ${className}`}>
      {showHeader && (
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
          {Array.from({ length: columns }, (_, index) => (
            <TeslaSkeleton
              key={index}
              variant="text"
              height="1.5rem"
              size={size}
              animation="electric"
            />
          ))}
        </div>
      )}
      
      <div className="space-y-2">
        {Array.from({ length: rows }, (_, rowIndex) => (
          <div
            key={rowIndex}
            className="grid gap-4"
            style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
          >
            {Array.from({ length: columns }, (_, colIndex) => (
              <TeslaSkeleton
                key={colIndex}
                variant="table"
                size={size}
                animation="shimmer"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

// 複合骨架屏組件 - 圖表
interface TeslaSkeletonChartProps {
  type?: 'bar' | 'line' | 'pie' | 'area';
  showLegend?: boolean;
  showAxis?: boolean;
  className?: string;
  size?: TeslaSkeletonSize;
}

export const TeslaSkeletonChart: React.FC<TeslaSkeletonChartProps> = ({
  type = 'bar',
  showLegend = true,
  showAxis = true,
  className = '',
  size = 'md',
}) => {
  return (
    <div className={`space-y-4 ${className}`}>
      {/* 圖表標題 */}
      <TeslaSkeleton variant="text" width="40%" size={size} />
      
      {/* 圖例 */}
      {showLegend && (
        <div className="flex gap-4">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="flex items-center gap-2">
              <TeslaSkeleton width="1rem" height="1rem" rounded={false} />
              <TeslaSkeleton variant="text" width="4rem" size="sm" />
            </div>
          ))}
        </div>
      )}
      
      {/* 主要圖表區域 */}
      <div className="relative">
        <TeslaSkeleton
          variant="chart"
          size={size}
          animation="wave"
          gradient={true}
        />
        
        {/* 軸標籤 */}
        {showAxis && (
          <>
            {/* Y軸 */}
            <div className="absolute left-0 top-0 h-full flex flex-col justify-between py-4">
              {Array.from({ length: 5 }, (_, index) => (
                <TeslaSkeleton
                  key={index}
                  width="2rem"
                  height="0.75rem"
                  size="sm"
                />
              ))}
            </div>
            
            {/* X軸 */}
            <div className="absolute bottom-0 left-0 w-full flex justify-between px-4">
              {Array.from({ length: 6 }, (_, index) => (
                <TeslaSkeleton
                  key={index}
                  width="3rem"
                  height="0.75rem"
                  size="sm"
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// 智能骨架屏容器 - 根據內容自動選擇合適的骨架屏
interface TeslaSmartSkeletonProps {
  loading: boolean;
  children: React.ReactNode;
  type?: 'auto' | TeslaSkeletonVariant;
  fallback?: React.ReactNode;
  className?: string;
}

export const TeslaSmartSkeleton: React.FC<TeslaSmartSkeletonProps> = ({
  loading,
  children,
  type = 'auto',
  fallback,
  className = '',
}) => {
  if (!loading) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  // 自動檢測內容類型
  if (type === 'auto') {
    // 簡單的啟發式檢測
    const childrenString = React.Children.toArray(children).join('');
    
    if (childrenString.includes('table') || childrenString.includes('grid')) {
      return <TeslaSkeletonTable className={className} />;
    }
    
    if (childrenString.includes('chart') || childrenString.includes('graph')) {
      return <TeslaSkeletonChart className={className} />;
    }
    
    if (childrenString.includes('avatar') || childrenString.includes('user')) {
      return <TeslaSkeletonUserCard className={className} />;
    }
    
    // 預設為文字骨架
    return <TeslaSkeletonText className={className} />;
  }

  return (
    <TeslaSkeleton
      variant={type}
      className={className}
    />
  );
};

export default TeslaSkeleton;