/**
 * TeslaButton - Tesla 設計系統按鈕組件
 * 
 * 企業級按鈕組件，支援三種變體、動畫整合和完整的無障礙支援
 */

'use client';

import React, { forwardRef, useState, useCallback } from 'react';
import { useTeslaAnimation } from '@/hooks/use-tesla-animation';
import { TeslaLoading } from '@/components/animations/TeslaAnimationEngine';

// Tesla 按鈕變體
export type TeslaButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive' | 'success' | 'warning';

// Tesla 按鈕尺寸
export type TeslaButtonSize = 'sm' | 'md' | 'lg' | 'xl';

// Tesla 按鈕屬性
export interface TeslaButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'size'> {
  variant?: TeslaButtonVariant;
  size?: TeslaButtonSize;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  children: React.ReactNode;
  
  // 動畫相關
  enableRipple?: boolean;
  enableGlow?: boolean;
  animationDisabled?: boolean;
  
  // 回調
  onAnimationStart?: () => void;
  onAnimationComplete?: () => void;
}

// 樣式配置
const buttonVariants = {
  primary: {
    base: 'bg-tesla-electric-blue-500 text-white border-tesla-electric-blue-500 hover:bg-tesla-electric-blue-600 focus:ring-tesla-electric-blue-500',
    loading: 'bg-tesla-electric-blue-400',
    disabled: 'bg-tesla-steel/50 text-tesla-steel border-tesla-steel/50',
    glow: 'shadow-tesla-glow-electric',
  },
  secondary: {
    base: 'bg-tesla-card text-tesla-foreground border-tesla-border hover:bg-tesla-muted focus:ring-tesla-electric-blue-500',
    loading: 'bg-tesla-muted',
    disabled: 'bg-tesla-muted/50 text-tesla-steel border-tesla-steel/50',
    glow: 'shadow-tesla-md',
  },
  ghost: {
    base: 'bg-transparent text-tesla-foreground border-transparent hover:bg-tesla-muted hover:text-tesla-foreground focus:ring-tesla-electric-blue-500',
    loading: 'bg-tesla-muted/50',
    disabled: 'bg-transparent text-tesla-steel/50 border-transparent',
    glow: 'shadow-tesla-sm',
  },
  destructive: {
    base: 'bg-tesla-alert-red-500 text-white border-tesla-alert-red-500 hover:bg-tesla-alert-red-600 focus:ring-tesla-alert-red-500',
    loading: 'bg-tesla-alert-red-400',
    disabled: 'bg-tesla-steel/50 text-tesla-steel border-tesla-steel/50',
    glow: 'shadow-tesla-glow-error',
  },
  success: {
    base: 'bg-tesla-neon-green-500 text-white border-tesla-neon-green-500 hover:bg-tesla-neon-green-600 focus:ring-tesla-neon-green-500',
    loading: 'bg-tesla-neon-green-400',
    disabled: 'bg-tesla-steel/50 text-tesla-steel border-tesla-steel/50',
    glow: 'shadow-tesla-glow-success',
  },
  warning: {
    base: 'bg-tesla-energy-orange-500 text-white border-tesla-energy-orange-500 hover:bg-tesla-energy-orange-600 focus:ring-tesla-energy-orange-500',
    loading: 'bg-tesla-energy-orange-400',
    disabled: 'bg-tesla-steel/50 text-tesla-steel border-tesla-steel/50',
    glow: 'shadow-tesla-glow-warning',
  },
};

const buttonSizes = {
  sm: {
    base: 'h-8 px-3 text-sm',
    icon: 'w-4 h-4',
    gap: 'gap-1.5',
    loading: 'sm',
  },
  md: {
    base: 'h-10 px-4 text-sm',
    icon: 'w-4 h-4',
    gap: 'gap-2',
    loading: 'md',
  },
  lg: {
    base: 'h-11 px-6 text-base',
    icon: 'w-5 h-5',
    gap: 'gap-2',
    loading: 'md',
  },
  xl: {
    base: 'h-12 px-8 text-lg',
    icon: 'w-6 h-6',
    gap: 'gap-3',
    loading: 'lg',
  },
} as const;

// 波紋效果組件
interface RippleEffectProps {
  show: boolean;
  x: number;
  y: number;
  onAnimationEnd: () => void;
}

const RippleEffect: React.FC<RippleEffectProps> = ({ show, x, y, onAnimationEnd }) => {
  if (!show) return null;

  return (
    <span
      className="absolute pointer-events-none"
      style={{
        left: x - 35,
        top: y - 35,
        width: 70,
        height: 70,
      }}
      onAnimationEnd={onAnimationEnd}
    >
      <span className="absolute inset-0 rounded-full bg-white/30 animate-ping opacity-75" />
    </span>
  );
};

// 主要按鈕組件
export const TeslaButton = forwardRef<HTMLButtonElement, TeslaButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      children,
      enableRipple = true,
      enableGlow = true,
      animationDisabled = false,
      onAnimationStart,
      onAnimationComplete,
      className = '',
      onClick,
      ...props
    },
    ref
  ) => {
    // 動畫和狀態
    const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([]);
    const [rippleId, setRippleId] = useState(0);

    const { 
      getAnimationClasses, 
      getAnimationStyles, 
      shouldReduceAnimations,
      startAnimation 
    } = useTeslaAnimation({
      variant: 'teslaEntrance',
      disabled: animationDisabled,
      onAnimationStart,
      onAnimationComplete,
    });

    // 波紋效果處理
    const handleRipple = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
      if (!enableRipple || shouldReduceAnimations) return;

      const button = event.currentTarget;
      const rect = button.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      const newRipple = {
        id: rippleId,
        x,
        y,
      };

      setRipples(prev => [...prev, newRipple]);
      setRippleId(prev => prev + 1);

      // 清理波紋
      setTimeout(() => {
        setRipples(prev => prev.filter(ripple => ripple.id !== newRipple.id));
      }, 600);
    }, [enableRipple, rippleId, shouldReduceAnimations]);

    // 點擊處理
    const handleClick = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
      if (loading || disabled) return;

      handleRipple(event);
      startAnimation();
      
      if (onClick) {
        onClick(event);
      }
    }, [loading, disabled, handleRipple, startAnimation, onClick]);

    // 樣式計算
    const variantStyles = buttonVariants[variant];
    const sizeStyles = buttonSizes[size];
    
    const isDisabled = disabled || loading;
    
    let buttonClasses = [
      // 基礎樣式
      'relative',
      'inline-flex',
      'items-center',
      'justify-center',
      'font-medium',
      'border',
      'rounded-lg',
      'transition-all',
      'duration-300',
      'focus:outline-none',
      'focus:ring-2',
      'focus:ring-offset-2',
      'select-none',
      'overflow-hidden',
      
      // 尺寸
      sizeStyles.base,
      sizeStyles.gap,
      
      // 全寬
      fullWidth ? 'w-full' : '',
      
      // 狀態樣式
      isDisabled
        ? variantStyles.disabled
        : loading
        ? variantStyles.loading
        : variantStyles.base,
      
      // 發光效果
      enableGlow && !isDisabled && !shouldReduceAnimations ? variantStyles.glow : '',
      
      // 動畫類
      getAnimationClasses(),
      
      // 自定義類
      className,
    ].filter(Boolean).join(' ');

    // 內容渲染
    const renderContent = () => {
      if (loading) {
        return (
          <>
            <TeslaLoading
              variant="spinner"
              size={sizeStyles.loading as any}
              color={variant === 'primary' ? 'electric' : 'electric'}
              className="mr-2"
            />
            <span className="opacity-70">{children}</span>
          </>
        );
      }

      return (
        <>
          {leftIcon && (
            <span className={`${sizeStyles.icon} flex-shrink-0`}>
              {leftIcon}
            </span>
          )}
          <span className="flex-1">{children}</span>
          {rightIcon && (
            <span className={`${sizeStyles.icon} flex-shrink-0`}>
              {rightIcon}
            </span>
          )}
        </>
      );
    };

    return (
      <button
        ref={ref}
        type="button"
        disabled={isDisabled}
        className={buttonClasses}
        style={getAnimationStyles()}
        onClick={handleClick}
        {...props}
      >
        {/* 波紋效果 */}
        {ripples.map((ripple) => (
          <RippleEffect
            key={ripple.id}
            show={true}
            x={ripple.x}
            y={ripple.y}
            onAnimationEnd={() => {
              setRipples(prev => prev.filter(r => r.id !== ripple.id));
            }}
          />
        ))}
        
        {/* 按鈕內容 */}
        {renderContent()}
      </button>
    );
  }
);

TeslaButton.displayName = 'TeslaButton';

// 按鈕組 - 用於相關操作的按鈕群組
interface TeslaButtonGroupProps {
  children: React.ReactNode;
  orientation?: 'horizontal' | 'vertical';
  spacing?: 'none' | 'sm' | 'md' | 'lg';
  className?: string;
}

export const TeslaButtonGroup: React.FC<TeslaButtonGroupProps> = ({
  children,
  orientation = 'horizontal',
  spacing = 'sm',
  className = '',
}) => {
  const spacingClasses = {
    none: '',
    sm: orientation === 'horizontal' ? 'gap-2' : 'gap-2',
    md: orientation === 'horizontal' ? 'gap-3' : 'gap-3',
    lg: orientation === 'horizontal' ? 'gap-4' : 'gap-4',
  };

  const orientationClasses = {
    horizontal: 'flex-row',
    vertical: 'flex-col',
  };

  const groupClasses = [
    'flex',
    orientationClasses[orientation],
    spacingClasses[spacing],
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className={groupClasses} role="group">
      {children}
    </div>
  );
};

// 圖標按鈕 - 只有圖標的按鈕
interface TeslaIconButtonProps extends Omit<TeslaButtonProps, 'children' | 'leftIcon' | 'rightIcon'> {
  icon: React.ReactNode;
  'aria-label': string; // 無障礙必需
}

export const TeslaIconButton = forwardRef<HTMLButtonElement, TeslaIconButtonProps>(
  ({ icon, size = 'md', className = '', ...props }, ref) => {
    const sizeClasses = {
      sm: 'w-8 h-8 p-1.5',
      md: 'w-10 h-10 p-2',
      lg: 'w-11 h-11 p-2.5',
      xl: 'w-12 h-12 p-3',
    };

    return (
      <TeslaButton
        ref={ref}
        size={size}
        className={`${sizeClasses[size]} ${className}`}
        {...props}
      >
        {icon}
      </TeslaButton>
    );
  }
);

TeslaIconButton.displayName = 'TeslaIconButton';

// 浮動操作按鈕 - 用於主要操作
interface TeslaFabProps extends Omit<TeslaButtonProps, 'variant' | 'size'> {
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  size?: 'md' | 'lg';
}

export const TeslaFab: React.FC<TeslaFabProps> = ({
  position = 'bottom-right',
  size = 'lg',
  className = '',
  children,
  ...props
}) => {
  const positionClasses = {
    'bottom-right': 'fixed bottom-6 right-6',
    'bottom-left': 'fixed bottom-6 left-6',
    'top-right': 'fixed top-6 right-6',
    'top-left': 'fixed top-6 left-6',
  };

  const sizeClasses = {
    md: 'w-12 h-12',
    lg: 'w-14 h-14',
  };

  const fabClasses = [
    positionClasses[position],
    sizeClasses[size],
    'rounded-full',
    'shadow-tesla-lg',
    'z-50',
    className,
  ].filter(Boolean).join(' ');

  return (
    <TeslaButton
      variant="primary"
      size="lg"
      enableGlow={true}
      className={fabClasses}
      {...props}
    >
      {children}
    </TeslaButton>
  );
};

// 類型已在文件開頭導出

export default TeslaButton;