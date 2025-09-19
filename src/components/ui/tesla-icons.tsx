/**
 * Tesla Icons System - 完整的品牌視覺圖示庫
 * Visual Designer Role Implementation
 */

import React from 'react'
import { cn } from '@/lib/utils'

// 基礎圖示組件介面
interface TeslaIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string
  variant?: 'outline' | 'filled' | 'glow'
  className?: string
}

// Tesla Logo 組件
export function TeslaLogo({ size = 24, variant = 'outline', className, ...props }: TeslaIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('tesla-icon', className)}
      {...props}
    >
      <defs>
        <linearGradient id="tesla-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
        {variant === 'glow' && (
          <filter id="tesla-glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge> 
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        )}
      </defs>
      
      {/* Tesla T */}
      <path
        d="M20 20 L80 20 L80 30 L55 30 L55 80 L45 80 L45 30 L20 30 Z"
        fill={variant === 'filled' ? 'url(#tesla-gradient)' : 'none'}
        stroke={variant === 'outline' ? 'currentColor' : 'none'}
        strokeWidth="2"
        filter={variant === 'glow' ? 'url(#tesla-glow)' : undefined}
      />
    </svg>
  )
}

// 電池圖示
export function TeslaBattery({ size = 24, variant = 'outline', className, ...props }: TeslaIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('tesla-icon', className)}
      {...props}
    >
      <defs>
        <linearGradient id="battery-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="50%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#22c55e" />
        </linearGradient>
      </defs>
      
      <rect
        x="3"
        y="7"
        width="16"
        height="10"
        rx="2"
        fill={variant === 'filled' ? 'url(#battery-gradient)' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
      />
      <rect x="21" y="10" width="1" height="4" rx="0.5" fill="currentColor" />
      
      {/* 電量指示 */}
      <rect x="5" y="9" width="2" height="6" rx="1" fill="#22c55e" />
      <rect x="8" y="9" width="2" height="6" rx="1" fill="#22c55e" />
      <rect x="11" y="9" width="2" height="6" rx="1" fill="#eab308" />
      <rect x="14" y="9" width="2" height="6" rx="1" fill="#ef4444" opacity="0.3" />
    </svg>
  )
}

// 電力圖示
export function TeslaPower({ size = 24, variant = 'outline', className, ...props }: TeslaIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('tesla-icon tesla-electric', className)}
      {...props}
    >
      <defs>
        <linearGradient id="power-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      
      <path
        d="M13 2L4.09 12.97c-.45.65-.09 1.53.7 1.53H9l-1 6 8.91-10.97c.45-.65.09-1.53-.7-1.53H11l2-8z"
        fill={variant === 'filled' ? 'url(#power-gradient)' : 'none'}
        stroke={variant === 'outline' ? 'currentColor' : 'none'}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// 充電圖示
export function TeslaCharging({ size = 24, variant = 'outline', className, ...props }: TeslaIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('tesla-icon tesla-charging', className)}
      {...props}
    >
      <defs>
        <linearGradient id="charging-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
        <animate attributeName="opacity" values="0.5;1;0.5" dur="2s" repeatCount="indefinite" />
      </defs>
      
      <rect
        x="4"
        y="6"
        width="10"
        height="12"
        rx="2"
        fill={variant === 'filled' ? 'none' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M8 9l2 3h-1l1 3-2-3h1l-1-3z"
        fill="url(#charging-gradient)"
      />
      <path
        d="M15 9v4c0 1 1 2 2 2s2-1 2-2v-4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

// 儀表板圖示
export function TeslaDashboard({ size = 24, variant = 'outline', className, ...props }: TeslaIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('tesla-icon', className)}
      {...props}
    >
      <defs>
        <radialGradient id="dashboard-gradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#1e40af" />
        </radialGradient>
      </defs>
      
      <circle
        cx="12"
        cy="12"
        r="9"
        fill={variant === 'filled' ? 'url(#dashboard-gradient)' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="12" cy="12" r="2" fill="currentColor" />
      <path d="M12 2v4M12 18v4M22 12h-4M6 12H2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M19.07 4.93l-2.83 2.83M7.76 16.24l-2.83 2.83M19.07 19.07l-2.83-2.83M7.76 7.76L4.93 4.93" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

// 神經網路圖示
export function TeslaNeural({ size = 24, variant = 'outline', className, ...props }: TeslaIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('tesla-icon tesla-neural', className)}
      {...props}
    >
      <defs>
        <linearGradient id="neural-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
      </defs>
      
      {/* 節點 */}
      <circle cx="6" cy="6" r="2" fill="url(#neural-gradient)" />
      <circle cx="6" cy="12" r="2" fill="url(#neural-gradient)" />
      <circle cx="6" cy="18" r="2" fill="url(#neural-gradient)" />
      <circle cx="18" cy="9" r="2" fill="url(#neural-gradient)" />
      <circle cx="18" cy="15" r="2" fill="url(#neural-gradient)" />
      
      {/* 連接線 */}
      <path d="M8 6l8 3M8 12l8-3M8 12l8 3M8 18l8-3" 
            stroke="url(#neural-gradient)" 
            strokeWidth="1" 
            opacity="0.6" />
    </svg>
  )
}

// 量子圖示
export function TeslaQuantum({ size = 24, variant = 'outline', className, ...props }: TeslaIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('tesla-icon tesla-quantum', className)}
      {...props}
    >
      <defs>
        <radialGradient id="quantum-gradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f0f9ff" />
          <stop offset="50%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#1e40af" />
        </radialGradient>
      </defs>
      
      <circle cx="12" cy="12" r="3" fill="url(#quantum-gradient)" opacity="0.8" />
      <circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
      
      {/* 軌道粒子 */}
      <circle cx="19" cy="12" r="1" fill="#22d3ee">
        <animateTransform
          attributeName="transform"
          type="rotate"
          values="0 12 12;360 12 12"
          dur="3s"
          repeatCount="indefinite"
        />
      </circle>
      <circle cx="5" cy="12" r="1" fill="#f59e0b">
        <animateTransform
          attributeName="transform"
          type="rotate"
          values="180 12 12;540 12 12"
          dur="2s"
          repeatCount="indefinite"
        />
      </circle>
    </svg>
  )
}

// 數據流圖示
export function TeslaDataFlow({ size = 24, variant = 'outline', className, ...props }: TeslaIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('tesla-icon tesla-data-stream', className)}
      {...props}
    >
      <defs>
        <linearGradient id="data-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="transparent" />
          <stop offset="50%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="transparent" />
        </linearGradient>
      </defs>
      
      <path d="M2 6h20M2 12h20M2 18h20" stroke="url(#data-gradient)" strokeWidth="2" strokeLinecap="round">
        <animate attributeName="stroke-dasharray" values="0 20;20 0;0 20" dur="2s" repeatCount="indefinite" />
      </path>
      <circle cx="4" cy="6" r="1" fill="#22d3ee" />
      <circle cx="8" cy="12" r="1" fill="#22d3ee" />
      <circle cx="16" cy="18" r="1" fill="#22d3ee" />
    </svg>
  )
}

// 全息圖示
export function TeslaHologram({ size = 24, variant = 'outline', className, ...props }: TeslaIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('tesla-icon tesla-hologram', className)}
      {...props}
    >
      <defs>
        <linearGradient id="hologram-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="50%" stopColor="transparent" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      
      <path
        d="M12 2L2 7v10l10 5 10-5V7l-10-5z"
        fill="url(#hologram-gradient)"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.7"
      />
      <path d="M12 2v20M2 7l10 5 10-5" stroke="currentColor" strokeWidth="1" opacity="0.5" />
    </svg>
  )
}

// 圖標組件集合
export const TeslaIcons = {
  Logo: TeslaLogo,
  Battery: TeslaBattery,
  Power: TeslaPower,
  Charging: TeslaCharging,
  Dashboard: TeslaDashboard,
  Neural: TeslaNeural,
  Quantum: TeslaQuantum,
  DataFlow: TeslaDataFlow,
  Hologram: TeslaHologram,
}

// 圖標選擇器組件
interface TeslaIconSelectorProps {
  name: keyof typeof TeslaIcons
  size?: number | string
  variant?: 'outline' | 'filled' | 'glow'
  className?: string
  [key: string]: any
}

export function TeslaIcon({ name, ...props }: TeslaIconSelectorProps) {
  const IconComponent = TeslaIcons[name]
  
  if (!IconComponent) {
    console.warn(`Tesla icon "${name}" not found`)
    return null
  }
  
  return <IconComponent {...props} />
}