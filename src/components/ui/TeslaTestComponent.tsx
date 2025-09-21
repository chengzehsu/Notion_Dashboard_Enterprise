/**
 * Tesla Test Component - 用於測試 PR Agent 流程
 * 展示 Tesla 設計系統和 Claude AI 審查整合
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface TeslaTestComponentProps {
  title?: string;
  variant?: 'primary' | 'secondary' | 'success';
  loading?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export const TeslaTestComponent: React.FC<TeslaTestComponentProps> = ({
  title = 'Tesla Test Component',
  variant = 'primary',
  loading = false,
  className,
  children,
}) => {
  const baseClasses = [
    'tesla-card',
    'tesla-glow',
    'tesla-spacing-md',
    'transition-all',
    'duration-300',
    'hover:scale-105'
  ];

  const variantClasses = {
    primary: 'border-tesla-electric-blue bg-tesla-deep-space',
    secondary: 'border-tesla-neon-green bg-gray-800',
    success: 'border-tesla-energy-orange bg-gray-900'
  };

  const combinedClasses = cn(
    ...baseClasses,
    variantClasses[variant],
    {
      'animate-pulse': loading,
      'opacity-75 pointer-events-none': loading,
    },
    className
  );

  if (loading) {
    return (
      <div className={combinedClasses}>
        <div className="tesla-skeleton h-8 w-3/4 mb-4"></div>
        <div className="tesla-skeleton h-4 w-full mb-2"></div>
        <div className="tesla-skeleton h-4 w-2/3"></div>
      </div>
    );
  }

  return (
    <div className={combinedClasses} data-testid="tesla-test-component">
      <h3 className="visual-hierarchy-3 text-tesla-electric-blue mb-4">
        {title}
      </h3>
      
      <div className="tesla-content">
        {children || (
          <p className="text-gray-300">
            這是一個用於測試 PR Agent 的 Tesla 風格組件。
            它展示了正確的 Tesla 設計系統使用方式。
          </p>
        )}
      </div>

      {/* Tesla 動畫指示器 */}
      <div className="mt-4 flex items-center space-x-2">
        <div className="w-2 h-2 bg-tesla-neon-green rounded-full animate-pulse"></div>
        <span className="text-xs text-gray-400">Tesla System Active</span>
      </div>
    </div>
  );
};

export default TeslaTestComponent;