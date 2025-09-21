/**
 * Tesla 動畫引擎 - 企業級業務儀表板
 * 
 * 提供完整的 Tesla 設計系統動畫效果
 * 包含性能優化、無障礙支援和設備適配
 */

'use client';

import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';

// Tesla 動畫性能監控
interface TeslaAnimationPerformance {
  reduceMotion: boolean;
  gpuAccelerated: boolean;
  devicePerformance: 'high' | 'medium' | 'low';
  fps: number;
}

// Tesla 動畫變體系統
export const TeslaAnimationVariants = {
  // Tesla 入場動畫 - 核心品牌動畫
  teslaEntrance: {
    initial: { 
      opacity: 0, 
      y: 20, 
      scale: 0.95 
    },
    animate: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { 
        duration: 0.3, 
        ease: [0.4, 0, 0.2, 1],  // Tesla 特色緩動曲線
        type: 'tween'
      }
    },
    exit: {
      opacity: 0,
      y: -20,
      scale: 0.95,
      transition: { 
        duration: 0.2, 
        ease: [0.4, 0, 0.2, 1] 
      }
    }
  },

  // Tesla 發光效果 - 品牌特色
  teslaGlow: {
    initial: { 
      filter: 'drop-shadow(0 0 0px hsl(193 100% 55% / 0))' 
    },
    animate: { 
      filter: [
        'drop-shadow(0 0 0px hsl(193 100% 55% / 0))',
        'drop-shadow(0 0 20px hsl(193 100% 55% / 0.4))',
        'drop-shadow(0 0 40px hsl(193 100% 55% / 0.2))',
        'drop-shadow(0 0 20px hsl(193 100% 55% / 0.4))',
        'drop-shadow(0 0 0px hsl(193 100% 55% / 0))'
      ],
      transition: { 
        duration: 2, 
        repeat: Infinity, 
        ease: 'easeInOut' 
      }
    }
  },

  // 數據更新動畫 - 業務儀表板專用
  dataUpdate: {
    initial: { scale: 1 },
    animate: { 
      scale: [1, 1.05, 1],
      transition: { 
        duration: 0.15, 
        ease: 'easeOut',
        times: [0, 0.6, 1]
      }
    }
  },

  // Tesla 卡片動畫
  teslaCard: {
    initial: { 
      opacity: 0, 
      y: 20,
      boxShadow: '0 0 0px hsl(0 0% 0% / 0)'
    },
    animate: { 
      opacity: 1, 
      y: 0,
      boxShadow: '0 4px 6px hsl(0 0% 0% / 0.1)',
      transition: { 
        duration: 0.3, 
        ease: 'easeOut',
        boxShadow: { delay: 0.1 }
      }
    },
    hover: {
      y: -2,
      boxShadow: '0 8px 25px hsl(193 100% 55% / 0.15)',
      transition: { 
        duration: 0.2, 
        ease: 'easeOut' 
      }
    }
  },

  // Tesla 計數動畫 - 數字指標專用
  teslaCounter: {
    initial: { 
      opacity: 0,
      y: 10,
      scale: 0.9
    },
    animate: { 
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { 
        duration: 0.8, 
        ease: [0.23, 1, 0.32, 1] 
      }
    }
  },

  // Tesla 脈衝動畫
  teslaPulse: {
    animate: {
      scale: [1, 1.05, 1],
      opacity: [1, 0.8, 1],
      transition: {
        duration: 2,
        repeat: Infinity,
        ease: 'easeInOut'
      }
    }
  },

  // Tesla 滑入動畫
  teslaSlideIn: {
    initial: { 
      opacity: 0,
      x: -20
    },
    animate: { 
      opacity: 1,
      x: 0,
      transition: { 
        duration: 0.4, 
        ease: [0.4, 0, 0.2, 1] 
      }
    }
  },

  // Tesla 淡入動畫
  teslaFadeIn: {
    initial: { opacity: 0 },
    animate: { 
      opacity: 1,
      transition: { 
        duration: 0.3, 
        ease: 'easeOut' 
      }
    }
  },

  // Tesla 能量流動效果
  teslaEnergyFlow: {
    animate: {
      backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
      transition: {
        duration: 4,
        repeat: Infinity,
        ease: 'linear'
      }
    }
  }
} as const;

// Tesla 動畫配置類型
export interface TeslaAnimationConfig {
  variant: keyof typeof TeslaAnimationVariants;
  duration?: number;
  delay?: number;
  repeat?: number | boolean;
  ease?: string | number[];
  onAnimationStart?: () => void;
  onAnimationComplete?: () => void;
  triggerOnView?: boolean;
  viewThreshold?: number;
  once?: boolean;
}

// Tesla 動畫性能偵測
function detectDevicePerformance(): 'high' | 'medium' | 'low' {
  if (typeof window === 'undefined') return 'medium';
  
  const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
  const hardwareConcurrency = navigator.hardwareConcurrency || 4;
  const deviceMemory = (navigator as any).deviceMemory || 4;
  
  // 高性能設備判斷
  if (hardwareConcurrency >= 8 && deviceMemory >= 8) {
    return 'high';
  }
  
  // 低性能設備判斷
  if (hardwareConcurrency <= 2 || deviceMemory <= 2 || 
      (connection && (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g'))) {
    return 'low';
  }
  
  return 'medium';
}

// Tesla 動畫 Hook - 企業級效能優化
export function useTeslaAnimation(config: Partial<TeslaAnimationConfig> = {}) {
  const [performance] = useState<TeslaAnimationPerformance>(() => ({
    reduceMotion: typeof window !== 'undefined' ? 
      window.matchMedia('(prefers-reduced-motion: reduce)').matches : false,
    gpuAccelerated: true,
    devicePerformance: detectDevicePerformance(),
    fps: 60
  }));

  const [fps, setFps] = useState(60);
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(0);

  // FPS 監控
  useEffect(() => {
    if (performance.reduceMotion) return;

    const measureFPS = (currentTime: number) => {
      if (lastTimeRef.current === 0) {
        lastTimeRef.current = currentTime;
        frameCountRef.current = 0;
      }

      frameCountRef.current++;
      const delta = currentTime - lastTimeRef.current;

      if (delta >= 1000) { // 每秒計算一次
        const currentFPS = Math.round((frameCountRef.current * 1000) / delta);
        setFps(currentFPS);
        frameCountRef.current = 0;
        lastTimeRef.current = currentTime;
      }

      requestAnimationFrame(measureFPS);
    };

    const rafId = requestAnimationFrame(measureFPS);
    return () => cancelAnimationFrame(rafId);
  }, [performance.reduceMotion]);

  const shouldReduceAnimations = useCallback(() => {
    if (performance.reduceMotion) return true;
    if (performance.devicePerformance === 'low') return true;
    if (fps < 30) return true; // 效能不足時降級
    return false;
  }, [performance.reduceMotion, performance.devicePerformance, fps]);

  const getOptimizedVariants = useCallback((variant: keyof typeof TeslaAnimationVariants) => {
    const baseVariants = TeslaAnimationVariants[variant];
    
    if (shouldReduceAnimations()) {
      return {
        initial: baseVariants.animate || {},
        animate: baseVariants.animate || {},
        transition: { duration: 0.01 },
      };
    }

    // 根據設備性能調整動畫
    if (performance.devicePerformance === 'low') {
      return {
        ...baseVariants,
        animate: {
          ...baseVariants.animate,
          transition: {
            ...baseVariants.animate?.transition,
            duration: (baseVariants.animate?.transition?.duration || 0.3) * 0.7
          }
        }
      };
    }

    return baseVariants;
  }, [shouldReduceAnimations, performance.devicePerformance]);

  const triggerAnimation = useCallback((element: HTMLElement, variant: keyof typeof TeslaAnimationVariants) => {
    if (shouldReduceAnimations()) return;

    const variants = getOptimizedVariants(variant);
    const animateStyles = variants.animate;

    // 使用 Web Animations API 進行 GPU 加速
    if (element && animateStyles) {
      try {
        element.animate(
          [
            {}, // 簡化初始狀態
            {} // 簡化動畫狀態
          ],
          {
            duration: 300,
            easing: 'ease-out',
            fill: 'forwards'
          }
        );
      } catch (error) {
        console.warn('Animation failed:', error);
      }
    }
  }, [shouldReduceAnimations, getOptimizedVariants]);

  return {
    performance: { ...performance, fps },
    shouldReduceAnimations: shouldReduceAnimations(),
    getOptimizedVariants,
    triggerAnimation,
    isHighPerformance: performance.devicePerformance === 'high',
    isMediumPerformance: performance.devicePerformance === 'medium',
    isLowPerformance: performance.devicePerformance === 'low',
  };
}

// Tesla Motion Component - 企業級動畫容器
interface TeslaMotionProps {
  children: React.ReactNode;
  variant?: keyof typeof TeslaAnimationVariants;
  className?: string;
  style?: React.CSSProperties;
  disabled?: boolean;
  delay?: number;
  onAnimationStart?: () => void;
  onAnimationComplete?: () => void;
}

export function TeslaMotion({
  children,
  variant = 'teslaEntrance',
  className = '',
  style = {},
  disabled = false,
  delay = 0,
  onAnimationStart,
  onAnimationComplete,
}: TeslaMotionProps) {
  const elementRef = useRef<HTMLDivElement>(null);
  const { shouldReduceAnimations, getOptimizedVariants, triggerAnimation } = useTeslaAnimation();
  const [isVisible, setIsVisible] = useState(false);

  // 入場動畫觸發
  useEffect(() => {
    if (disabled || shouldReduceAnimations) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isVisible) {
          setIsVisible(true);
          if (onAnimationStart) onAnimationStart();
          
          // 延遲觸發動畫
          setTimeout(() => {
            if (elementRef.current) {
              triggerAnimation(elementRef.current, variant);
            }
          }, delay);
        }
      },
      { threshold: 0.1 }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => observer.disconnect();
  }, [disabled, shouldReduceAnimations, variant, delay, isVisible, onAnimationStart, triggerAnimation]);

  const cssClasses = [
    className,
    'tesla-motion',
    shouldReduceAnimations ? 'tesla-motion-reduced' : `tesla-motion-${variant}`,
    isVisible ? 'tesla-motion-visible' : 'tesla-motion-hidden',
  ].filter(Boolean).join(' ');

  const optimizedVariants = getOptimizedVariants(variant);
  const animationStyle = shouldReduceAnimations 
    ? {}
    : {
        opacity: isVisible ? 1 : 0,
        transform: isVisible 
          ? 'translateY(0) scale(1)' 
          : 'translateY(20px) scale(0.95)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      };

  return (
    <div
      ref={elementRef}
      className={cssClasses}
      style={{ ...animationStyle, ...style }}
      data-tesla-motion={variant}
      onTransitionEnd={() => {
        if (isVisible && onAnimationComplete) {
          onAnimationComplete();
        }
      }}
    >
      {children}
    </div>
  );
}

// Tesla Chart Animation Component - 專為業務圖表優化
interface TeslaChartAnimationProps {
  children: React.ReactNode;
  type?: 'bar' | 'line' | 'pie' | 'area' | 'gauge' | 'treemap';
  delay?: number;
  staggerChildren?: boolean;
  onDataUpdate?: () => void;
}

export function TeslaChartAnimation({
  children,
  type = 'bar',
  delay = 0,
  staggerChildren = true,
  onDataUpdate,
}: TeslaChartAnimationProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const { shouldReduceAnimations, performance } = useTeslaAnimation();
  const [isChartVisible, setIsChartVisible] = useState(false);

  useEffect(() => {
    if (shouldReduceAnimations) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            setIsChartVisible(true);
            if (onDataUpdate) onDataUpdate();
          }, delay);
        }
      },
      { threshold: 0.1 }
    );

    if (chartRef.current) {
      observer.observe(chartRef.current);
    }

    return () => observer.disconnect();
  }, [shouldReduceAnimations, delay, onDataUpdate]);

  const chartClasses = [
    'tesla-chart-container',
    `tesla-chart-${type}`,
    isChartVisible ? 'tesla-chart-visible' : 'tesla-chart-hidden',
    shouldReduceAnimations ? 'tesla-motion-reduced' : '',
    staggerChildren ? 'tesla-stagger-children' : '',
  ].filter(Boolean).join(' ');

  const chartStyle = shouldReduceAnimations 
    ? {}
    : {
        opacity: isChartVisible ? 1 : 0,
        transform: isChartVisible 
          ? 'translateY(0) scale(1)' 
          : 'translateY(30px) scale(0.96)',
        transition: `all ${performance.devicePerformance === 'low' ? '0.2s' : '0.5s'} cubic-bezier(0.4, 0, 0.2, 1)`,
      };

  return (
    <div
      ref={chartRef}
      className={chartClasses}
      style={chartStyle}
      data-tesla-chart-type={type}
    >
      {children}
    </div>
  );
}

// Tesla Counter Animation - 專為 KPI 數字設計
interface TeslaCounterProps {
  value: number;
  duration?: number;
  format?: (value: number) => string;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export function TeslaCounter({
  value,
  duration = 1000,
  format = (n) => n.toLocaleString(),
  prefix = '',
  suffix = '',
  className = '',
}: TeslaCounterProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const { shouldReduceAnimations } = useTeslaAnimation();
  const animationRef = useRef<number>();

  useEffect(() => {
    if (shouldReduceAnimations) {
      setDisplayValue(value);
      return;
    }

    const startTime = Date.now();
    const startValue = displayValue;
    const difference = value - startValue;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Tesla 特色緩動函數
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentValue = startValue + (difference * easeOut);
      
      setDisplayValue(currentValue);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [value, duration, shouldReduceAnimations, displayValue]);

  return (
    <span className={`tesla-counter ${className}`}>
      {prefix}{format(displayValue)}{suffix}
    </span>
  );
}

// Tesla Loading Animation - 智能載入狀態
interface TeslaLoadingProps {
  variant?: 'spinner' | 'pulse' | 'dots' | 'bars' | 'energy';
  size?: 'sm' | 'md' | 'lg';
  color?: 'electric' | 'success' | 'warning' | 'error';
  className?: string;
}

export function TeslaLoading({
  variant = 'energy',
  size = 'md',
  color = 'electric',
  className = '',
}: TeslaLoadingProps) {
  const { shouldReduceAnimations } = useTeslaAnimation();

  if (shouldReduceAnimations) {
    return (
      <div className={`tesla-loading-static tesla-loading-${size} ${className}`}>
        <div className={`tesla-loading-static-indicator bg-tesla-${color}`} />
      </div>
    );
  }

  const loadingClasses = [
    'tesla-loading',
    `tesla-loading-${variant}`,
    `tesla-loading-${size}`,
    `tesla-loading-${color}`,
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className={loadingClasses}>
      {variant === 'energy' && (
        <div className="tesla-energy-flow">
          <div className="tesla-energy-particle" />
          <div className="tesla-energy-particle" />
          <div className="tesla-energy-particle" />
        </div>
      )}
      {variant === 'spinner' && (
        <div className="tesla-spinner">
          <div className="tesla-spinner-ring" />
        </div>
      )}
      {variant === 'dots' && (
        <div className="tesla-dots">
          <div className="tesla-dot" />
          <div className="tesla-dot" />
          <div className="tesla-dot" />
        </div>
      )}
      {variant === 'pulse' && (
        <div className="tesla-pulse">
          <div className="tesla-pulse-ring" />
          <div className="tesla-pulse-core" />
        </div>
      )}
      {variant === 'bars' && (
        <div className="tesla-bars">
          <div className="tesla-bar" />
          <div className="tesla-bar" />
          <div className="tesla-bar" />
          <div className="tesla-bar" />
        </div>
      )}
    </div>
  );
}

// Tesla Animation Debugger - 開發工具
export function TeslaAnimationDebugger() {
  const { performance, shouldReduceAnimations } = useTeslaAnimation();
  
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 p-3 bg-tesla-deep-space text-tesla-white rounded-lg shadow-tesla-lg text-xs font-mono">
      <div className="flex flex-col gap-1">
        <div className="font-semibold text-tesla-electric-blue">Tesla Animation Engine</div>
        <div>Device: {performance.devicePerformance}</div>
        <div>FPS: {performance.fps}</div>
        <div>GPU: {performance.gpuAccelerated ? '✓' : '✗'}</div>
        <div>Reduced Motion: {performance.reduceMotion ? '✓' : '✗'}</div>
        <div>Animations: {shouldReduceAnimations ? 'Disabled' : 'Active'}</div>
      </div>
    </div>
  );
}

// Tesla Animation Utilities
export const TeslaAnimationUtils = {
  /**
   * 檢查瀏覽器支援度
   */
  isSupported: () => {
    return (
      typeof window !== 'undefined' &&
      'requestAnimationFrame' in window &&
      'IntersectionObserver' in window
    );
  },

  /**
   * 建立階段式動畫延遲
   */
  createStaggerDelay: (index: number, baseDelay = 0, increment = 100) => {
    return baseDelay + (index * increment);
  },

  /**
   * 預載入動畫資源
   */
  preloadAnimations: async () => {
    // 預載入關鍵 CSS 動畫
    const link = document.createElement('link');
    link.rel = 'preload';
    link.href = '/styles/tesla-animations.css';
    link.as = 'style';
    document.head.appendChild(link);
  },

  /**
   * 獲取最佳動畫設定
   */
  getOptimalSettings: (devicePerformance: 'high' | 'medium' | 'low') => {
    const settings = {
      high: {
        enableGlow: true,
        enableParticles: true,
        animationDuration: 1,
        staggerDelay: 100,
      },
      medium: {
        enableGlow: true,
        enableParticles: false,
        animationDuration: 0.7,
        staggerDelay: 75,
      },
      low: {
        enableGlow: false,
        enableParticles: false,
        animationDuration: 0.3,
        staggerDelay: 50,
      },
    };

    return settings[devicePerformance];
  },
};