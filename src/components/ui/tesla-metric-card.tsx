/**
 * Tesla Metric Card Component - KPI 指標卡片
 * 專為業務儀表板設計的高效能指標展示組件
 */

import * as React from "react"
import { TrendingUp, TrendingDown, Minus, Zap, Activity } from "lucide-react"
import { TeslaCard, TeslaCardContent, TeslaCardHeader } from "./tesla-card"
import { cn } from "@/lib/utils"
import { useTeslaAnimation, useTeslaCounter, useTeslaRipple } from "@/hooks/use-tesla-animations"

export interface TeslaMetricCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  value: string | number
  previousValue?: string | number
  trend?: {
    value: number
    isPositive: boolean
  }
  trendLabel?: string
  icon?: React.ComponentType<{ className?: string }>
  variant?: "default" | "primary" | "secondary" | "success" | "warning" | "danger" | "accent"
  size?: "sm" | "default" | "lg"
  loading?: boolean
  animated?: boolean
  prefix?: string
  suffix?: string
  unit?: string
  precision?: number
  showPulse?: boolean
  showElectric?: boolean
}

const TeslaMetricCard = React.forwardRef<HTMLDivElement, TeslaMetricCardProps>(
  ({
    title,
    value,
    previousValue,
    trend,
    trendLabel = "vs last period",
    icon: Icon,
    variant = "default",
    size = "default",
    loading = false,
    animated = true,
    prefix = "",
    suffix = "",
    unit = "",
    precision = 0,
    showPulse = false,
    showElectric = false,
    className,
    ...props
  }, ref) => {
    // Tesla 動畫 hooks
    const entranceAnimation = useTeslaAnimation({
      type: 'entrance',
      trigger: 'visible',
      duration: 800
    })
    
    const { ref: counterRef, value: animatedValue, isAnimating } = useTeslaCounter(
      typeof value === 'number' ? value : 0,
      animated ? 1500 : 0,
      true
    )
    
    const { ref: rippleRef, ripples, createRipple } = useTeslaRipple()
    
    // 格式化數值
    const formatValue = (val: number): string => {
      if (precision > 0) {
        return val.toLocaleString(undefined, { 
          minimumFractionDigits: precision,
          maximumFractionDigits: precision 
        })
      }
      return val.toLocaleString()
    }
    
    // 趨勢圖示和顏色
    const getTrendIcon = () => {
      if (!trend) return null
      
      return trend.isPositive ? (
        <TrendingUp className="h-4 w-4" />
      ) : (
        <TrendingDown className="h-4 w-4" />
      )
    }
    
    const getTrendColor = () => {
      if (!trend) return "text-muted-foreground"
      
      return trend.isPositive ? "text-green-400" : "text-red-400"
    }
    
    // 變體樣式配置
    const variantConfig = {
      default: {
        cardVariant: "default" as const,
        iconBg: "bg-gray-500/20",
        iconColor: "text-gray-400",
        valueColor: "text-white",
        glowColor: "shadow-gray-500/20"
      },
      primary: {
        cardVariant: "glow" as const,
        iconBg: "bg-tesla-blue/20",
        iconColor: "text-tesla-blue",
        valueColor: "text-tesla-blue",
        glowColor: "shadow-tesla-blue/30"
      },
      secondary: {
        cardVariant: "glass" as const,
        iconBg: "bg-purple-500/20",
        iconColor: "text-purple-400",
        valueColor: "text-purple-300",
        glowColor: "shadow-purple-500/20"
      },
      success: {
        cardVariant: "success" as const,
        iconBg: "bg-green-500/20",
        iconColor: "text-green-400",
        valueColor: "text-green-400",
        glowColor: "shadow-green-500/30"
      },
      warning: {
        cardVariant: "warning" as const,
        iconBg: "bg-yellow-500/20",
        iconColor: "text-yellow-400",
        valueColor: "text-yellow-300",
        glowColor: "shadow-yellow-500/20"
      },
      danger: {
        cardVariant: "warning" as const,
        iconBg: "bg-red-500/20",
        iconColor: "text-red-400",
        valueColor: "text-red-400",
        glowColor: "shadow-red-500/30"
      },
      accent: {
        cardVariant: "glow" as const,
        iconBg: "bg-tesla-orange/20",
        iconColor: "text-tesla-orange",
        valueColor: "text-tesla-orange",
        glowColor: "shadow-tesla-orange/30"
      }
    }
    
    const config = variantConfig[variant]
    
    // 尺寸樣式
    const sizeConfig = {
      sm: {
        padding: "p-4",
        titleClass: "text-sm",
        valueClass: "text-2xl",
        trendClass: "text-xs",
        iconSize: "w-4 h-4",
        iconPadding: "p-1.5"
      },
      default: {
        padding: "p-6",
        titleClass: "text-base",
        valueClass: "text-4xl",
        trendClass: "text-sm",
        iconSize: "w-5 h-5",
        iconPadding: "p-2"
      },
      lg: {
        padding: "p-8",
        titleClass: "text-lg",
        valueClass: "text-5xl",
        trendClass: "text-base",
        iconSize: "w-6 h-6",
        iconPadding: "p-3"
      }
    }
    
    const sizeStyles = sizeConfig[size]
    
    // 組合 refs
    const combinedRef = React.useCallback((node: HTMLDivElement) => {
      if (ref) {
        if (typeof ref === 'function') {
          ref(node)
        } else {
          ref.current = node
        }
      }
      if (entranceAnimation.ref && typeof entranceAnimation.ref === 'object' && 'current' in entranceAnimation.ref) {
        (entranceAnimation.ref as React.MutableRefObject<HTMLDivElement | null>).current = node
      }
      if (rippleRef && typeof rippleRef === 'object' && 'current' in rippleRef && rippleRef.current !== node) {
        (rippleRef as React.MutableRefObject<HTMLDivElement | null>).current = node
      }
    }, [ref, entranceAnimation.ref, rippleRef])

    return (
      <TeslaCard
        ref={combinedRef}
        variant={config.cardVariant}
        className={cn(
          "group relative overflow-hidden",
          "tesla-magnetic tesla-hover-lift",
          showPulse && "tesla-pulse",
          showElectric && "tesla-electric",
          className
        )}
        onClick={createRipple}
        {...props}
      >
        {/* 波紋效果 */}
        {ripples.map((ripple) => (
          <div
            key={ripple.id}
            className="absolute rounded-full bg-tesla-blue/30 animate-ping"
            style={{
              left: ripple.x - ripple.size / 2,
              top: ripple.y - ripple.size / 2,
              width: ripple.size,
              height: ripple.size,
            }}
          />
        ))}

        <div className={cn("space-y-4", sizeStyles.padding)}>
          {/* Header */}
          <div className="flex items-center justify-between">
            <h3 className={cn(
              "font-medium text-gray-300 tracking-tight tesla-slide-in-right",
              sizeStyles.titleClass
            )}>
              {title}
            </h3>
            {Icon && (
              <div className={cn(
                "rounded-lg tesla-shine tesla-tilt-3d",
                config.iconBg,
                config.iconColor,
                sizeStyles.iconPadding
              )}>
                <Icon className={sizeStyles.iconSize} />
              </div>
            )}
          </div>
          
          {/* Main Value */}
          <div className="space-y-3">
            {loading ? (
              <div className={cn(
                "bg-gray-700/50 tesla-skeleton rounded-md",
                size === "sm" && "h-8",
                size === "default" && "h-12", 
                size === "lg" && "h-16"
              )} />
            ) : (
              <div 
                ref={counterRef as React.RefObject<HTMLDivElement>}
                className={cn(
                  "font-bold tracking-tight tesla-count-up",
                  sizeStyles.valueClass,
                  config.valueColor,
                  isAnimating && "tesla-quantum"
                )}
              >
                {prefix}
                {typeof value === "string" ? value : formatValue(animatedValue)}
                {unit && <span className="text-lg text-gray-400 ml-1">{unit}</span>}
                {suffix}
              </div>
            )}
            
            {/* Trend Information */}
            {trend && !loading && (
              <div className={cn(
                "flex items-center gap-2 tesla-slide-in-up",
                getTrendColor(),
                sizeStyles.trendClass
              )}>
                <div className="flex items-center gap-1">
                  {getTrendIcon()}
                  <span className="font-medium">
                    {trend.isPositive ? "+" : ""}{trend.value.toFixed(1)}%
                  </span>
                </div>
                <span className="text-gray-400">{trendLabel}</span>
              </div>
            )}
          </div>
          
          {/* Tesla Energy Flow Bar */}
          {trend && variant !== "default" && (
            <div className="relative w-full h-1 bg-gray-700/50 rounded-full overflow-hidden">
              <div 
                className={cn(
                  "h-full rounded-full tesla-energy-flow transition-all duration-1000 ease-out",
                  trend.isPositive ? "bg-green-500" : "bg-red-500"
                )}
                style={{
                  width: `${Math.min(Math.abs(trend.value), 100)}%`
                }}
              />
              {/* 能量粒子效果 */}
              {showElectric && (
                <div className="absolute inset-0 tesla-particles pointer-events-none" />
              )}
            </div>
          )}
          
          {/* 數據流效果 */}
          {isAnimating && (
            <div className="absolute inset-0 tesla-data-stream pointer-events-none opacity-30" />
          )}
        </div>
        
        {/* Tesla 懸停發光效果 */}
        <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-500 pointer-events-none">
          <div className={cn(
            "absolute inset-0 rounded-lg blur-xl",
            config.glowColor
          )} />
        </div>
        
        {/* 全息效果 */}
        {showElectric && (
          <div className="absolute inset-0 tesla-hologram pointer-events-none" />
        )}
        
        {/* 成功狀態動畫 */}
        {variant === "success" && !loading && (
          <div className="absolute top-2 right-2">
            <Activity className="w-4 h-4 text-green-400 tesla-success-bounce" />
          </div>
        )}
      </TeslaCard>
    )
  }
)

TeslaMetricCard.displayName = "TeslaMetricCard"

export { TeslaMetricCard }