/**
 * Tesla Logo Component - 品牌標誌組件
 * Visual Designer Role Implementation
 */

import React from 'react'
import { cn } from '@/lib/utils'

interface TeslaLogoProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string
  variant?: 'minimal' | 'full' | 'icon' | 'wordmark'
  theme?: 'light' | 'dark' | 'gradient' | 'glow'
  animated?: boolean
  className?: string
}

export function TeslaLogo({ 
  size = 120, 
  variant = 'full',
  theme = 'gradient',
  animated = false,
  className,
  ...props 
}: TeslaLogoProps) {
  const logoId = React.useId()
  
  const getThemeColors = () => {
    switch (theme) {
      case 'light':
        return {
          primary: '#ffffff',
          secondary: '#f8fafc',
          accent: '#e2e8f0'
        }
      case 'dark':
        return {
          primary: '#1e293b',
          secondary: '#334155',
          accent: '#475569'
        }
      case 'gradient':
        return {
          primary: 'url(#tesla-logo-gradient)',
          secondary: 'url(#tesla-logo-gradient-alt)',
          accent: '#22d3ee'
        }
      case 'glow':
        return {
          primary: '#22d3ee',
          secondary: '#3b82f6',
          accent: '#8b5cf6'
        }
      default:
        return {
          primary: '#22d3ee',
          secondary: '#3b82f6',
          accent: '#8b5cf6'
        }
    }
  }

  const colors = getThemeColors()

  // Tesla 極簡 T 標誌
  const MinimalLogo = () => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('tesla-logo tesla-logo-minimal', animated && 'tesla-logo-animated', className)}
      {...props}
    >
      <defs>
        <linearGradient id={`${logoId}-minimal-gradient`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="50%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
        {theme === 'glow' && (
          <filter id={`${logoId}-glow`}>
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge> 
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        )}
      </defs>
      
      <path
        d="M20 25 L80 25 L80 35 L55 35 L55 85 L45 85 L45 35 L20 35 Z"
        fill={colors.primary}
        filter={theme === 'glow' ? `url(#${logoId}-glow)` : undefined}
        className={animated ? 'tesla-logo-path' : undefined}
      />
      
      {animated && (
        <circle
          cx="50"
          cy="55"
          r="25"
          fill="none"
          stroke={colors.accent}
          strokeWidth="1"
          opacity="0.3"
          className="tesla-logo-orbit"
        />
      )}
    </svg>
  )

  // Tesla 完整標誌
  const FullLogo = () => (
    <svg
      width={size}
      height={typeof size === 'number' ? size * 0.6 : size}
      viewBox="0 0 200 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('tesla-logo tesla-logo-full', animated && 'tesla-logo-animated', className)}
      {...props}
    >
      <defs>
        <linearGradient id={`${logoId}-full-gradient`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="50%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
        {theme === 'glow' && (
          <filter id={`${logoId}-full-glow`}>
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge> 
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        )}
      </defs>
      
      {/* Tesla T Symbol */}
      <path
        d="M20 20 L80 20 L80 30 L55 30 L55 80 L45 80 L45 30 L20 30 Z"
        fill={colors.primary}
        filter={theme === 'glow' ? `url(#${logoId}-full-glow)` : undefined}
        className={animated ? 'tesla-logo-path tesla-logo-path-delay-0' : undefined}
      />
      
      {/* Wordmark */}
      <g className={animated ? 'tesla-logo-wordmark' : undefined}>
        <text
          x="110"
          y="55"
          fontFamily="Inter, sans-serif"
          fontSize="24"
          fontWeight="700"
          fill={colors.primary}
          letterSpacing="2px"
        >
          TESLA
        </text>
        <text
          x="110"
          y="75"
          fontFamily="Inter, sans-serif"
          fontSize="10"
          fontWeight="400"
          fill={colors.secondary}
          letterSpacing="3px"
          opacity="0.8"
        >
          DASHBOARD
        </text>
      </g>
      
      {/* Decorative Elements */}
      {animated && (
        <>
          <circle
            cx="25"
            cy="90"
            r="2"
            fill={colors.accent}
            className="tesla-logo-particle tesla-logo-particle-1"
          />
          <circle
            cx="75"
            cy="95"
            r="1.5"
            fill={colors.accent}
            className="tesla-logo-particle tesla-logo-particle-2"
          />
          <circle
            cx="165"
            cy="85"
            r="1"
            fill={colors.accent}
            className="tesla-logo-particle tesla-logo-particle-3"
          />
        </>
      )}
    </svg>
  )

  // Tesla 圖示版本
  const IconLogo = () => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 60 60"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('tesla-logo tesla-logo-icon', animated && 'tesla-logo-animated', className)}
      {...props}
    >
      <defs>
        <linearGradient id={`${logoId}-icon-gradient`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
        <radialGradient id={`${logoId}-icon-radial`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
        </radialGradient>
      </defs>
      
      <circle
        cx="30"
        cy="30"
        r="28"
        fill={`url(#${logoId}-icon-radial)`}
        stroke={colors.primary}
        strokeWidth="2"
        className={animated ? 'tesla-logo-background' : undefined}
      />
      
      <path
        d="M15 18 L45 18 L45 25 L35 25 L35 50 L25 50 L25 25 L15 25 Z"
        fill={colors.primary}
        className={animated ? 'tesla-logo-path' : undefined}
      />
      
      {animated && (
        <path
          d="M30 8 L30 52 M8 30 L52 30"
          stroke={colors.accent}
          strokeWidth="0.5"
          opacity="0.3"
          className="tesla-logo-crosshair"
        />
      )}
    </svg>
  )

  // Tesla 文字標誌
  const WordmarkLogo = () => (
    <svg
      width={size}
      height={typeof size === 'number' ? size * 0.3 : size}
      viewBox="0 0 200 60"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('tesla-logo tesla-logo-wordmark', animated && 'tesla-logo-animated', className)}
      {...props}
    >
      <defs>
        <linearGradient id={`${logoId}-wordmark-gradient`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
      </defs>
      
      <text
        x="10"
        y="35"
        fontFamily="Inter, sans-serif"
        fontSize="28"
        fontWeight="800"
        fill={colors.primary}
        letterSpacing="3px"
        className={animated ? 'tesla-logo-text' : undefined}
      >
        TESLA
      </text>
      <text
        x="10"
        y="52"
        fontFamily="Inter, sans-serif"
        fontSize="12"
        fontWeight="400"
        fill={colors.secondary}
        letterSpacing="4px"
        opacity="0.7"
        className={animated ? 'tesla-logo-subtitle' : undefined}
      >
        BUSINESS INTELLIGENCE
      </text>
    </svg>
  )

  // 根據變體返回對應的標誌
  const renderLogo = () => {
    switch (variant) {
      case 'minimal':
        return <MinimalLogo />
      case 'full':
        return <FullLogo />
      case 'icon':
        return <IconLogo />
      case 'wordmark':
        return <WordmarkLogo />
      default:
        return <FullLogo />
    }
  }

  return (
    <div className={cn('tesla-logo-container', animated && 'tesla-logo-container-animated')}>
      {renderLogo()}
      
      {/* 添加 CSS 動畫樣式 */}
      {animated && (
        <style jsx>{`
          .tesla-logo-animated .tesla-logo-path {
            animation: tesla-logo-draw 2s ease-in-out;
            stroke-dasharray: 200;
            stroke-dashoffset: 200;
          }
          
          .tesla-logo-path-delay-0 {
            animation-delay: 0s;
          }
          
          .tesla-logo-wordmark {
            animation: tesla-logo-fade-in 1s ease-in-out 0.5s both;
          }
          
          .tesla-logo-particle {
            animation: tesla-logo-float 3s ease-in-out infinite;
          }
          
          .tesla-logo-particle-1 {
            animation-delay: 0s;
          }
          
          .tesla-logo-particle-2 {
            animation-delay: 1s;
          }
          
          .tesla-logo-particle-3 {
            animation-delay: 2s;
          }
          
          .tesla-logo-background {
            animation: tesla-logo-pulse 2s ease-in-out infinite;
          }
          
          .tesla-logo-orbit {
            animation: tesla-logo-rotate 8s linear infinite;
            transform-origin: center;
          }
          
          .tesla-logo-crosshair {
            animation: tesla-logo-crosshair 4s ease-in-out infinite;
          }
          
          .tesla-logo-text {
            animation: tesla-logo-text-reveal 1.5s ease-out;
          }
          
          .tesla-logo-subtitle {
            animation: tesla-logo-fade-in 1s ease-in-out 1s both;
          }
          
          @keyframes tesla-logo-draw {
            to {
              stroke-dashoffset: 0;
            }
          }
          
          @keyframes tesla-logo-fade-in {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          @keyframes tesla-logo-float {
            0%, 100% {
              transform: translateY(0);
              opacity: 0.6;
            }
            50% {
              transform: translateY(-10px);
              opacity: 1;
            }
          }
          
          @keyframes tesla-logo-pulse {
            0%, 100% {
              opacity: 0.6;
              transform: scale(1);
            }
            50% {
              opacity: 1;
              transform: scale(1.02);
            }
          }
          
          @keyframes tesla-logo-rotate {
            from {
              transform: rotate(0deg);
            }
            to {
              transform: rotate(360deg);
            }
          }
          
          @keyframes tesla-logo-crosshair {
            0%, 100% {
              opacity: 0.1;
            }
            50% {
              opacity: 0.5;
            }
          }
          
          @keyframes tesla-logo-text-reveal {
            from {
              opacity: 0;
              letter-spacing: 10px;
            }
            to {
              opacity: 1;
              letter-spacing: 3px;
            }
          }
        `}</style>
      )}
    </div>
  )
}

// Tesla 品牌標語組件
export function TeslaBrandline({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('tesla-brandline', className)} {...props}>
      <span className="tesla-gradient-text-cool tesla-overline">
        Accelerating Business Intelligence
      </span>
    </div>
  )
}

// Tesla 品牌套件組合
export function TeslaBrandKit({ 
  size = 'medium',
  showBrandline = true,
  animated = true,
  className,
  ...props 
}: {
  size?: 'small' | 'medium' | 'large'
  showBrandline?: boolean
  animated?: boolean
  className?: string
} & React.HTMLAttributes<HTMLDivElement>) {
  
  const sizeConfig = {
    small: { logo: 80, spacing: 'gap-2' },
    medium: { logo: 120, spacing: 'gap-4' },
    large: { logo: 160, spacing: 'gap-6' }
  }
  
  const config = sizeConfig[size]
  
  return (
    <div 
      className={cn(
        'tesla-brand-kit flex flex-col items-center',
        config.spacing,
        className
      )} 
      {...props}
    >
      <TeslaLogo 
        variant="full" 
        size={config.logo} 
        theme="gradient" 
        animated={animated}
      />
      {showBrandline && <TeslaBrandline />}
    </div>
  )
}

export default TeslaLogo