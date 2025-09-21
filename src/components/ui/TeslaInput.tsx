/**
 * Tesla Input Component - 卓越互動體驗的輸入組件
 * Interactive Designer Role Implementation
 * 
 * Features:
 * - 流暢的聚焦動畫和電光邊框效果
 * - 微互動回饋機制和錯誤狀態動畫
 * - GPU 加速動畫和 60fps 輸入回饋
 * - 設備性能適配和動畫降級策略
 * - React Hook Form 支援和完整驗證狀態
 * - 多種輸入類型和搜索過濾優化
 */

import * as React from 'react'
import { forwardRef, useState, useEffect, useCallback, useRef } from 'react'
import { cn } from '@/lib/utils'
import { useTeslaAnimation, useTeslaRipple, useTeslaAnimationPerformance } from '@/hooks/use-tesla-animations'

// Tesla Input 類型定義
export interface TeslaInputProps extends Omit<React.ComponentProps<'input'>, 'size' | 'prefix'> {
  // 基礎屬性
  variant?: 'default' | 'search' | 'password' | 'email' | 'number' | 'tel' | 'url'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  
  // 狀態屬性
  isLoading?: boolean
  error?: string | boolean
  success?: boolean
  
  // 動畫屬性
  enableAnimations?: boolean
  enableRipple?: boolean
  enableGlow?: boolean
  
  // 標籤和輔助文字
  label?: string
  helperText?: string
  prefix?: React.ReactNode
  suffix?: React.ReactNode
  
  // 搜索和過濾
  searchResults?: Array<{ id: string; label: string; value: string }>
  onSearchChange?: (query: string) => void
  onSelectResult?: (result: { id: string; label: string; value: string }) => void
  
  // 事件回調
  onFocusIn?: (event: React.FocusEvent<HTMLInputElement>) => void
  onFocusOut?: (event: React.FocusEvent<HTMLInputElement>) => void
  onValidationChange?: (isValid: boolean) => void
}

// Tesla Input 驗證狀態
interface ValidationState {
  isValid: boolean
  message: string
  type: 'success' | 'error' | 'warning' | 'info' | null
}

// Tesla Input 組件
export const TeslaInput = forwardRef<HTMLInputElement, TeslaInputProps>(
  (
    {
      className,
      type = 'text',
      variant = 'default',
      size = 'md',
      isLoading = false,
      error,
      success = false,
      enableAnimations = true,
      enableRipple = true,
      enableGlow = true,
      label,
      helperText,
      prefix,
      suffix,
      searchResults = [],
      onSearchChange,
      onSelectResult,
      onFocusIn,
      onFocusOut,
      onValidationChange,
      disabled,
      required,
      value,
      onChange,
      onFocus,
      onBlur,
      ...props
    },
    ref
  ) => {
    // 狀態管理
    const [isFocused, setIsFocused] = useState(false)
    const [hasValue, setHasValue] = useState(false)
    const [showResults, setShowResults] = useState(false)
    const [selectedIndex, setSelectedIndex] = useState(-1)
    const [validation, setValidation] = useState<ValidationState>({
      isValid: true,
      message: '',
      type: null
    })

    // Refs
    const inputRef = useRef<HTMLInputElement>(null)
    const containerRef = useRef<HTMLDivElement>(null)
    const resultsRef = useRef<HTMLDivElement>(null)

    // Tesla 動畫和性能
    const { shouldReduceAnimations } = useTeslaAnimationPerformance()
    const { ref: focusAnimationRef, startAnimation: startFocusAnimation } = useTeslaAnimation({
      type: 'electric',
      duration: 300,
      trigger: 'manual'
    })
    const { ref: errorAnimationRef, startAnimation: startErrorAnimation } = useTeslaAnimation({
      type: 'success',
      duration: 400,
      trigger: 'manual'
    })
    const { ref: rippleRef, ripples, createRipple } = useTeslaRipple()

    // 合併 refs
    const mergedRef = useCallback((node: HTMLInputElement) => {
      if (inputRef.current !== node) {
        (inputRef as any).current = node
      }
      if (ref) {
        if (typeof ref === 'function') {
          ref(node)
        } else {
          (ref as any).current = node
        }
      }
    }, [ref])

    // 尺寸樣式對應
    const sizeStyles = {
      sm: 'h-8 px-3 text-sm',
      md: 'h-10 px-4 text-base',
      lg: 'h-12 px-5 text-lg',
      xl: 'h-14 px-6 text-xl'
    }

    // 變體樣式對應
    const variantStyles = {
      default: '',
      search: 'pl-10',
      password: 'pr-10',
      email: '',
      number: '',
      tel: '',
      url: ''
    }

    // 驗證邏輯
    const validateInput = useCallback((inputValue: string) => {
      if (!inputValue && required) {
        return {
          isValid: false,
          message: '此欄位為必填',
          type: 'error' as const
        }
      }

      switch (type) {
        case 'email':
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
          if (inputValue && !emailRegex.test(inputValue)) {
            return {
              isValid: false,
              message: '請輸入有效的電子郵件地址',
              type: 'error' as const
            }
          }
          break

        case 'tel':
          const phoneRegex = /^[\d\s\-\+\(\)]+$/
          if (inputValue && !phoneRegex.test(inputValue)) {
            return {
              isValid: false,
              message: '請輸入有效的電話號碼',
              type: 'error' as const
            }
          }
          break

        case 'url':
          try {
            if (inputValue && !inputValue.startsWith('http')) {
              new URL(`https://${inputValue}`)
            } else if (inputValue) {
              new URL(inputValue)
            }
          } catch {
            return {
              isValid: false,
              message: '請輸入有效的網址',
              type: 'error' as const
            }
          }
          break
      }

      return {
        isValid: true,
        message: success ? '驗證成功' : '',
        type: success ? ('success' as const) : null
      }
    }, [type, required, success])

    // 處理輸入變化
    const handleInputChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = event.target.value
      setHasValue(inputValue.length > 0)
      
      // 執行驗證
      const validationResult = validateInput(inputValue)
      setValidation(validationResult)
      onValidationChange?.(validationResult.isValid)

      // 搜索功能
      if (variant === 'search' && onSearchChange) {
        onSearchChange(inputValue)
        setShowResults(inputValue.length > 0 && searchResults.length > 0)
      }

      // 執行原始 onChange
      onChange?.(event)
    }, [validateInput, onValidationChange, variant, onSearchChange, searchResults.length, onChange])

    // 處理聚焦
    const handleFocus = useCallback((event: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true)
      
      if (enableAnimations && !shouldReduceAnimations) {
        startFocusAnimation()
      }

      onFocusIn?.(event)
      onFocus?.(event)
    }, [enableAnimations, shouldReduceAnimations, startFocusAnimation, onFocusIn, onFocus])

    // 處理失焦
    const handleBlur = useCallback((event: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false)
      setShowResults(false)
      setSelectedIndex(-1)

      onFocusOut?.(event)
      onBlur?.(event)
    }, [onFocusOut, onBlur])

    // 處理鍵盤事件
    const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLInputElement>) => {
      if (!showResults || searchResults.length === 0) return

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault()
          setSelectedIndex(prev => 
            prev < searchResults.length - 1 ? prev + 1 : 0
          )
          break

        case 'ArrowUp':
          event.preventDefault()
          setSelectedIndex(prev => 
            prev > 0 ? prev - 1 : searchResults.length - 1
          )
          break

        case 'Enter':
          event.preventDefault()
          if (selectedIndex >= 0 && selectedIndex < searchResults.length) {
            const selectedResult = searchResults[selectedIndex]
            onSelectResult?.(selectedResult)
            setShowResults(false)
            setSelectedIndex(-1)
          }
          break

        case 'Escape':
          setShowResults(false)
          setSelectedIndex(-1)
          break
      }
    }, [showResults, searchResults, selectedIndex, onSelectResult])

    // 處理點擊事件（波紋效果）
    const handleClick = useCallback((event: React.MouseEvent<HTMLInputElement>) => {
      if (enableRipple && !shouldReduceAnimations) {
        createRipple(event)
      }
    }, [enableRipple, shouldReduceAnimations, createRipple])

    // 監聽錯誤狀態變化
    useEffect(() => {
      if (error && enableAnimations && !shouldReduceAnimations) {
        startErrorAnimation()
      }
    }, [error, enableAnimations, shouldReduceAnimations, startErrorAnimation])

    // 監聽值變化
    useEffect(() => {
      if (typeof value === 'string') {
        setHasValue(value.length > 0)
        const validationResult = validateInput(value)
        setValidation(validationResult)
        onValidationChange?.(validationResult.isValid)
      }
    }, [value, validateInput, onValidationChange])

    // 確定最終狀態
    const hasError = Boolean(error) || !validation.isValid
    const isSuccess = success || validation.type === 'success'
    const displayMessage = error || validation.message || helperText

    // 構建樣式類名
    const containerClassName = cn(
      // 基礎容器樣式
      'relative w-full',
      
      // Tesla 動畫基礎
      'tesla-motion tesla-animate-gpu',
      
      // 性能優化
      shouldReduceAnimations && 'tesla-motion-reduced'
    )

    const inputClassName = cn(
      // 基礎輸入樣式
      'flex w-full rounded-lg border bg-background font-tesla-text transition-all duration-300 ease-tesla',
      'file:border-0 file:bg-transparent file:text-sm file:font-medium',
      'placeholder:text-muted-foreground/60',
      'focus-visible:outline-none',
      
      // Tesla 視覺增強
      'tesla-brand-input',
      
      // 尺寸
      sizeStyles[size],
      
      // 變體
      variantStyles[variant],
      
      // 狀態樣式
      {
        // 正常狀態
        'border-tesla-electric-blue/30 shadow-tesla-shadow-sm': !hasError && !isSuccess && !isFocused,
        
        // 聚焦狀態
        'border-tesla-electric-blue shadow-tesla-glow-primary ring-1 ring-tesla-electric-blue/20': 
          isFocused && !hasError && enableGlow && !shouldReduceAnimations,
        
        // 簡化聚焦狀態（性能模式）
        'border-tesla-electric-blue': 
          isFocused && !hasError && (shouldReduceAnimations || !enableGlow),
        
        // 錯誤狀態
        'border-red-500 shadow-tesla-glow-error text-red-400': hasError,
        
        // 成功狀態
        'border-green-500 shadow-tesla-glow-success': isSuccess && !hasError,
        
        // 載入狀態
        'opacity-70 cursor-wait': isLoading,
        
        // 禁用狀態
        'opacity-50 cursor-not-allowed': disabled,
        
        // Tesla 動畫類別
        'tesla-electric': isFocused && enableAnimations && !shouldReduceAnimations,
        'tesla-hover-glow': enableGlow && !shouldReduceAnimations
      },
      
      className
    )

    const labelClassName = cn(
      'absolute left-4 transition-all duration-300 ease-tesla pointer-events-none',
      'tesla-text text-muted-foreground/70',
      {
        // 浮動標籤位置
        [`-top-2.5 ${size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-sm' : 'text-xs'} bg-background px-2 text-tesla-electric-blue`]: 
          isFocused || hasValue,
        
        // 預設標籤位置
        [`top-1/2 -translate-y-1/2 ${size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-lg' : 'text-base'}`]: 
          !isFocused && !hasValue,
        
        // 錯誤狀態
        'text-red-400': hasError && (isFocused || hasValue),
        
        // 成功狀態
        'text-green-400': isSuccess && (isFocused || hasValue) && !hasError
      }
    )

    const messageClassName = cn(
      'mt-1.5 text-xs transition-all duration-300 ease-tesla',
      {
        'text-red-400': hasError,
        'text-green-400': isSuccess && !hasError,
        'text-muted-foreground/60': !hasError && !isSuccess
      }
    )

    // 搜索結果渲染
    const renderSearchResults = () => {
      if (!showResults || searchResults.length === 0) return null

      return (
        <div
          ref={resultsRef}
          className={cn(
            'absolute top-full left-0 right-0 z-50 mt-1',
            'bg-background border border-tesla-electric-blue/30 rounded-lg shadow-lg',
            'max-h-60 overflow-y-auto tesla-scrollbar',
            'tesla-motion',
            enableAnimations && !shouldReduceAnimations && 'tesla-slide-reveal'
          )}
        >
          {searchResults.map((result, index) => (
            <div
              key={result.id}
              className={cn(
                'px-4 py-3 cursor-pointer transition-colors duration-200',
                'hover:bg-tesla-electric-blue/10 text-foreground',
                {
                  'bg-tesla-electric-blue/20': index === selectedIndex
                }
              )}
              onClick={() => {
                onSelectResult?.(result)
                setShowResults(false)
                setSelectedIndex(-1)
              }}
            >
              <div className="font-medium">{result.label}</div>
              {result.value !== result.label && (
                <div className="text-sm text-muted-foreground">{result.value}</div>
              )}
            </div>
          ))}
        </div>
      )
    }

    // 圖標渲染
    const renderIcons = () => (
      <>
        {/* 前綴圖標 */}
        {prefix && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            {prefix}
          </div>
        )}

        {/* 搜索圖標 */}
        {variant === 'search' && !prefix && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        )}

        {/* 後綴內容 */}
        {suffix && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            {suffix}
          </div>
        )}

        {/* 載入指示器 */}
        {isLoading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="tesla-loader w-4 h-4 border-2 border-tesla-electric-blue border-r-transparent rounded-full" />
          </div>
        )}

        {/* 狀態指示器 */}
        {!isLoading && hasError && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-red-400">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
        )}

        {!isLoading && isSuccess && !hasError && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-400">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
        )}
      </>
    )

    return (
      <div className={containerClassName} ref={containerRef}>
        {/* 主要輸入區域 */}
        <div className="relative" ref={focusAnimationRef as any}>
          {/* 標籤 */}
          {label && (
            <label className={labelClassName}>
              {label}
              {required && <span className="text-red-400 ml-1">*</span>}
            </label>
          )}

          {/* 輸入框 */}
          <input
            ref={mergedRef}
            type={type}
            className={inputClassName}
            disabled={disabled || isLoading}
            value={value}
            onChange={handleInputChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            onClick={handleClick}
            {...props}
          />

          {/* 圖標和指示器 */}
          {renderIcons()}

          {/* 波紋效果 */}
          {enableRipple && !shouldReduceAnimations && (
            <div ref={rippleRef as any} className="absolute inset-0 pointer-events-none overflow-hidden rounded-lg">
              {ripples.map((ripple) => (
                <div
                  key={ripple.id}
                  className="absolute rounded-full bg-tesla-electric-blue/20 animate-ping"
                  style={{
                    left: ripple.x - ripple.size / 2,
                    top: ripple.y - ripple.size / 2,
                    width: ripple.size,
                    height: ripple.size,
                  }}
                />
              ))}
            </div>
          )}

          {/* 錯誤動畫元素 */}
          <div ref={errorAnimationRef as any} className="absolute inset-0 pointer-events-none" />
        </div>

        {/* 搜索結果 */}
        {renderSearchResults()}

        {/* 輔助訊息 */}
        {displayMessage && (
          <div className={messageClassName}>
            {displayMessage}
          </div>
        )}
      </div>
    )
  }
)

TeslaInput.displayName = 'TeslaInput'

// 類型已在文件開頭導出