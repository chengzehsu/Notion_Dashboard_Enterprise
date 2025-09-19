/**
 * Tesla Animation Engine - Simplified
 * Lightweight animation system focused on core functionality
 */

'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';

// Simplified performance monitoring
interface AnimationPerformance {
  reduceMotion: boolean;
  gpuAccelerated: boolean;
}

// Simplified Tesla Animation Variants
export const TeslaMotionVariants = {
  teslaCard: {
    initial: { opacity: 0, y: 20 },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.3, ease: 'easeOut' }
    },
  },
  teslaEntrance: {
    initial: { opacity: 0, y: 20 },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.4, ease: 'easeOut' }
    },
  },
  dataUpdate: {
    animate: { 
      opacity: [0.7, 1],
      transition: { duration: 0.3 }
    },
  },
} as const;

// Simplified animation hook
export function useTeslaAnimation(enabled: boolean = true) {
  const [performance] = useState<AnimationPerformance>({
    reduceMotion: typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false,
    gpuAccelerated: true,
  });

  const shouldReduceAnimations = useCallback(() => {
    return !enabled || performance.reduceMotion;
  }, [enabled, performance.reduceMotion]);

  const getOptimizedVariants = useCallback((variants: any) => {
    if (shouldReduceAnimations()) {
      return {
        initial: variants.animate || {},
        animate: variants.animate || {},
        transition: { duration: 0.01 },
      };
    }
    return variants;
  }, [shouldReduceAnimations]);

  return {
    performance,
    shouldReduceAnimations: shouldReduceAnimations(),
    getOptimizedVariants,
  };
}

// Simplified Tesla Motion Component
interface TeslaMotionProps {
  children: React.ReactNode;
  variant?: keyof typeof TeslaMotionVariants;
  className?: string;
  style?: React.CSSProperties;
  disabled?: boolean;
}

export function TeslaMotion({
  children,
  variant = 'teslaCard',
  className = '',
  style = {},
  disabled = false,
}: TeslaMotionProps) {
  const { shouldReduceAnimations } = useTeslaAnimation(!disabled);

  const cssClasses = [
    className,
    'tesla-motion',
    shouldReduceAnimations ? 'tesla-motion-reduced' : `tesla-motion-${variant}`,
  ].filter(Boolean).join(' ');

  return (
    <div
      className={cssClasses}
      style={style}
      data-tesla-motion={variant}
    >
      {children}
    </div>
  );
}

// Simplified Chart Animation Component
interface TeslaChartAnimationProps {
  children: React.ReactNode;
  type?: 'bar' | 'line' | 'pie' | 'area';
}

export function TeslaChartAnimation({
  children,
  type = 'bar',
}: TeslaChartAnimationProps) {
  const { shouldReduceAnimations } = useTeslaAnimation();

  return (
    <div
      className={`tesla-chart-container ${shouldReduceAnimations ? '' : `tesla-chart-${type}`}`}
    >
      {children}
    </div>
  );
}

// Simplified debugging component for development
export function TeslaAnimationDebugger() {
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 p-2 bg-blue-600 text-white rounded text-xs">
      Tesla Animations: Active
    </div>
  );
}