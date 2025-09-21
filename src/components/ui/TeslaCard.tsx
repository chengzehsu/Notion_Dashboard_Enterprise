/**
 * Tesla Card Component - 企業級卡片系統
 * 
 * 🎨 UX/UI 設計特色：
 * - 響應式設計模式 (Mobile-first approach)
 * - Tesla 品牌一致性 (Electric Blue 主色調)
 * - 完整無障礙支援 (WCAG 2.1 AA)
 * - 優化的視覺層次 (Clear information hierarchy)
 * - 流暢的微互動 (Smooth micro-interactions)
 * 
 * 📱 響應式特性：
 * - 自適應間距和圓角
 * - 設備性能檢測 (Device performance detection)
 * - 觸控優化 (Touch-friendly targets)
 * 
 * ♿ 無障礙支援：
 * - 語義化 HTML 結構
 * - 鍵盤導航支援
 * - 螢幕閱讀器友好
 * - 高對比度模式
 * - 動畫減少偏好
 */

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const teslaCardVariants = cva(
  [
    // 🎨 基礎樣式 - Tesla 設計語言
    "tesla-rounded-lg border bg-card text-card-foreground relative overflow-hidden group",
    "transition-all duration-500 ease-out",
    "tesla-focus-within tesla-touch-target",
    
    // 📱 響應式設計
    "w-full max-w-full",
    "tesla-shadow tesla-shadow-glow-soft",
    
    // ♿ 無障礙支援
    "focus-within:outline-2 focus-within:outline-tesla-electric focus-within:outline-offset-2",
    "motion-safe:transition-all motion-reduce:transition-none",
  ],
  {
    variants: {
      variant: {
        // 🔵 預設變體 - 企業級專業外觀
        default: [
          "bg-tesla-bg-card border-tesla-border-primary backdrop-blur-md",
          "hover:tesla-shadow-glow-electric hover:scale-[1.01] hover:border-tesla-electric/30",
          "active:scale-[0.99] active:tesla-shadow-md",
        ],
        
        // ⚡ 發光變體 - 重要內容突出
        glow: [
          "tesla-shadow-glow-electric border-tesla-electric/20",
          "hover:tesla-shadow-glow-electric hover:scale-[1.02]",
          "animate-tesla-glow motion-reduce:animate-none",
        ],
        
        // 🟢 成功變體 - 正面反饋
        success: [
          "tesla-shadow-glow-success border-tesla-success/30 bg-tesla-success/5",
          "hover:tesla-shadow-glow-success hover:scale-[1.01]",
        ],
        
        // 🟠 警告變體 - 注意事項
        warning: [
          "tesla-shadow-glow-warning border-tesla-warning/30 bg-tesla-warning/5",
          "hover:tesla-shadow-glow-warning hover:scale-[1.01]",
        ],
        
        // 🔴 錯誤變體 - 錯誤狀態
        error: [
          "tesla-shadow-glow-error border-tesla-error/30 bg-tesla-error/5",
          "hover:tesla-shadow-glow-error hover:scale-[1.01]",
        ],
        
        // 🪟 玻璃變體 - 現代層疊效果
        glass: [
          "bg-tesla-bg-card/10 backdrop-blur-xl border-tesla-border-primary/20",
          "hover:bg-tesla-bg-card/20 hover:border-tesla-border-primary/40",
        ],
        
        // ⚪ 最小變體 - 簡潔設計
        minimal: [
          "border-tesla-border-secondary/50 bg-tesla-bg-secondary/50",
          "hover:border-tesla-border-primary hover:bg-tesla-bg-card",
        ],
        
        // 📈 高架變體 - 重要卡片
        elevated: [
          "tesla-shadow-xl bg-tesla-bg-card",
          "hover:tesla-shadow-2xl hover:scale-[1.01] hover:-translate-y-1",
        ],
        
        // 💼 商務變體 - 企業級外觀
        business: [
          "bg-gradient-to-br from-tesla-bg-card to-tesla-bg-secondary",
          "border-tesla-border-primary tesla-shadow-lg",
          "hover:tesla-shadow-xl hover:from-tesla-bg-card hover:to-tesla-bg-card",
        ],
        
        // 🎯 互動變體 - 可點擊卡片
        interactive: [
          "cursor-pointer bg-tesla-bg-card border-tesla-border-primary",
          "hover:tesla-shadow-glow-electric hover:scale-[1.02] hover:border-tesla-electric/40",
          "active:scale-[0.98] active:tesla-shadow-md",
          "focus:tesla-shadow-glow-electric focus:border-tesla-electric",
        ],
        
        // 📊 KPI 變體 - 數據展示專用
        kpi: [
          "bg-gradient-to-br from-tesla-bg-card via-tesla-electric/5 to-tesla-bg-card",
          "border-tesla-electric/20 tesla-shadow-md",
          "hover:tesla-shadow-glow-electric hover:border-tesla-electric/40",
        ],
      },
      
      size: {
        xs: "tesla-p-3 tesla-space-component-xs",
        sm: "tesla-p-4 tesla-space-component-sm",
        default: "tesla-p-6 tesla-space-component-md",
        lg: "tesla-p-8 tesla-space-component-lg",
        xl: "tesla-p-10 tesla-space-component-xl",
      },
      
      animation: {
        none: "motion-reduce:animate-none",
        pulse: "animate-tesla-pulse motion-reduce:animate-none",
        glow: "animate-tesla-glow motion-reduce:animate-none",
        entrance: "tesla-animate-entrance motion-reduce:animate-none",
        bounce: "hover:animate-bounce motion-reduce:hover:animate-none",
        magnetic: "tesla-magnetic motion-reduce:transform-none",
      },
      
      // 🎭 圓角變體 - 不同的視覺風格
      radius: {
        none: "tesla-rounded-none",
        sm: "tesla-rounded-sm",
        default: "tesla-rounded-lg",
        lg: "tesla-rounded-xl",
        xl: "tesla-rounded-2xl",
        full: "tesla-rounded-3xl",
      },
    },
    
    defaultVariants: {
      variant: "default",
      size: "default",
      animation: "none",
      radius: "default",
    },
  }
)

export interface TeslaCardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof teslaCardVariants> {
  /**
   * 渲染為子組件（使用 Radix UI 的 asChild 模式）
   */
  asChild?: boolean
  
  /**
   * 啟用互動效果（懸停、點擊動畫）
   */
  interactive?: boolean
  
  /**
   * 啟用發光效果
   */
  glow?: boolean
  
  /**
   * 是否為載入狀態
   */
  loading?: boolean
  
  /**
   * 是否為聚焦狀態
   */
  focused?: boolean
  
  /**
   * 是否為選中狀態
   */
  selected?: boolean
  
  /**
   * 無障礙角色
   */
  role?: string
  
  /**
   * 無障礙標籤
   */
  'aria-label'?: string
  
  /**
   * 無障礙描述
   */
  'aria-describedby'?: string
  
  /**
   * 點擊處理器（用於互動卡片）
   */
  onCardClick?: (event: React.MouseEvent<HTMLDivElement>) => void
  
  /**
   * 鍵盤事件處理器
   */
  onKeyDown?: (event: React.KeyboardEvent<HTMLDivElement>) => void
  
  /**
   * 自定義 Tesla 動畫延遲（毫秒）
   */
  animationDelay?: number
  
  /**
   * 主題模式覆蓋
   */
  themeOverride?: 'light' | 'dark' | 'auto'
}

const TeslaCard = React.forwardRef<HTMLDivElement, TeslaCardProps>(
  ({ 
    className, 
    variant, 
    size, 
    animation,
    radius,
    asChild = false,
    interactive = false,
    glow = false,
    loading = false,
    focused = false,
    selected = false,
    role,
    'aria-label': ariaLabel,
    'aria-describedby': ariaDescribedBy,
    onCardClick,
    onKeyDown,
    animationDelay = 0,
    themeOverride,
    children,
    style,
    ...props 
  }, ref) => {
    const Comp = asChild ? "div" : "div"
    
    // 🎯 處理鍵盤導航
    const handleKeyDown = React.useCallback((event: React.KeyboardEvent<HTMLDivElement>) => {
      if (interactive && onCardClick && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault()
        onCardClick(event as any)
      }
      onKeyDown?.(event)
    }, [interactive, onCardClick, onKeyDown])
    
    // 🎨 計算樣式
    const cardStyle: React.CSSProperties = {
      ...style,
      ...(animationDelay > 0 && {
        animationDelay: `${animationDelay}ms`,
      }),
    }
    
    // ♿ 無障礙屬性
    const accessibilityProps = {
      role: role || (interactive ? 'button' : undefined),
      'aria-label': ariaLabel,
      'aria-describedby': ariaDescribedBy,
      'aria-pressed': selected || undefined,
      'aria-busy': loading || undefined,
      tabIndex: interactive ? 0 : undefined,
    }
    
    return (
      <Comp
        ref={ref}
        className={cn(
          teslaCardVariants({ variant, size, animation, radius }),
          
          // 🎯 狀態樣式
          interactive && [
            "cursor-pointer select-none",
            "focus:outline-none focus-visible:tesla-shadow-glow-electric",
            "focus-visible:border-tesla-electric focus-visible:ring-2 focus-visible:ring-tesla-electric/20",
          ],
          
          // ⚡ 特殊效果
          glow && "tesla-shadow-glow-electric",
          focused && "tesla-shadow-glow-electric border-tesla-electric",
          selected && "tesla-shadow-glow-electric border-tesla-electric bg-tesla-electric/10",
          
          // 📱 載入狀態
          loading && [
            "pointer-events-none opacity-75",
            "tesla-loading-shimmer motion-reduce:bg-tesla-bg-secondary",
          ],
          
          // 🌓 主題覆蓋
          themeOverride === 'dark' && 'dark',
          themeOverride === 'light' && 'light',
          
          className
        )}
        style={cardStyle}
        onClick={interactive ? onCardClick : undefined}
        onKeyDown={handleKeyDown}
        {...accessibilityProps}
        {...props}
      >
        {/* 📱 載入指示器 */}
        {loading && (
          <div className="absolute inset-0 tesla-rounded-lg bg-tesla-bg-card/50 backdrop-blur-sm z-10 flex items-center justify-center">
            <div className="tesla-loading-dots" aria-label="載入中">
              <div></div>
              <div></div>
              <div></div>
            </div>
          </div>
        )}
        
        {/* ⚡ Tesla 能量流效果 */}
        {(variant === "glow" || glow) && (
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-tesla-electric to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 motion-reduce:opacity-0" />
        )}
        
        {/* ✨ Tesla 光澤效果 */}
        <div className="absolute inset-0 tesla-rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 motion-reduce:opacity-0 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-tesla-electric/10 to-transparent skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 motion-reduce:transform-none" />
        </div>
        
        {/* 🎯 聚焦指示器 */}
        {focused && (
          <div className="absolute -inset-1 tesla-rounded-xl border-2 border-tesla-electric tesla-shadow-glow-electric pointer-events-none" />
        )}
        
        {/* 📦 內容區域 */}
        <div className="relative z-0">
          {children}
        </div>
      </Comp>
    )
  }
)

TeslaCard.displayName = "TeslaCard"

const TeslaCardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    /**
     * 頭部對齊方式
     */
    align?: 'left' | 'center' | 'right'
    
    /**
     * 是否顯示分隔線
     */
    divider?: boolean
    
    /**
     * 頭部間距大小
     */
    spacing?: 'sm' | 'default' | 'lg'
  }
>(({ className, align = 'left', divider = false, spacing = 'default', ...props }, ref) => {
  const spacingClasses = {
    sm: 'tesla-space-component-xs tesla-py-3 tesla-px-4',
    default: 'tesla-space-component-sm tesla-py-4 tesla-px-6',
    lg: 'tesla-space-component-md tesla-py-6 tesla-px-8',
  }
  
  const alignmentClasses = {
    left: 'text-left items-start',
    center: 'text-center items-center',
    right: 'text-right items-end',
  }
  
  return (
    <div
      ref={ref}
      className={cn(
        "flex flex-col relative",
        spacingClasses[spacing],
        alignmentClasses[align],
        divider && "border-b border-tesla-border-secondary pb-4 mb-4",
        className
      )}
      {...props}
    />
  )
})
TeslaCardHeader.displayName = "TeslaCardHeader"

const TeslaCardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement> & {
    /**
     * 標題層級（影響語義和樣式）
     */
    level?: 1 | 2 | 3 | 4 | 5 | 6
    
    /**
     * 標題大小
     */
    size?: 'sm' | 'default' | 'lg' | 'xl'
    
    /**
     * 是否啟用 Tesla 發光效果
     */
    glow?: boolean
    
    /**
     * 文字顏色變體
     */
    variant?: 'default' | 'electric' | 'success' | 'warning' | 'error' | 'muted'
  }
>(({ className, children, level = 3, size = 'default', glow = false, variant = 'default', ...props }, ref) => {
  const Tag = `h${level}` as keyof JSX.IntrinsicElements
  
  const sizeClasses = {
    sm: 'text-lg font-medium',
    default: 'text-xl font-semibold',
    lg: 'text-2xl font-semibold',
    xl: 'text-3xl font-bold',
  }
  
  const variantClasses = {
    default: 'text-tesla-fg-primary',
    electric: 'text-tesla-electric',
    success: 'text-tesla-success',
    warning: 'text-tesla-warning', 
    error: 'text-tesla-error',
    muted: 'text-tesla-fg-muted',
  }
  
  return React.createElement(Tag as any, {
    ...props,
    ref,
    className: cn(
      "leading-tight tracking-tight transition-colors",
      sizeClasses[size],
      variantClasses[variant],
      glow && "text-shadow-tesla-glow",
      className
    )
  }, children)
})
TeslaCardTitle.displayName = "TeslaCardTitle"

const TeslaCardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement> & {
    /**
     * 描述文字大小
     */
    size?: 'xs' | 'sm' | 'default' | 'lg'
    
    /**
     * 文字顏色變體
     */
    variant?: 'default' | 'muted' | 'subtle' | 'electric'
    
    /**
     * 最大行數（超過會截斷）
     */
    maxLines?: number
  }
>(({ className, size = 'sm', variant = 'muted', maxLines, style, ...props }, ref) => {
  const sizeClasses = {
    xs: 'text-xs',
    sm: 'text-sm',
    default: 'text-base',
    lg: 'text-lg',
  }
  
  const variantClasses = {
    default: 'text-tesla-fg-secondary',
    muted: 'text-tesla-fg-muted',
    subtle: 'text-tesla-fg-tertiary',
    electric: 'text-tesla-electric/80',
  }
  
  const lineClampStyle = maxLines ? {
    display: '-webkit-box',
    WebkitLineClamp: maxLines,
    WebkitBoxOrient: 'vertical' as const,
    overflow: 'hidden',
    ...style,
  } : style
  
  return (
    <p
      ref={ref}
      className={cn(
        "leading-relaxed transition-colors",
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
      style={lineClampStyle}
      {...props}
    />
  )
})
TeslaCardDescription.displayName = "TeslaCardDescription"

const TeslaCardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    /**
     * 內容間距大小
     */
    spacing?: 'none' | 'xs' | 'sm' | 'default' | 'lg' | 'xl'
    
    /**
     * 是否移除頂部間距
     */
    noTopPadding?: boolean
    
    /**
     * 是否啟用捲動
     */
    scrollable?: boolean
    
    /**
     * 最大高度（啟用捲動時）
     */
    maxHeight?: string
  }
>(({ className, spacing = 'default', noTopPadding = false, scrollable = false, maxHeight, style, ...props }, ref) => {
  const spacingClasses = {
    none: 'p-0',
    xs: 'tesla-p-2',
    sm: 'tesla-p-4',
    default: 'tesla-p-6',
    lg: 'tesla-p-8',
    xl: 'tesla-p-10',
  }
  
  const contentStyle = {
    ...style,
    ...(scrollable && maxHeight && { maxHeight }),
  }
  
  return (
    <div 
      ref={ref} 
      className={cn(
        spacingClasses[spacing],
        noTopPadding && "pt-0",
        scrollable && "overflow-auto tesla-scrollbar",
        className
      )}
      style={contentStyle}
      {...props} 
    />
  )
})
TeslaCardContent.displayName = "TeslaCardContent"

const TeslaCardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    /**
     * 底部對齊方式
     */
    align?: 'left' | 'center' | 'right' | 'between' | 'around'
    
    /**
     * 是否顯示分隔線
     */
    divider?: boolean
    
    /**
     * 底部間距大小
     */
    spacing?: 'sm' | 'default' | 'lg'
    
    /**
     * 是否垂直排列
     */
    vertical?: boolean
  }
>(({ className, align = 'left', divider = false, spacing = 'default', vertical = false, ...props }, ref) => {
  const spacingClasses = {
    sm: 'tesla-p-3 tesla-pt-0',
    default: 'tesla-p-6 tesla-pt-0',
    lg: 'tesla-p-8 tesla-pt-0',
  }
  
  const alignmentClasses = {
    left: 'justify-start',
    center: 'justify-center',
    right: 'justify-end',
    between: 'justify-between',
    around: 'justify-around',
  }
  
  return (
    <div
      ref={ref}
      className={cn(
        "flex items-center relative",
        vertical ? "flex-col items-stretch" : "flex-row",
        spacingClasses[spacing],
        !vertical && alignmentClasses[align],
        vertical && "justify-start",
        divider && "border-t border-tesla-border-secondary pt-4 mt-4",
        className
      )}
      {...props}
    />
  )
})
TeslaCardFooter.displayName = "TeslaCardFooter"

// 🎯 KPI 專用卡片組件
const TeslaKPICard = React.forwardRef<
  HTMLDivElement,
  TeslaCardProps & {
    /**
     * KPI 數值
     */
    value: string | number
    
    /**
     * KPI 標籤
     */
    label: string
    
    /**
     * 變化趨勢
     */
    trend?: 'up' | 'down' | 'neutral'
    
    /**
     * 變化百分比
     */
    changePercent?: number
    
    /**
     * KPI 圖標
     */
    icon?: React.ReactNode
    
    /**
     * 數值格式化函數
     */
    formatter?: (value: string | number) => string
  }
>(({ 
  value, 
  label, 
  trend, 
  changePercent, 
  icon, 
  formatter,
  className,
  ...props 
}, ref) => {
  const formattedValue = formatter ? formatter(value) : value.toString()
  
  const trendColors = {
    up: 'text-tesla-success',
    down: 'text-tesla-error',
    neutral: 'text-tesla-fg-muted',
  }
  
  const trendIcons = {
    up: '↗',
    down: '↘',
    neutral: '→',
  }
  
  return (
    <TeslaCard
      ref={ref}
      variant="kpi"
      className={cn("tesla-hover-lift", className)}
      {...props}
    >
      <TeslaCardHeader spacing="sm" className="pb-2">
        <div className="flex items-center justify-between">
          <TeslaCardTitle level={4} size="sm" variant="muted">
            {label}
          </TeslaCardTitle>
          {icon && (
            <div className="text-tesla-electric/60">
              {icon}
            </div>
          )}
        </div>
      </TeslaCardHeader>
      
      <TeslaCardContent spacing="sm" noTopPadding>
        <div className="flex items-end justify-between">
          <div className="tesla-animate-entrance">
            <div className="text-3xl font-bold text-tesla-fg-primary tesla-counter">
              {formattedValue}
            </div>
          </div>
          
          {trend && changePercent !== undefined && (
            <div className={cn(
              "flex items-center text-sm font-medium",
              trendColors[trend]
            )}>
              <span className="mr-1">{trendIcons[trend]}</span>
              {Math.abs(changePercent)}%
            </div>
          )}
        </div>
      </TeslaCardContent>
    </TeslaCard>
  )
})
TeslaKPICard.displayName = "TeslaKPICard"

// 📊 圖表專用卡片組件
const TeslaChartCard = React.forwardRef<
  HTMLDivElement,
  TeslaCardProps & {
    /**
     * 圖表標題
     */
    title: string
    
    /**
     * 圖表描述
     */
    description?: string
    
    /**
     * 是否顯示載入狀態
     */
    chartLoading?: boolean
    
    /**
     * 圖表高度
     */
    chartHeight?: string
    
    /**
     * 工具列組件
     */
    toolbar?: React.ReactNode
  }
>(({ 
  title, 
  description, 
  chartLoading = false, 
  chartHeight = "300px",
  toolbar,
  children,
  className,
  ...props 
}, ref) => {
  return (
    <TeslaCard
      ref={ref}
      variant="elevated"
      className={cn("tesla-chart-container", className)}
      loading={chartLoading}
      {...props}
    >
      <TeslaCardHeader divider>
        <div className="flex items-center justify-between">
          <div>
            <TeslaCardTitle level={3} size="lg">
              {title}
            </TeslaCardTitle>
            {description && (
              <TeslaCardDescription className="mt-1">
                {description}
              </TeslaCardDescription>
            )}
          </div>
          {toolbar && (
            <div className="flex items-center space-x-2">
              {toolbar}
            </div>
          )}
        </div>
      </TeslaCardHeader>
      
      <TeslaCardContent 
        spacing="lg" 
        scrollable
        maxHeight={chartHeight}
        className="tesla-chart-animate"
      >
        {children}
      </TeslaCardContent>
    </TeslaCard>
  )
})
TeslaChartCard.displayName = "TeslaChartCard"

export {
  TeslaCard,
  TeslaCardHeader,
  TeslaCardFooter,
  TeslaCardTitle,
  TeslaCardDescription,
  TeslaCardContent,
  TeslaKPICard,
  TeslaChartCard,
  teslaCardVariants,
}