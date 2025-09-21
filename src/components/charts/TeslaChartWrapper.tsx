/**
 * TeslaChartWrapper - Tesla 風格圖表包裝組件
 * 
 * 統一的 Recharts 包裝器，具有 Tesla 動畫和主題系統
 */

'use client';

import React, { forwardRef, useEffect, useState, useMemo } from 'react';
import { ResponsiveContainer } from 'recharts';
import { useTeslaAnimation } from '@/hooks/use-tesla-animation';
import { useTeslaTheme } from '@/components/theme/TeslaThemeProvider';
import { TeslaCard } from '@/components/ui/TeslaCard';
import { TeslaSkeleton } from '@/components/ui/TeslaSkeleton';
import { getTeslaChartTheme, teslaChartSizes, teslaChartBreakpoints } from './TeslaChartTheme';

// Tesla 圖表類型
export type TeslaChartType = 'bar' | 'line' | 'area' | 'pie' | 'donut' | 'scatter' | 'radar';

// Tesla 圖表尺寸
export type TeslaChartSize = 'sm' | 'md' | 'lg' | 'xl' | 'auto';

// Tesla 圖表包裝器屬性
export interface TeslaChartWrapperProps {
  children: React.ReactNode;
  type?: TeslaChartType;
  size?: TeslaChartSize;
  height?: number | string;
  width?: number | string;
  title?: string;
  subtitle?: string;
  loading?: boolean;
  error?: string | null;
  className?: string;
  
  // 動畫控制
  enableAnimation?: boolean;
  animationDuration?: number;
  staggered?: boolean;
  
  // 互動控制
  interactive?: boolean;
  zoomable?: boolean;
  exportable?: boolean;
  
  // 無障礙
  'aria-label'?: string;
  'aria-describedby'?: string;
  
  // 回調
  onLoad?: () => void;
  onError?: (error: Error) => void;
  onExport?: (type: 'png' | 'svg' | 'pdf') => void;
}

// 響應式尺寸 Hook
const useResponsiveSize = (size: TeslaChartSize, customHeight?: number | string) => {
  const [screenSize, setScreenSize] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  const [dimensions, setDimensions] = useState({ width: '100%', height: 400 });

  useEffect(() => {
    const updateScreenSize = () => {
      const width = window.innerWidth;
      if (width < teslaChartBreakpoints.mobile) {
        setScreenSize('mobile');
      } else if (width < teslaChartBreakpoints.tablet) {
        setScreenSize('tablet');
      } else {
        setScreenSize('desktop');
      }
    };

    updateScreenSize();
    window.addEventListener('resize', updateScreenSize);
    return () => window.removeEventListener('resize', updateScreenSize);
  }, []);

  useEffect(() => {
    if (size === 'auto') {
      const config = teslaChartSizes[screenSize];
      setDimensions({
        width: '100%',
        height: Number(customHeight) || config.height,
      });
    } else {
      const sizeMap = {
        sm: { width: '100%', height: Number(customHeight) || 200 },
        md: { width: '100%', height: Number(customHeight) || 300 },
        lg: { width: '100%', height: Number(customHeight) || 400 },
        xl: { width: '100%', height: Number(customHeight) || 500 },
      };
      setDimensions(sizeMap[size]);
    }
  }, [size, screenSize, customHeight]);

  return { dimensions, screenSize };
};

// 圖表標題組件
const ChartHeader: React.FC<{
  title?: string;
  subtitle?: string;
  exportable?: boolean;
  onExport?: (type: 'png' | 'svg' | 'pdf') => void;
}> = ({ title, subtitle, exportable, onExport }) => {
  if (!title && !subtitle && !exportable) return null;

  return (
    <div className="flex items-start justify-between mb-4">
      <div>
        {title && (
          <h3 className="text-lg font-semibold text-tesla-foreground tesla-gradient-text">
            {title}
          </h3>
        )}
        {subtitle && (
          <p className="text-sm text-tesla-foreground/70 mt-1">
            {subtitle}
          </p>
        )}
      </div>
      
      {exportable && onExport && (
        <div className="flex gap-2">
          <button
            onClick={() => onExport('png')}
            className="px-2 py-1 text-xs bg-tesla-card hover:bg-tesla-muted rounded border border-tesla-border transition-colors"
            aria-label="導出 PNG"
          >
            PNG
          </button>
          <button
            onClick={() => onExport('svg')}
            className="px-2 py-1 text-xs bg-tesla-card hover:bg-tesla-muted rounded border border-tesla-border transition-colors"
            aria-label="導出 SVG"
          >
            SVG
          </button>
        </div>
      )}
    </div>
  );
};

// 錯誤狀態組件
const ChartError: React.FC<{ error: string; height: number | string }> = ({ error, height }) => (
  <div 
    className="flex items-center justify-center bg-tesla-card border border-tesla-border rounded-lg"
    style={{ height }}
  >
    <div className="text-center">
      <div className="text-tesla-alert-red-400 mb-2">
        <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 19c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      </div>
      <p className="text-tesla-alert-red-400 text-sm font-medium">圖表載入失敗</p>
      <p className="text-tesla-foreground/60 text-xs mt-1">{error}</p>
    </div>
  </div>
);

// 主要圖表包裝組件
export const TeslaChartWrapper = forwardRef<HTMLDivElement, TeslaChartWrapperProps>(
  (
    {
      children,
      type = 'line',
      size = 'md',
      height,
      width,
      title,
      subtitle,
      loading = false,
      error = null,
      className = '',
      enableAnimation = true,
      animationDuration = 800,
      staggered = false,
      interactive = true,
      zoomable = false,
      exportable = false,
      'aria-label': ariaLabel,
      'aria-describedby': ariaDescribedBy,
      onLoad,
      onError,
      onExport,
    },
    ref
  ) => {
    const { theme } = useTeslaTheme();
    const { dimensions, screenSize } = useResponsiveSize(size, height);
    const [isLoaded, setIsLoaded] = useState(false);
    
    const { 
      getAnimationClasses,
      shouldReduceAnimations 
    } = useTeslaAnimation({
      variant: 'teslaEntrance',
      delay: staggered ? 200 : 0,
    });

    // 圖表主題配置
    const chartTheme = useMemo(() => getTeslaChartTheme(theme as any), [theme]);
    
    // 處理載入完成
    useEffect(() => {
      if (!loading && !error) {
        const timer = setTimeout(() => {
          setIsLoaded(true);
          onLoad?.();
        }, 100);
        return () => clearTimeout(timer);
      }
    }, [loading, error, onLoad]);

    // 處理錯誤
    useEffect(() => {
      if (error && onError) {
        onError(new Error(error));
      }
    }, [error, onError]);

    // 動畫樣式類別
    const animationClasses = useMemo(() => {
      if (!enableAnimation || shouldReduceAnimations) return '';
      
      const baseClasses = 'tesla-chart-animate';
      const typeClass = `tesla-chart-${type}`;
      
      return `${baseClasses} ${typeClass} ${getAnimationClasses()}`;
    }, [enableAnimation, shouldReduceAnimations, type, getAnimationClasses]);

    // 容器樣式
    const containerStyle: React.CSSProperties = {
      width: width || dimensions.width,
      height: height || dimensions.height,
      '--tesla-animation-duration': shouldReduceAnimations ? '0s' : `${animationDuration}ms`,
    } as React.CSSProperties;

    // 載入狀態
    if (loading) {
      return (
        <TeslaCard className={className} ref={ref}>
          <ChartHeader 
            title={title} 
            subtitle={subtitle} 
            exportable={exportable} 
            onExport={onExport} 
          />
          <TeslaSkeleton 
            variant="chart" 
            height={dimensions.height}
            animation="shimmer"
          />
        </TeslaCard>
      );
    }

    // 錯誤狀態
    if (error) {
      return (
        <TeslaCard className={className} ref={ref}>
          <ChartHeader 
            title={title} 
            subtitle={subtitle} 
            exportable={exportable} 
            onExport={onExport} 
          />
          <ChartError error={error} height={dimensions.height} />
        </TeslaCard>
      );
    }

    return (
      <TeslaCard 
        className={`tesla-chart-container ${animationClasses} ${className}`}
        ref={ref}
        role="img"
        aria-label={ariaLabel || `${title || '圖表'} - ${type} 圖`}
        aria-describedby={ariaDescribedBy}
      >
        <ChartHeader 
          title={title} 
          subtitle={subtitle} 
          exportable={exportable} 
          onExport={onExport} 
        />
        
        <div 
          className={`relative ${interactive ? 'tesla-chart-interactive' : ''}`}
          style={containerStyle}
        >
          {/* Recharts 容器 */}
          <ResponsiveContainer width="100%" height="100%">
            {React.cloneElement(children as React.ReactElement, {
              // 傳遞 Tesla 主題配置
              margin: teslaChartSizes[screenSize].margin,
              
              // 動畫配置
              isAnimationActive: enableAnimation && !shouldReduceAnimations,
              animationDuration: shouldReduceAnimations ? 0 : animationDuration,
              animationEasing: 'cubic-bezier(0.23, 1, 0.32, 1)',
              
              // 互動配置
              ...(interactive && {
                cursor: 'crosshair',
              }),
              
              // 主題配置
              ...(chartTheme && {
                className: `tesla-chart tesla-chart-${type}`,
              }),
            })}
          </ResponsiveContainer>
          
          {/* 縮放控制 */}
          {zoomable && (
            <div className="absolute top-2 right-2 flex gap-1">
              <button 
                className="p-1 bg-tesla-card/80 hover:bg-tesla-muted/80 rounded border border-tesla-border/50 backdrop-blur transition-colors"
                aria-label="放大"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                </svg>
              </button>
              <button 
                className="p-1 bg-tesla-card/80 hover:bg-tesla-muted/80 rounded border border-tesla-border/50 backdrop-blur transition-colors"
                aria-label="縮小"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
                </svg>
              </button>
            </div>
          )}
          
          {/* 載入狀態遮罩 */}
          {!isLoaded && (
            <div className="absolute inset-0 bg-tesla-background/50 backdrop-blur-sm flex items-center justify-center rounded-lg">
              <div className="text-tesla-foreground/70 text-sm">渲染中...</div>
            </div>
          )}
        </div>
      </TeslaCard>
    );
  }
);

TeslaChartWrapper.displayName = 'TeslaChartWrapper';

export default TeslaChartWrapper;