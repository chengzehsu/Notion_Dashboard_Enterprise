/**
 * Tesla Card Component - 企業級卡片系統
 * 支援多種變體和 Tesla 特效
 */

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const teslaCardVariants = cva(
  "rounded-lg border bg-card text-card-foreground transition-all duration-500 relative overflow-hidden group",
  {
    variants: {
      variant: {
        default: [
          "tesla-card border-border backdrop-blur-md",
          "hover:shadow-lg hover:scale-[1.02] hover:border-primary/30",
        ],
        glow: [
          "tesla-glow",
          "hover:shadow-xl hover:scale-[1.02]",
        ],
        success: [
          "success-glow border-tesla-neon-green/30",
          "hover:shadow-xl hover:scale-[1.02]",
        ],
        warning: [
          "warning-glow border-tesla-energy-orange/30",
          "hover:shadow-xl hover:scale-[1.02]",
        ],
        glass: [
          "bg-white/5 backdrop-blur-xl border-white/10",
          "hover:bg-white/10 hover:border-white/20",
        ],
        minimal: [
          "border-border/50 bg-card/50",
          "hover:border-border hover:bg-card",
        ],
        elevated: [
          "shadow-lg tesla-card",
          "hover:shadow-2xl hover:scale-[1.02] hover:-translate-y-1",
        ],
        business: [
          "tesla-card-business",
          "hover:shadow-2xl",
        ],
      },
      size: {
        sm: "p-4",
        default: "p-6",
        lg: "p-8",
        xl: "p-10",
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

export interface TeslaCardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof teslaCardVariants> {
  asChild?: boolean
  interactive?: boolean
  glow?: boolean
}

const TeslaCard = React.forwardRef<HTMLDivElement, TeslaCardProps>(
  ({ 
    className, 
    variant, 
    size, 
    animation,
    asChild = false,
    interactive = false,
    glow = false,
    children,
    ...props 
  }, ref) => {
    const Comp = asChild ? "div" : "div"
    
    return (
      <Comp
        ref={ref}
        className={cn(
          teslaCardVariants({ variant, size, animation }),
          interactive && "cursor-pointer transform transition-transform hover:scale-105",
          glow && "tesla-glow",
          className
        )}
        {...props}
      >
        {children}
        
        {/* Tesla Energy Flow Effect */}
        {variant === "glow" && (
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        )}
        
        {/* Tesla Shine Effect */}
        <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
        </div>
      </Comp>
    )
  }
)

TeslaCard.displayName = "TeslaCard"

const TeslaCardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6", className)}
    {...props}
  />
))
TeslaCardHeader.displayName = "TeslaCardHeader"

const TeslaCardTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, children, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "text-2xl font-semibold leading-none tracking-tight tesla-title",
      className
    )}
    {...props}
  >
    {children}
  </h3>
))
TeslaCardTitle.displayName = "TeslaCardTitle"

const TeslaCardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-muted-foreground tesla-subtitle", className)}
    {...props}
  />
))
TeslaCardDescription.displayName = "TeslaCardDescription"

const TeslaCardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
))
TeslaCardContent.displayName = "TeslaCardContent"

const TeslaCardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-6 pt-0", className)}
    {...props}
  />
))
TeslaCardFooter.displayName = "TeslaCardFooter"

export {
  TeslaCard,
  TeslaCardHeader,
  TeslaCardFooter,
  TeslaCardTitle,
  TeslaCardDescription,
  TeslaCardContent,
  teslaCardVariants,
}