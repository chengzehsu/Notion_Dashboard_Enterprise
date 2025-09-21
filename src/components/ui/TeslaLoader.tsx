/**
 * TeslaLoader - Tesla 風格載入指示器組件
 * 
 * 多種載入動畫變體，具有性能優化和無障礙支援
 */

'use client';

import React, { forwardRef, useEffect, useState } from 'react';
import { useTeslaAnimation } from '@/hooks/use-tesla-animation';

// Tesla 載入器變體
export type TeslaLoaderVariant = 
  | 'spinner'
  | 'dots'
  | 'bars'
  | 'pulse'
  | 'electric'
  | 'orbital'
  | 'matrix'
  | 'neural';

// Tesla 載入器尺寸
export type TeslaLoaderSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

// Tesla 載入器顏色主題
export type TeslaLoaderColor = 
  | 'electric' 
  | 'success' 
  | 'warning' 
  | 'error' 
  | 'info'
  | 'neutral';

// Tesla 載入器屬性
export interface TeslaLoaderProps {
  variant?: TeslaLoaderVariant;
  size?: TeslaLoaderSize;
  color?: TeslaLoaderColor;
  speed?: 'slow' | 'normal' | 'fast';
  className?: string;
  
  // 進階配置
  fullscreen?: boolean;
  overlay?: boolean;
  message?: string;
  progress?: number; // 0-100
  
  // 無障礙
  'aria-label'?: string;
  'aria-describedby'?: string;
  
  // 回調
  onComplete?: () => void;
}

// 尺寸配置
const sizeConfigs = {
  xs: {
    spinner: 'w-4 h-4',
    dots: 'gap-1',
    bars: 'gap-1',
    container: 'text-xs',
    dot: 'w-1 h-1',
    bar: 'w-1 h-4',
  },
  sm: {
    spinner: 'w-6 h-6',
    dots: 'gap-1.5',
    bars: 'gap-1.5',
    container: 'text-sm',
    dot: 'w-1.5 h-1.5',
    bar: 'w-1.5 h-6',
  },
  md: {
    spinner: 'w-8 h-8',
    dots: 'gap-2',
    bars: 'gap-2',
    container: 'text-base',
    dot: 'w-2 h-2',
    bar: 'w-2 h-8',
  },
  lg: {
    spinner: 'w-12 h-12',
    dots: 'gap-3',
    bars: 'gap-3',
    container: 'text-lg',
    dot: 'w-3 h-3',
    bar: 'w-3 h-12',
  },
  xl: {
    spinner: 'w-16 h-16',
    dots: 'gap-4',
    bars: 'gap-4',
    container: 'text-xl',
    dot: 'w-4 h-4',
    bar: 'w-4 h-16',
  },
};

// 顏色配置
const colorConfigs = {
  electric: {
    primary: 'text-tesla-electric-blue-400',
    secondary: 'text-tesla-electric-blue-300',
    bg: 'bg-tesla-electric-blue-400',
    glow: 'shadow-tesla-glow-electric',
  },
  success: {
    primary: 'text-tesla-neon-green-400',
    secondary: 'text-tesla-neon-green-300',
    bg: 'bg-tesla-neon-green-400',
    glow: 'shadow-tesla-glow-success',
  },
  warning: {
    primary: 'text-tesla-energy-orange-400',
    secondary: 'text-tesla-energy-orange-300',
    bg: 'bg-tesla-energy-orange-400',
    glow: 'shadow-tesla-glow-warning',
  },
  error: {
    primary: 'text-tesla-alert-red-400',
    secondary: 'text-tesla-alert-red-300',
    bg: 'bg-tesla-alert-red-400',
    glow: 'shadow-tesla-glow-error',
  },
  info: {
    primary: 'text-tesla-electric-blue-400',
    secondary: 'text-tesla-electric-blue-300',
    bg: 'bg-tesla-electric-blue-400',
    glow: 'shadow-tesla-glow-electric',
  },
  neutral: {
    primary: 'text-tesla-foreground',
    secondary: 'text-tesla-foreground/70',
    bg: 'bg-tesla-foreground',
    glow: 'shadow-tesla-md',
  },
};

// 速度配置
const speedConfigs = {
  slow: '2s',
  normal: '1s',
  fast: '0.5s',
};

// 旋轉器組件
const SpinnerLoader: React.FC<{
  size: TeslaLoaderSize;
  color: TeslaLoaderColor;
  speed: string;
}> = ({ size, color, speed }) => {
  const sizeClass = sizeConfigs[size].spinner;
  const colorClass = colorConfigs[color].primary;
  
  return (
    <div
      className={`${sizeClass} ${colorClass} animate-spin`}
      style={{ animationDuration: speed }}
    >
      <svg className="w-full h-full" viewBox="0 0 24 24" fill="none">
        <circle
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="32"
          strokeDashoffset="32"
          className="animate-spin"
        />
      </svg>
    </div>
  );
};

// 點陣載入器
const DotsLoader: React.FC<{
  size: TeslaLoaderSize;
  color: TeslaLoaderColor;
  speed: string;
}> = ({ size, color, speed }) => {
  const gapClass = sizeConfigs[size].dots;
  const dotClass = sizeConfigs[size].dot;
  const bgClass = colorConfigs[color].bg;
  
  return (
    <div className={`flex ${gapClass}`}>
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className={`${dotClass} ${bgClass} rounded-full animate-pulse`}
          style={{
            animationDuration: speed,
            animationDelay: `${index * 0.2}s`,
          }}
        />
      ))}
    </div>
  );
};

// 條狀載入器
const BarsLoader: React.FC<{
  size: TeslaLoaderSize;
  color: TeslaLoaderColor;
  speed: string;
}> = ({ size, color, speed }) => {
  const gapClass = sizeConfigs[size].bars;
  const barClass = sizeConfigs[size].bar;
  const bgClass = colorConfigs[color].bg;
  
  return (
    <div className={`flex items-end ${gapClass}`}>
      {[0, 1, 2, 3, 4].map((index) => (
        <div
          key={index}
          className={`${barClass} ${bgClass} animate-pulse rounded-sm`}
          style={{
            animationDuration: speed,
            animationDelay: `${index * 0.1}s`,
            transform: 'scaleY(0.3)',
          }}
        />
      ))}
    </div>
  );
};

// 脈衝載入器
const PulseLoader: React.FC<{
  size: TeslaLoaderSize;
  color: TeslaLoaderColor;
  speed: string;
}> = ({ size, color, speed }) => {
  const sizeClass = sizeConfigs[size].spinner;
  const bgClass = colorConfigs[color].bg;
  const glowClass = colorConfigs[color].glow;
  
  return (
    <div
      className={`${sizeClass} ${bgClass} ${glowClass} rounded-full animate-ping`}
      style={{ animationDuration: speed }}
    />
  );
};

// 電流載入器
const ElectricLoader: React.FC<{
  size: TeslaLoaderSize;
  color: TeslaLoaderColor;
  speed: string;
}> = ({ size, color, speed }) => {
  const sizeClass = sizeConfigs[size].spinner;
  const colorClass = colorConfigs[color].primary;
  
  return (
    <div className={`${sizeClass} ${colorClass} relative`}>
      <div 
        className="absolute inset-0 border-2 border-current rounded-full tesla-electric"
        style={{ animationDuration: speed }}
      />
      <div 
        className="absolute inset-2 border border-current rounded-full tesla-electric"
        style={{ 
          animationDuration: speed,
          animationDelay: '0.3s',
        }}
      />
    </div>
  );
};

// 軌道載入器
const OrbitalLoader: React.FC<{
  size: TeslaLoaderSize;
  color: TeslaLoaderColor;
  speed: string;
}> = ({ size, color, speed }) => {
  const sizeClass = sizeConfigs[size].spinner;
  const bgClass = colorConfigs[color].bg;
  
  return (
    <div className={`${sizeClass} relative`}>
      <div className="absolute inset-0 border border-tesla-border rounded-full" />
      <div 
        className={`absolute top-0 left-1/2 w-2 h-2 ${bgClass} rounded-full transform -translate-x-1/2 -translate-y-1/2 animate-spin`}
        style={{ 
          transformOrigin: '50% 200%',
          animationDuration: speed,
        }}
      />
    </div>
  );
};

// 矩陣載入器
const MatrixLoader: React.FC<{
  size: TeslaLoaderSize;
  color: TeslaLoaderColor;
  speed: string;
}> = ({ size, color, speed }) => {
  const colorClass = colorConfigs[color].primary;
  
  return (
    <div className={`${colorClass} font-mono text-sm tesla-matrix`}>
      <div 
        className="animate-pulse"
        style={{ animationDuration: speed }}
      >
        {['1', '0', '1', '0', '1'].map((char, index) => (
          <span
            key={index}
            className="inline-block mx-1"
            style={{ 
              animationDelay: `${index * 0.1}s`,
              opacity: Math.random() > 0.5 ? 1 : 0.3,
            }}
          >
            {char}
          </span>
        ))}
      </div>
    </div>
  );
};

// 神經網路載入器
const NeuralLoader: React.FC<{
  size: TeslaLoaderSize;
  color: TeslaLoaderColor;
  speed: string;
}> = ({ size, color, speed }) => {
  const sizeClass = sizeConfigs[size].spinner;
  const colorClass = colorConfigs[color].primary;
  
  return (
    <div className={`${sizeClass} ${colorClass} relative tesla-neural`}>
      <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 gap-1">
        {Array.from({ length: 9 }, (_, index) => (
          <div
            key={index}
            className="w-full h-full bg-current rounded-full animate-pulse"
            style={{
              animationDuration: speed,
              animationDelay: `${index * 0.1}s`,
              opacity: Math.random() > 0.5 ? 1 : 0.3,
            }}
          />
        ))}
      </div>
    </div>
  );
};

// 進度條組件
const ProgressBar: React.FC<{
  progress: number;
  size: TeslaLoaderSize;
  color: TeslaLoaderColor;
}> = ({ progress, size, color }) => {
  const bgClass = colorConfigs[color].bg;
  const heightClass = size === 'xs' ? 'h-1' : size === 'sm' ? 'h-2' : 'h-3';
  
  return (
    <div className={`w-full ${heightClass} bg-tesla-muted rounded-full overflow-hidden`}>
      <div
        className={`h-full ${bgClass} transition-all duration-300 ease-out`}
        style={{ width: `${Math.min(Math.max(progress, 0), 100)}%` }}
      />
    </div>
  );
};

// 主要載入器組件
export const TeslaLoader = forwardRef<HTMLDivElement, TeslaLoaderProps>(
  (
    {
      variant = 'spinner',
      size = 'md',
      color = 'electric',
      speed = 'normal',
      className = '',
      fullscreen = false,
      overlay = false,
      message,
      progress,
      'aria-label': ariaLabel = '載入中...',
      'aria-describedby': ariaDescribedBy,
      onComplete,
    },
    ref
  ) => {
    const [isVisible, setIsVisible] = useState(true);
    
    const { shouldReduceAnimations } = useTeslaAnimation({
      variant: 'teslaEntrance',
    });

    const speedValue = shouldReduceAnimations ? '0s' : speedConfigs[speed];
    const sizeConfig = sizeConfigs[size];
    const colorConfig = colorConfigs[color];

    // 處理完成回調
    useEffect(() => {
      if (progress === 100 && onComplete) {
        const timer = setTimeout(() => {
          onComplete();
          setIsVisible(false);
        }, 500);
        return () => clearTimeout(timer);
      }
    }, [progress, onComplete]);

    // 載入器內容渲染
    const renderLoader = () => {
      switch (variant) {
        case 'dots':
          return <DotsLoader size={size} color={color} speed={speedValue} />;
        case 'bars':
          return <BarsLoader size={size} color={color} speed={speedValue} />;
        case 'pulse':
          return <PulseLoader size={size} color={color} speed={speedValue} />;
        case 'electric':
          return <ElectricLoader size={size} color={color} speed={speedValue} />;
        case 'orbital':
          return <OrbitalLoader size={size} color={color} speed={speedValue} />;
        case 'matrix':
          return <MatrixLoader size={size} color={color} speed={speedValue} />;
        case 'neural':
          return <NeuralLoader size={size} color={color} speed={speedValue} />;
        default:
          return <SpinnerLoader size={size} color={color} speed={speedValue} />;
      }
    };

    if (!isVisible) return null;

    const loaderContent = (
      <div
        ref={ref}
        className={`flex flex-col items-center justify-center gap-4 ${sizeConfig.container} ${className}`}
        role="status"
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        aria-live="polite"
        aria-busy="true"
      >
        {/* 載入動畫 */}
        <div className="flex items-center justify-center">
          {renderLoader()}
        </div>

        {/* 進度條 */}
        {typeof progress === 'number' && (
          <div className="w-full max-w-xs">
            <ProgressBar progress={progress} size={size} color={color} />
            <div className={`text-center mt-2 ${colorConfig.secondary} text-sm`}>
              {progress.toFixed(0)}%
            </div>
          </div>
        )}

        {/* 載入訊息 */}
        {message && (
          <div className={`${colorConfig.secondary} text-center max-w-xs`}>
            {message}
          </div>
        )}
      </div>
    );

    // 全螢幕載入
    if (fullscreen) {
      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {overlay && (
            <div className="absolute inset-0 bg-tesla-background/80 backdrop-blur-sm" />
          )}
          <div className="relative z-10">
            {loaderContent}
          </div>
        </div>
      );
    }

    return loaderContent;
  }
);

TeslaLoader.displayName = 'TeslaLoader';

// 載入器包裝組件 - 用於條件載入
interface TeslaLoadingWrapperProps {
  loading: boolean;
  children: React.ReactNode;
  loader?: React.ReactNode;
  fallback?: React.ReactNode;
  delay?: number;
}

export const TeslaLoadingWrapper: React.FC<TeslaLoadingWrapperProps> = ({
  loading,
  children,
  loader,
  fallback,
  delay = 0,
}) => {
  const [showLoader, setShowLoader] = useState(false);

  useEffect(() => {
    if (loading) {
      if (delay > 0) {
        const timer = setTimeout(() => setShowLoader(true), delay);
        return () => clearTimeout(timer);
      } else {
        setShowLoader(true);
      }
    } else {
      setShowLoader(false);
    }
  }, [loading, delay]);

  if (loading && showLoader) {
    return loader ? <>{loader}</> : <TeslaLoader />;
  }

  if (loading && !showLoader) {
    return fallback ? <>{fallback}</> : null;
  }

  return <>{children}</>;
};

// 全域載入器 Hook
export const useTeslaLoader = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string>();
  const [progress, setProgress] = useState<number>();

  const startLoading = (msg?: string) => {
    setLoading(true);
    setMessage(msg);
    setProgress(undefined);
  };

  const updateProgress = (value: number, msg?: string) => {
    setProgress(value);
    if (msg) setMessage(msg);
  };

  const stopLoading = () => {
    setLoading(false);
    setMessage(undefined);
    setProgress(undefined);
  };

  return {
    loading,
    message,
    progress,
    startLoading,
    updateProgress,
    stopLoading,
  };
};

export default TeslaLoader;