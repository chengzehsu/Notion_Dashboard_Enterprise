/**
 * Tesla 動畫效能監控系統
 * 
 * 互動設計師專用 - GPU 加速監控和低性能設備檢測
 * 提供即時 FPS 監控、GPU 使用率檢測和智能降級策略
 */

'use client';

export interface TeslaAnimationMetrics {
  fps: number;
  averageFPS: number;
  minimumFPS: number;
  maximumFPS: number;
  frameDrops: number;
  gpuMemoryUsage: number;
  renderTime: number;
  animationLoad: number;
  devicePerformance: 'high' | 'medium' | 'low';
  gpuTier: 'high' | 'medium' | 'low';
  timestamp: number;
}

export interface TeslaDeviceCapabilities {
  hardwareConcurrency: number;
  deviceMemory: number;
  maxTouchPoints: number;
  connection?: {
    effectiveType: string;
    downlink: number;
  };
  gpu?: {
    vendor: string;
    renderer: string;
    tier: 'high' | 'medium' | 'low';
  };
  supports: {
    webGL: boolean;
    webGL2: boolean;
    transformStyle: boolean;
    willChange: boolean;
    intersectionObserver: boolean;
    requestAnimationFrame: boolean;
  };
}

export interface TeslaAnimationConfig {
  enableGPUAcceleration: boolean;
  maxAnimationFPS: number;
  enableComplexAnimations: boolean;
  enableParticleEffects: boolean;
  enableGlowEffects: boolean;
  animationDuration: number;
  staggerDelay: number;
  qualityLevel: 'ultra' | 'high' | 'medium' | 'low';
}

/**
 * Tesla 動畫效能監控器
 * 即時監控動畫效能並提供智能優化建議
 */
export class TeslaAnimationMonitor {
  private static instance: TeslaAnimationMonitor;
  private metrics: TeslaAnimationMetrics[] = [];
  private frameCount = 0;
  private lastFrameTime = 0;
  private rafId: number | null = null;
  private observers: ((metrics: TeslaAnimationMetrics) => void)[] = [];
  private deviceCapabilities: TeslaDeviceCapabilities | null = null;
  private currentConfig: TeslaAnimationConfig;
  private animationElements = new WeakMap<Element, {
    startTime: number;
    endTime?: number;
    type: string;
  }>();

  private constructor() {
    this.currentConfig = this.getDefaultConfig();
    this.init();
  }

  static getInstance(): TeslaAnimationMonitor {
    if (!TeslaAnimationMonitor.instance) {
      TeslaAnimationMonitor.instance = new TeslaAnimationMonitor();
    }
    return TeslaAnimationMonitor.instance;
  }

  /**
   * 初始化動畫監控系統
   */
  private async init(): Promise<void> {
    if (typeof window === 'undefined') return;

    // 檢測設備能力
    this.deviceCapabilities = await this.detectDeviceCapabilities();
    
    // 根據設備能力調整配置
    this.currentConfig = this.optimizeConfigForDevice(this.deviceCapabilities);
    
    // 開始 FPS 監控
    this.startFPSMonitoring();
    
    // 監控 GPU 記憶體
    this.monitorGPUMemory();
    
    // 設置 ResizeObserver 監控版面變化
    this.setupLayoutObserver();
    
    console.log('🎭 Tesla Animation Monitor 已啟動', {
      devicePerformance: this.deviceCapabilities.supports,
      config: this.currentConfig
    });
  }

  /**
   * 檢測設備硬體能力
   */
  private async detectDeviceCapabilities(): Promise<TeslaDeviceCapabilities> {
    const navigator = window.navigator as any;
    
    // 基本硬體資訊
    const hardwareConcurrency = navigator.hardwareConcurrency || 4;
    const deviceMemory = navigator.deviceMemory || 4;
    const maxTouchPoints = navigator.maxTouchPoints || 0;
    
    // 網路連線資訊
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    
    // GPU 資訊檢測
    const gpu = await this.detectGPUCapabilities();
    
    // 瀏覽器功能支援檢測
    const supports = {
      webGL: this.checkWebGLSupport(),
      webGL2: this.checkWebGL2Support(),
      transformStyle: CSS.supports('transform-style', 'preserve-3d'),
      willChange: CSS.supports('will-change', 'transform'),
      intersectionObserver: 'IntersectionObserver' in window,
      requestAnimationFrame: 'requestAnimationFrame' in window,
    };

    return {
      hardwareConcurrency,
      deviceMemory,
      maxTouchPoints,
      connection: connection ? {
        effectiveType: connection.effectiveType,
        downlink: connection.downlink
      } : undefined,
      gpu,
      supports
    };
  }

  /**
   * 檢測 GPU 能力
   */
  private async detectGPUCapabilities(): Promise<{ vendor: string; renderer: string; tier: 'high' | 'medium' | 'low' }> {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      
      if (!gl) {
        return { vendor: 'unknown', renderer: 'unknown', tier: 'low' };
      }

      const debugInfo = (gl as WebGLRenderingContext).getExtension('WEBGL_debug_renderer_info');
      const vendor = debugInfo ? (gl as WebGLRenderingContext).getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) : 'unknown';
      const renderer = debugInfo ? (gl as WebGLRenderingContext).getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : 'unknown';
      
      // 根據 GPU 型號判斷性能等級
      const tier = this.classifyGPUTier(vendor, renderer);
      
      return { vendor, renderer, tier };
    } catch (error) {
      console.warn('GPU 檢測失敗:', error);
      return { vendor: 'unknown', renderer: 'unknown', tier: 'low' };
    }
  }

  /**
   * GPU 性能分級
   */
  private classifyGPUTier(vendor: string, renderer: string): 'high' | 'medium' | 'low' {
    const gpuString = `${vendor} ${renderer}`.toLowerCase();
    
    // 高端 GPU
    const highEndGPUs = [
      'rtx', 'gtx 1060', 'gtx 1070', 'gtx 1080', 'gtx 1660', 
      'radeon rx 5', 'radeon rx 6', 'radeon rx 7',
      'apple m1', 'apple m2', 'apple m3', 'apple gpu'
    ];
    
    // 中端 GPU
    const midRangeGPUs = [
      'gtx 950', 'gtx 960', 'gtx 1050',
      'radeon rx 4', 'radeon rx 560', 'radeon rx 570',
      'intel iris', 'intel arc'
    ];
    
    if (highEndGPUs.some(gpu => gpuString.includes(gpu))) {
      return 'high';
    }
    
    if (midRangeGPUs.some(gpu => gpuString.includes(gpu))) {
      return 'medium';
    }
    
    return 'low';
  }

  /**
   * 檢查 WebGL 支援
   */
  private checkWebGLSupport(): boolean {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      return !!gl;
    } catch {
      return false;
    }
  }

  /**
   * 檢查 WebGL2 支援
   */
  private checkWebGL2Support(): boolean {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2');
      return !!gl;
    } catch {
      return false;
    }
  }

  /**
   * 開始 FPS 監控
   */
  private startFPSMonitoring(): void {
    let frameCount = 0;
    let lastTime = performance.now();
    let lastReportTime = lastTime;
    const frameTimes: number[] = [];

    const measureFrame = (currentTime: number) => {
      frameCount++;
      
      // 計算幀間時間
      const deltaTime = currentTime - lastTime;
      frameTimes.push(deltaTime);
      lastTime = currentTime;

      // 每秒報告一次
      if (currentTime - lastReportTime >= 1000) {
        const fps = frameCount;
        const avgFrameTime = frameTimes.reduce((sum, time) => sum + time, 0) / frameTimes.length;
        const minFrameTime = Math.min(...frameTimes);
        const maxFrameTime = Math.max(...frameTimes);
        
        const metrics: TeslaAnimationMetrics = {
          fps,
          averageFPS: 1000 / avgFrameTime,
          minimumFPS: 1000 / maxFrameTime,
          maximumFPS: 1000 / minFrameTime,
          frameDrops: frameTimes.filter(time => time > 16.67).length, // >60fps
          gpuMemoryUsage: this.estimateGPUMemoryUsage(),
          renderTime: avgFrameTime,
          animationLoad: this.calculateAnimationLoad(),
          devicePerformance: this.deviceCapabilities?.gpu?.tier || 'medium',
          gpuTier: this.deviceCapabilities?.gpu?.tier || 'medium',
          timestamp: currentTime
        };

        this.recordMetrics(metrics);
        
        // 重置計數器
        frameCount = 0;
        lastReportTime = currentTime;
        frameTimes.length = 0;
      }

      this.rafId = requestAnimationFrame(measureFrame);
    };

    this.rafId = requestAnimationFrame(measureFrame);
  }

  /**
   * 監控 GPU 記憶體使用
   */
  private monitorGPUMemory(): void {
    if (!('memory' in performance)) return;

    setInterval(() => {
      const memInfo = (performance as any).memory;
      if (memInfo) {
        const usage = memInfo.usedJSHeapSize / memInfo.totalJSHeapSize;
        if (usage > 0.8) {
          console.warn('🚨 Tesla Animation: 記憶體使用率過高', `${(usage * 100).toFixed(1)}%`);
          this.notifyObservers('memory_warning', { usage });
        }
      }
    }, 5000);
  }

  /**
   * 估算 GPU 記憶體使用
   */
  private estimateGPUMemoryUsage(): number {
    // 簡化的 GPU 記憶體估算
    // 實際實作可能需要更複雜的計算
    const activeAnimations = document.querySelectorAll('[class*="tesla-motion"]:not([style*="display: none"])');
    const baseUsage = activeAnimations.length * 0.5; // MB per animation
    
    return Math.min(baseUsage, 100); // 最大 100MB
  }

  /**
   * 計算動畫負載
   */
  private calculateAnimationLoad(): number {
    const activeAnimations = document.querySelectorAll('[class*="tesla-motion"], [class*="animate-"]');
    const transforms = document.querySelectorAll('[style*="transform"], [style*="opacity"]');
    
    return (activeAnimations.length + transforms.length) / 10; // 正規化到 0-10
  }

  /**
   * 設置版面變化監控
   */
  private setupLayoutObserver(): void {
    if (!('ResizeObserver' in window)) return;

    const observer = new ResizeObserver((entries) => {
      // 檢測可能影響動畫效能的版面變化
      if (entries.length > 5) {
        console.warn('🚨 Tesla Animation: 大量版面變化可能影響動畫效能');
      }
    });

    // 監控主要容器
    const containers = document.querySelectorAll('[class*="tesla-"], .dashboard-container, main');
    containers.forEach(container => observer.observe(container));
  }

  /**
   * 記錄效能指標
   */
  private recordMetrics(metrics: TeslaAnimationMetrics): void {
    this.metrics.push(metrics);
    
    // 只保留最近 60 秒的資料
    const cutoff = metrics.timestamp - 60000;
    this.metrics = this.metrics.filter(m => m.timestamp > cutoff);
    
    // 通知觀察者
    this.observers.forEach(callback => callback(metrics));
    
    // 檢查是否需要動態調整
    this.checkPerformanceThresholds(metrics);
  }

  /**
   * 檢查效能閾值並自動調整
   */
  private checkPerformanceThresholds(metrics: TeslaAnimationMetrics): void {
    // FPS 過低時降級
    if (metrics.averageFPS < 30) {
      console.warn('🚨 Tesla Animation: FPS 過低，啟動效能優化');
      this.currentConfig = {
        ...this.currentConfig,
        enableComplexAnimations: false,
        enableParticleEffects: false,
        animationDuration: this.currentConfig.animationDuration * 0.7,
        qualityLevel: 'low'
      };
    }
    
    // 記憶體使用過高時優化
    if (metrics.gpuMemoryUsage > 80) {
      console.warn('🚨 Tesla Animation: GPU 記憶體使用過高');
      this.currentConfig = {
        ...this.currentConfig,
        enableGlowEffects: false,
        maxAnimationFPS: 30
      };
    }

    // 動畫負載過高時暫停新動畫
    if (metrics.animationLoad > 8) {
      console.warn('🚨 Tesla Animation: 動畫負載過高，暫停新動畫');
      this.pauseNewAnimations();
    }
  }

  /**
   * 獲取預設配置
   */
  private getDefaultConfig(): TeslaAnimationConfig {
    return {
      enableGPUAcceleration: true,
      maxAnimationFPS: 60,
      enableComplexAnimations: true,
      enableParticleEffects: true,
      enableGlowEffects: true,
      animationDuration: 1.0,
      staggerDelay: 100,
      qualityLevel: 'high'
    };
  }

  /**
   * 根據設備最佳化配置
   */
  private optimizeConfigForDevice(capabilities: TeslaDeviceCapabilities): TeslaAnimationConfig {
    const baseConfig = this.getDefaultConfig();
    
    // 根據 GPU 等級調整
    switch (capabilities.gpu?.tier) {
      case 'high':
        return {
          ...baseConfig,
          qualityLevel: 'ultra',
          maxAnimationFPS: 120,
          enableComplexAnimations: true,
          enableParticleEffects: true,
          enableGlowEffects: true
        };
        
      case 'medium':
        return {
          ...baseConfig,
          qualityLevel: 'high',
          maxAnimationFPS: 60,
          enableComplexAnimations: true,
          enableParticleEffects: false,
          animationDuration: 0.8
        };
        
      case 'low':
      default:
        return {
          ...baseConfig,
          qualityLevel: 'medium',
          maxAnimationFPS: 30,
          enableComplexAnimations: false,
          enableParticleEffects: false,
          enableGlowEffects: false,
          animationDuration: 0.5,
          staggerDelay: 50
        };
    }
  }

  /**
   * 暫停新動畫
   */
  private pauseNewAnimations(): void {
    // 添加全域 CSS 類別以暫停動畫
    document.documentElement.classList.add('tesla-animations-paused');
    
    // 3秒後恢復
    setTimeout(() => {
      document.documentElement.classList.remove('tesla-animations-paused');
    }, 3000);
  }

  /**
   * 通知觀察者
   */
  private notifyObservers(type: string, data: any): void {
    console.warn(`Tesla Animation Event: ${type}`, data);
  }

  // 公開方法

  /**
   * 註冊效能觀察者
   */
  public addObserver(callback: (metrics: TeslaAnimationMetrics) => void): void {
    this.observers.push(callback);
  }

  /**
   * 移除效能觀察者
   */
  public removeObserver(callback: (metrics: TeslaAnimationMetrics) => void): void {
    const index = this.observers.indexOf(callback);
    if (index > -1) {
      this.observers.splice(index, 1);
    }
  }

  /**
   * 獲取當前效能指標
   */
  public getCurrentMetrics(): TeslaAnimationMetrics | null {
    return this.metrics[this.metrics.length - 1] || null;
  }

  /**
   * 獲取歷史效能指標
   */
  public getMetricsHistory(): TeslaAnimationMetrics[] {
    return [...this.metrics];
  }

  /**
   * 獲取設備能力
   */
  public getDeviceCapabilities(): TeslaDeviceCapabilities | null {
    return this.deviceCapabilities;
  }

  /**
   * 獲取當前配置
   */
  public getCurrentConfig(): TeslaAnimationConfig {
    return { ...this.currentConfig };
  }

  /**
   * 手動更新配置
   */
  public updateConfig(newConfig: Partial<TeslaAnimationConfig>): void {
    this.currentConfig = { ...this.currentConfig, ...newConfig };
    console.log('🎭 Tesla Animation Config Updated:', this.currentConfig);
  }

  /**
   * 註冊動畫元素
   */
  public registerAnimation(element: Element, type: string): void {
    this.animationElements.set(element, {
      startTime: performance.now(),
      type
    });
  }

  /**
   * 取消註冊動畫元素
   */
  public unregisterAnimation(element: Element): void {
    const data = this.animationElements.get(element);
    if (data) {
      data.endTime = performance.now();
      this.animationElements.delete(element);
    }
  }

  /**
   * 強制垃圾回收（如果支援）
   */
  public forceGarbageCollection(): void {
    if ('gc' in window && typeof (window as any).gc === 'function') {
      (window as any).gc();
    }
  }

  /**
   * 停止監控
   */
  public stop(): void {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.observers.length = 0;
    this.metrics.length = 0;
  }

  /**
   * 生成效能報告
   */
  public generateReport(): {
    summary: any;
    recommendations: string[];
    rawMetrics: TeslaAnimationMetrics[];
  } {
    const recentMetrics = this.metrics.slice(-10);
    const avgFPS = recentMetrics.reduce((sum, m) => sum + m.averageFPS, 0) / recentMetrics.length;
    const avgFrameDrops = recentMetrics.reduce((sum, m) => sum + m.frameDrops, 0) / recentMetrics.length;
    
    const summary = {
      deviceTier: this.deviceCapabilities?.gpu?.tier || 'unknown',
      averageFPS: avgFPS || 0,
      frameDrops: avgFrameDrops || 0,
      memoryUsage: this.getCurrentMetrics()?.gpuMemoryUsage || 0,
      configQuality: this.currentConfig.qualityLevel,
      timestamp: Date.now()
    };
    
    const recommendations: string[] = [];
    
    if (avgFPS < 30) {
      recommendations.push('🔴 FPS 過低，建議降低動畫複雜度');
    }
    if (avgFrameDrops > 5) {
      recommendations.push('🟡 頻繁掉幀，建議優化動畫性能');
    }
    if (summary.memoryUsage > 50) {
      recommendations.push('🟡 GPU 記憶體使用較高，建議減少同時動畫數量');
    }
    
    return {
      summary,
      recommendations,
      rawMetrics: recentMetrics
    };
  }
}

/**
 * Tesla 動畫效能監控 Hook
 */
export function useTeslaAnimationMonitor() {
  const monitor = TeslaAnimationMonitor.getInstance();
  
  return {
    monitor,
    getCurrentMetrics: () => monitor.getCurrentMetrics(),
    getDeviceCapabilities: () => monitor.getDeviceCapabilities(),
    getCurrentConfig: () => monitor.getCurrentConfig(),
    updateConfig: (config: Partial<TeslaAnimationConfig>) => monitor.updateConfig(config),
    generateReport: () => monitor.generateReport()
  };
}