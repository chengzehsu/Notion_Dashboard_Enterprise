/**
 * Tesla Animations Hook - 動態控制 Tesla 風格動畫
 * Interactive Designer Role Implementation
 */

import { useEffect, useRef, useCallback, useState } from 'react'

// 動畫類型定義
export type TeslaAnimationType = 
  | 'entrance' 
  | 'hover' 
  | 'magnetic' 
  | 'ripple' 
  | 'electric' 
  | 'charging' 
  | 'hologram' 
  | 'quantum' 
  | 'matrix' 
  | 'neural'
  | 'energy-flow'
  | 'data-stream'
  | 'particles'
  | 'tilt-3d'
  | 'counter'
  | 'success'
  | 'loading-dots'

// 動畫配置
export interface TeslaAnimationConfig {
  type: TeslaAnimationType
  duration?: number
  delay?: number
  repeat?: boolean | number
  trigger?: 'immediate' | 'hover' | 'click' | 'visible' | 'manual'
  easing?: 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out' | string
}

// 動畫狀態
export interface TeslaAnimationState {
  isAnimating: boolean
  isComplete: boolean
  currentIteration: number
  progress: number
}

// 主要動畫 Hook
export function useTeslaAnimation(config: TeslaAnimationConfig) {
  const elementRef = useRef<HTMLElement>(null)
  const [state, setState] = useState<TeslaAnimationState>({
    isAnimating: false,
    isComplete: false,
    currentIteration: 0,
    progress: 0
  })

  // 應用動畫類別
  const applyAnimationClass = useCallback((element: HTMLElement, animationType: TeslaAnimationType) => {
    const classMap = {
      'entrance': 'tesla-bounce-in',
      'hover': 'tesla-hover-lift',
      'magnetic': 'tesla-magnetic',
      'ripple': 'tesla-ripple',
      'electric': 'tesla-electric',
      'charging': 'tesla-charging',
      'hologram': 'tesla-hologram',
      'quantum': 'tesla-quantum',
      'matrix': 'tesla-matrix',
      'neural': 'tesla-neural',
      'energy-flow': 'tesla-energy-flow',
      'data-stream': 'tesla-data-stream',
      'particles': 'tesla-particles',
      'tilt-3d': 'tesla-tilt-3d',
      'counter': 'tesla-counter',
      'success': 'tesla-success-bounce',
      'loading-dots': 'tesla-loading-dots'
    }

    const className = classMap[animationType]
    if (className) {
      element.classList.add(className)
    }
  }, [])

  // 移除動畫類別
  const removeAnimationClass = useCallback((element: HTMLElement, animationType: TeslaAnimationType) => {
    const classMap = {
      'entrance': 'tesla-bounce-in',
      'hover': 'tesla-hover-lift',
      'magnetic': 'tesla-magnetic',
      'ripple': 'tesla-ripple',
      'electric': 'tesla-electric',
      'charging': 'tesla-charging',
      'hologram': 'tesla-hologram',
      'quantum': 'tesla-quantum',
      'matrix': 'tesla-matrix',
      'neural': 'tesla-neural',
      'energy-flow': 'tesla-energy-flow',
      'data-stream': 'tesla-data-stream',
      'particles': 'tesla-particles',
      'tilt-3d': 'tesla-tilt-3d',
      'counter': 'tesla-counter',
      'success': 'tesla-success-bounce',
      'loading-dots': 'tesla-loading-dots'
    }

    const className = classMap[animationType]
    if (className) {
      element.classList.remove(className)
    }
  }, [])

  // 開始動畫
  const startAnimation = useCallback(() => {
    const element = elementRef.current
    if (!element) return

    setState(prev => ({ ...prev, isAnimating: true, isComplete: false }))
    
    applyAnimationClass(element, config.type)

    // 監聽動畫事件
    const handleAnimationEnd = () => {
      setState(prev => ({ 
        ...prev, 
        isAnimating: false, 
        isComplete: true,
        currentIteration: prev.currentIteration + 1
      }))
      
      if (!config.repeat) {
        removeAnimationClass(element, config.type)
      }
    }

    element.addEventListener('animationend', handleAnimationEnd, { once: true })

    // 如果有設定持續時間，使用自定義持續時間
    if (config.duration) {
      element.style.animationDuration = `${config.duration}ms`
    }

    // 如果有設定延遲
    if (config.delay) {
      element.style.animationDelay = `${config.delay}ms`
    }

    // 如果有設定緩動函數
    if (config.easing) {
      element.style.animationTimingFunction = config.easing
    }

    return () => {
      element.removeEventListener('animationend', handleAnimationEnd)
    }
  }, [config, applyAnimationClass, removeAnimationClass])

  // 停止動畫
  const stopAnimation = useCallback(() => {
    const element = elementRef.current
    if (!element) return

    removeAnimationClass(element, config.type)
    setState(prev => ({ ...prev, isAnimating: false }))
  }, [config.type, removeAnimationClass])

  // 重置動畫
  const resetAnimation = useCallback(() => {
    const element = elementRef.current
    if (!element) return

    stopAnimation()
    setState({
      isAnimating: false,
      isComplete: false,
      currentIteration: 0,
      progress: 0
    })
  }, [stopAnimation])

  // 根據觸發條件設置事件監聽器
  useEffect(() => {
    const element = elementRef.current
    if (!element) return

    switch (config.trigger) {
      case 'immediate':
        startAnimation()
        break

      case 'hover':
        const handleMouseEnter = () => startAnimation()
        element.addEventListener('mouseenter', handleMouseEnter)
        return () => element.removeEventListener('mouseenter', handleMouseEnter)

      case 'click':
        const handleClick = () => startAnimation()
        element.addEventListener('click', handleClick)
        return () => element.removeEventListener('click', handleClick)

      case 'visible':
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                startAnimation()
              }
            })
          },
          { threshold: 0.1 }
        )
        observer.observe(element)
        return () => observer.disconnect()

      default:
        break
    }
  }, [config.trigger, startAnimation])

  return {
    ref: elementRef,
    state,
    startAnimation,
    stopAnimation,
    resetAnimation
  }
}

// 數字計數動畫 Hook
export function useTeslaCounter(
  targetValue: number, 
  duration: number = 2000, 
  startOnVisible: boolean = true
) {
  const [currentValue, setCurrentValue] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const elementRef = useRef<HTMLElement>(null)

  const startCounting = useCallback(() => {
    if (isAnimating) return

    setIsAnimating(true)
    const startTime = Date.now()
    const startValue = currentValue

    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      
      // 使用緩動函數
      const easeOutQuart = 1 - Math.pow(1 - progress, 4)
      const newValue = startValue + (targetValue - startValue) * easeOutQuart
      
      setCurrentValue(Math.floor(newValue))

      if (progress < 1) {
        requestAnimationFrame(animate)
      } else {
        setCurrentValue(targetValue)
        setIsAnimating(false)
      }
    }

    animate()
  }, [targetValue, duration, currentValue, isAnimating])

  // 可見性觸發
  useEffect(() => {
    if (!startOnVisible) return
    
    const element = elementRef.current
    if (!element) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !isAnimating) {
            startCounting()
          }
        })
      },
      { threshold: 0.5 }
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [startOnVisible, startCounting, isAnimating])

  return {
    ref: elementRef,
    value: currentValue,
    isAnimating,
    startCounting,
    reset: () => setCurrentValue(0)
  }
}

// 粒子系統 Hook
export function useTeslaParticles(particleCount: number = 50) {
  const containerRef = useRef<HTMLElement>(null)
  const [particles, setParticles] = useState<Array<{
    id: number
    x: number
    y: number
    opacity: number
    size: number
  }>>([])

  const generateParticles = useCallback(() => {
    const newParticles = Array.from({ length: particleCount }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      opacity: Math.random() * 0.8 + 0.2,
      size: Math.random() * 3 + 1
    }))
    setParticles(newParticles)
  }, [particleCount])

  useEffect(() => {
    generateParticles()
  }, [generateParticles])

  return {
    ref: containerRef,
    particles,
    regenerate: generateParticles
  }
}

// 波紋效果 Hook
export function useTeslaRipple() {
  const elementRef = useRef<HTMLElement>(null)
  const [ripples, setRipples] = useState<Array<{
    id: number
    x: number
    y: number
    size: number
  }>>([])

  const createRipple = useCallback((event: React.MouseEvent | MouseEvent) => {
    const element = elementRef.current
    if (!element) return

    const rect = element.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    const size = Math.max(rect.width, rect.height) * 2

    const newRipple = {
      id: Date.now(),
      x,
      y,
      size
    }

    setRipples(prev => [...prev, newRipple])

    // 移除波紋
    setTimeout(() => {
      setRipples(prev => prev.filter(ripple => ripple.id !== newRipple.id))
    }, 600)
  }, [])

  useEffect(() => {
    const element = elementRef.current
    if (!element) return

    const handleClick = (event: MouseEvent) => createRipple(event)
    element.addEventListener('click', handleClick)

    return () => element.removeEventListener('click', handleClick)
  }, [createRipple])

  return {
    ref: elementRef,
    ripples,
    createRipple
  }
}

// 性能監控 Hook
export function useTeslaAnimationPerformance() {
  const [fps, setFPS] = useState(60)
  const [isReducedMotion, setIsReducedMotion] = useState(false)
  const frameCount = useRef(0)
  const lastTime = useRef(performance.now())

  useEffect(() => {
    // 檢測減少動畫偏好
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setIsReducedMotion(mediaQuery.matches)

    const handleChange = (e: MediaQueryListEvent) => {
      setIsReducedMotion(e.matches)
    }

    mediaQuery.addEventListener('change', handleChange)

    // FPS 監控
    const measureFPS = () => {
      frameCount.current++
      const currentTime = performance.now()
      
      if (currentTime - lastTime.current >= 1000) {
        setFPS(frameCount.current)
        frameCount.current = 0
        lastTime.current = currentTime
      }
      
      requestAnimationFrame(measureFPS)
    }

    measureFPS()

    return () => {
      mediaQuery.removeEventListener('change', handleChange)
    }
  }, [])

  return {
    fps,
    isReducedMotion,
    shouldReduceAnimations: isReducedMotion || fps < 30
  }
}

// 組合動畫 Hook
export function useTeslaSequence(animations: TeslaAnimationConfig[]) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const timeoutRef = useRef<NodeJS.Timeout>()

  const playSequence = useCallback(() => {
    if (isPlaying) return

    setIsPlaying(true)
    setCurrentIndex(0)

    const playNext = (index: number) => {
      if (index >= animations.length) {
        setIsPlaying(false)
        return
      }

      setCurrentIndex(index)
      const animation = animations[index]
      const duration = animation.duration || 500
      const delay = animation.delay || 0

      timeoutRef.current = setTimeout(() => {
        playNext(index + 1)
      }, duration + delay)
    }

    playNext(0)
  }, [animations, isPlaying])

  const stopSequence = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    setIsPlaying(false)
    setCurrentIndex(0)
  }, [])

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  return {
    currentAnimation: animations[currentIndex],
    currentIndex,
    isPlaying,
    playSequence,
    stopSequence
  }
}