/**
 * Tesla Button Component - 企業級按鈕系統
 * 基於 Tesla 設計語言和無障礙標準
 */

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const teslaButtonVariants = cva(
  // 基礎樣式
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 tesla-button relative overflow-hidden group",
  {
    variants: {
      variant: {
        default: [
          "bg-gradient-to-r from-primary to-primary/90 text-primary-foreground",
          "hover:shadow-lg hover:shadow-primary/25 hover:scale-105",
          "active:scale-95 tesla-glow",
        ],
        destructive: [
          "bg-destructive text-destructive-foreground",
          "hover:bg-destructive/90 hover:shadow-lg hover:shadow-destructive/25",
        ],
        outline: [
          "border border-primary bg-transparent text-primary",
          "hover:bg-primary/10 hover:shadow-lg hover:shadow-primary/20",
          "tesla-glow",
        ],
        secondary: [
          "bg-secondary text-secondary-foreground",
          "hover:bg-secondary/80 hover:shadow-lg",
        ],
        ghost: [
          "text-foreground hover:bg-accent hover:text-accent-foreground",
          "hover:shadow-md",
        ],
        link: [
          "text-primary underline-offset-4 hover:underline",
          "hover:text-primary/80",
        ],
        // Tesla 專屬變體
        tesla: [
          "bg-gradient-to-r from-tesla-electric-blue to-tesla-cyber-blue text-white",
          "hover:shadow-xl hover:shadow-tesla-electric-blue/30 hover:scale-105",
          "active:scale-95 animate-tesla-glow border border-tesla-electric-blue/30",
        ],
        success: [
          "bg-gradient-to-r from-tesla-neon-green to-tesla-neon-green/90 text-white",
          "hover:shadow-xl hover:shadow-tesla-neon-green/30 hover:scale-105",
          "success-glow",
        ],
        warning: [
          "bg-gradient-to-r from-tesla-energy-orange to-tesla-energy-orange/90 text-white",
          "hover:shadow-xl hover:shadow-tesla-energy-orange/30 hover:scale-105",
          "warning-glow",
        ],
        glass: [
          "bg-white/10 backdrop-blur-md border border-white/20 text-white",
          "hover:bg-white/20 hover:border-white/30 hover:shadow-lg",
        ],
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3 text-xs",
        lg: "h-11 rounded-md px-8",
        xl: "h-12 rounded-lg px-10 text-base",
        icon: "h-10 w-10",
      },
      animation: {
        none: "",
        pulse: "animate-tesla-pulse",
        glow: "animate-tesla-glow",
        bounce: "hover:animate-bounce",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      animation: "none",
    },
  }
)

export interface TeslaButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof teslaButtonVariants> {
  asChild?: boolean
  loading?: boolean
  icon?: React.ReactNode
  iconPosition?: "left" | "right"
  fullWidth?: boolean
  glow?: boolean
}

const TeslaButton = React.forwardRef<HTMLButtonElement, TeslaButtonProps>(
  ({ 
    className, 
    variant, 
    size, 
    animation,
    asChild = false, 
    loading = false,
    icon,
    iconPosition = "left",
    fullWidth = false,
    glow = false,
    children,
    disabled,
    ...props 
  }, ref) => {
    const Comp = asChild ? Slot : "button"
    
    const isDisabled = disabled || loading
    
    return (
      <Comp
        className={cn(
          teslaButtonVariants({ variant, size, animation, className }),
          fullWidth && "w-full",
          glow && "tesla-glow",
          loading && "cursor-wait",
        )}
        ref={ref}
        disabled={isDisabled}
        aria-busy={loading}
        {...props}
      >
        {/* Loading Spinner */}
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-inherit rounded-md">
            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          </div>
        )}
        
        {/* Button Content */}
        <div className={cn(
          "flex items-center gap-2",
          loading && "opacity-0"
        )}>
          {icon && iconPosition === "left" && (
            <span className="w-4 h-4 flex-shrink-0">{icon}</span>
          )}
          
          {children && <span>{children}</span>}
          
          {icon && iconPosition === "right" && (
            <span className="w-4 h-4 flex-shrink-0">{icon}</span>
          )}
        </div>
        
        {/* Tesla Shine Effect */}
        <div className="absolute inset-0 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
        </div>
      </Comp>
    )
  }
)

TeslaButton.displayName = "TeslaButton"

export { TeslaButton, teslaButtonVariants }