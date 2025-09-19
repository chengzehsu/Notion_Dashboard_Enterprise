// 性能監控和優化工具

export class PerformanceMonitor {
  private static instance: PerformanceMonitor
  private metrics: Map<string, number[]> = new Map()

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor()
    }
    return PerformanceMonitor.instance
  }

  // 測量函數執行時間
  async measureAsync<T>(name: string, fn: () => Promise<T>): Promise<T> {
    const start = performance.now()
    try {
      const result = await fn()
      this.recordMetric(name, performance.now() - start)
      return result
    } catch (error) {
      this.recordMetric(`${name}_error`, performance.now() - start)
      throw error
    }
  }

  // 記錄指標
  recordMetric(name: string, value: number): void {
    if (!this.metrics.has(name)) {
      this.metrics.set(name, [])
    }
    const values = this.metrics.get(name)!
    values.push(value)
    
    // 只保留最近 100 個值
    if (values.length > 100) {
      values.shift()
    }
  }

  // 獲取指標統計
  getMetricStats(name: string): { avg: number; min: number; max: number; count: number } | null {
    const values = this.metrics.get(name)
    if (!values || values.length === 0) {
      return null
    }

    const avg = values.reduce((sum, val) => sum + val, 0) / values.length
    const min = Math.min(...values)
    const max = Math.max(...values)
    
    return { avg, min, max, count: values.length }
  }

  // 獲取所有指標
  getAllMetrics(): Record<string, { avg: number; min: number; max: number; count: number }> {
    const result: Record<string, { avg: number; min: number; max: number; count: number }> = {}
    
    Array.from(this.metrics.keys()).forEach(name => {
      const stats = this.getMetricStats(name)
      if (stats) {
        result[name] = stats
      }
    })
    
    return result
  }
}

// 記憶化裝飾器
export function memoize<T extends (...args: any[]) => any>(
  fn: T,
  getKey?: (...args: Parameters<T>) => string
): T {
  const cache = new Map<string, ReturnType<T>>()
  
  return ((...args: Parameters<T>): ReturnType<T> => {
    const key = getKey ? getKey(...args) : JSON.stringify(args)
    
    if (cache.has(key)) {
      return cache.get(key)!
    }
    
    const result = fn(...args)
    cache.set(key, result)
    
    // 限制快取大小
    if (cache.size > 100) {
      const firstKey = cache.keys().next().value
      if (firstKey !== undefined) {
        cache.delete(firstKey)
      }
    }
    
    return result
  }) as T
}

// 防抖函數
export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn(...args), delay)
  }
}

// 節流函數  
export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// 數據預載入
export class DataPreloader {
  private preloadCache = new Map<string, Promise<any>>()

  preload<T>(key: string, fn: () => Promise<T>): Promise<T> {
    if (this.preloadCache.has(key)) {
      return this.preloadCache.get(key)!
    }

    const promise = fn().catch(error => {
      // 失敗時從快取中移除
      this.preloadCache.delete(key)
      throw error
    })

    this.preloadCache.set(key, promise)
    return promise
  }

  // 清除快取
  clearCache(key?: string): void {
    if (key) {
      this.preloadCache.delete(key)
    } else {
      this.preloadCache.clear()
    }
  }
}

// 批次處理
export class BatchProcessor<T, R> {
  private batch: T[] = []
  private timeoutId: NodeJS.Timeout | null = null

  constructor(
    private processFn: (items: T[]) => Promise<R[]>,
    private batchSize: number = 10,
    private delay: number = 100
  ) {}

  add(item: T): Promise<R> {
    return new Promise((resolve, reject) => {
      this.batch.push({ item, resolve, reject } as any)

      // 如果達到批次大小，立即處理
      if (this.batch.length >= this.batchSize) {
        this.processBatch()
      } else if (!this.timeoutId) {
        // 設置延遲處理
        this.timeoutId = setTimeout(() => {
          this.processBatch()
        }, this.delay)
      }
    })
  }

  private async processBatch(): Promise<void> {
    if (this.batch.length === 0) return

    const currentBatch = this.batch.splice(0, this.batchSize)
    if (this.timeoutId) {
      clearTimeout(this.timeoutId)
      this.timeoutId = null
    }

    try {
      const items = currentBatch.map((entry: any) => entry.item)
      const results = await this.processFn(items)

      currentBatch.forEach((entry: any, index) => {
        entry.resolve(results[index])
      })
    } catch (error) {
      currentBatch.forEach((entry: any) => {
        entry.reject(error)
      })
    }

    // 如果還有待處理項目，繼續處理
    if (this.batch.length > 0) {
      this.timeoutId = setTimeout(() => {
        this.processBatch()
      }, this.delay)
    }
  }
}

// 虛擬滾動助手
export function useVirtualScroll<T>(
  items: T[],
  containerHeight: number,
  itemHeight: number,
  overscan: number = 5
) {
  const visibleCount = Math.ceil(containerHeight / itemHeight)
  
  return {
    getVisibleRange: (scrollTop: number) => {
      const start = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan)
      const end = Math.min(items.length, start + visibleCount + overscan * 2)
      return { start, end }
    },
    getTotalHeight: () => items.length * itemHeight,
    getItemStyle: (index: number) => ({
      position: 'absolute' as const,
      top: index * itemHeight,
      height: itemHeight,
      width: '100%',
    })
  }
}