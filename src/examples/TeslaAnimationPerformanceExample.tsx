/**
 * Tesla 動畫效能優化系統 - 使用範例
 * 
 * 互動設計師專用 - 展示完整的動畫效能監控和智能優化功能
 */

'use client';

import React, { useState, useEffect } from 'react';
import { TeslaCard } from '@/components/ui/TeslaCard';
import { TeslaButton } from '@/components/ui/TeslaButton';

// 模擬動畫監控 Hook（簡化版本）
const useTeslaAnimationMonitor = () => ({
  monitor: () => ({}),
  getCurrentMetrics: () => ({
    averageFPS: 60,
    frameDrops: 0,
    gpuMemoryUsage: 45.2,
    animationLoad: 3.8
  }),
  getDeviceCapabilities: () => ({
    gpu: { tier: 'high' },
    hardwareConcurrency: 8,
    deviceMemory: 16,
    supports: {
      webGL: true,
      webGL2: true,
      willChange: true
    }
  }),
  generateReport: () => ({
    timestamp: Date.now(),
    metrics: {},
    deviceInfo: {},
    summary: 'Performance report generated'
  })
});

// 模擬動畫組件和工具
const TeslaAnimationOptimizerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="tesla-animation-provider">{children}</div>
);

const TeslaOptimizedAnimation: React.FC<{
  variant: string;
  priority: string;
  delay?: number;
  children: React.ReactNode;
  onPerformanceWarning?: (warning: any) => void;
  className?: string;
  style?: React.CSSProperties;
}> = ({ children, className, style }) => (
  <div className={className} style={style}>{children}</div>
);

const TeslaAnimationDebugger: React.FC = () => (
  <div className="fixed bottom-4 right-4 bg-tesla-deep-space/90 border border-tesla-electric-blue/30 rounded-lg p-4">
    <h3 className="text-sm font-semibold text-tesla-electric-blue mb-2">動畫調試器</h3>
    <div className="text-xs text-tesla-white/70">
      <div>FPS: 60</div>
      <div>動畫數量: 12</div>
      <div>GPU 使用率: 45%</div>
    </div>
  </div>
);

// 模擬工具類
const TeslaAnimationUtils = {
  warmupAnimations: () => {
    console.log('GPU 預熱完成');
  }
};

export function TeslaAnimationPerformanceExample() {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [performanceData, setPerformanceData] = useState<any>(null);
  const [showDebugger, setShowDebugger] = useState(true);

  return (
    <TeslaAnimationOptimizerProvider>
      <div className="min-h-screen bg-tesla-deep-space p-8">
        {/* 標題區域 */}
        <TeslaOptimizedAnimation variant="entrance" priority="critical">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-tesla-electric-blue mb-4">
              Tesla 動畫效能優化系統
            </h1>
            <p className="text-tesla-white/70 text-lg">
              智能效能監控 • GPU 加速 • 自動降級 • 無障礙支援
            </p>
          </div>
        </TeslaOptimizedAnimation>

        {/* 控制面板 */}
        <TeslaOptimizedAnimation variant="entrance" priority="high" delay={200}>
          <TeslaCard className="mb-8">
            <div className="p-6">
              <h2 className="text-xl font-semibold text-tesla-electric-blue mb-4">
                效能監控控制台
              </h2>
              
              <div className="flex flex-wrap gap-4 mb-6">
                <TeslaButton
                  onClick={() => setIsMonitoring(!isMonitoring)}
                  variant={isMonitoring ? "secondary" : "primary"}
                >
                  {isMonitoring ? "停止監控" : "開始監控"}
                </TeslaButton>
                
                <TeslaButton
                  onClick={() => setShowDebugger(!showDebugger)}
                  variant="secondary"
                >
                  {showDebugger ? "隱藏" : "顯示"} 調試器
                </TeslaButton>
                
                <TeslaButton
                  onClick={() => TeslaAnimationUtils.warmupAnimations()}
                  variant="secondary"
                >
                  預熱 GPU
                </TeslaButton>
                
                <TeslaButton
                  onClick={() => window.location.reload()}
                  variant="secondary"
                >
                  重置系統
                </TeslaButton>
              </div>

              <PerformanceMetricsDisplay />
            </div>
          </TeslaCard>
        </TeslaOptimizedAnimation>

        {/* 動畫測試區域 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* 高優先級動畫測試 */}
          <TeslaOptimizedAnimation variant="entrance" priority="high" delay={300}>
            <TeslaCard className="tesla-hover-lift">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-tesla-electric-blue mb-3">
                  高優先級動畫
                </h3>
                <div className="space-y-3">
                  <div className="tesla-quality-ultra tesla-glow p-3 rounded-lg border border-tesla-electric-blue/30">
                    Ultra 品質效果
                  </div>
                  <div className="tesla-quality-high tesla-pulse p-3 rounded-lg border border-tesla-electric-blue/20">
                    High 品質效果
                  </div>
                </div>
              </div>
            </TeslaCard>
          </TeslaOptimizedAnimation>

          {/* 中優先級動畫測試 */}
          <TeslaOptimizedAnimation variant="entrance" priority="medium" delay={400}>
            <TeslaCard className="tesla-hover-scale">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-tesla-electric-blue mb-3">
                  中優先級動畫
                </h3>
                <div className="space-y-3">
                  <div className="tesla-quality-medium tesla-electric p-3 rounded-lg border border-tesla-electric-blue/20">
                    Medium 品質效果
                  </div>
                  <div className="tesla-quality-low tesla-shimmer p-3 rounded-lg border border-tesla-electric-blue/10">
                    Low 品質效果
                  </div>
                </div>
              </div>
            </TeslaCard>
          </TeslaOptimizedAnimation>

          {/* 低優先級動畫測試 */}
          <TeslaOptimizedAnimation variant="entrance" priority="low" delay={500}>
            <TeslaCard className="tesla-magnetic">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-tesla-electric-blue mb-3">
                  低優先級動畫
                </h3>
                <div className="space-y-3">
                  <div className="tesla-quality-minimal p-3 rounded-lg border border-tesla-electric-blue/10">
                    Minimal 品質效果
                  </div>
                  <div className="tesla-static p-3 rounded-lg border border-gray-600">
                    靜態內容 (無動畫)
                  </div>
                </div>
              </div>
            </TeslaCard>
          </TeslaOptimizedAnimation>
        </div>

        {/* 互動式動畫測試 */}
        <TeslaOptimizedAnimation variant="entrance" priority="medium" delay={600}>
          <TeslaCard className="mb-8">
            <div className="p-6">
              <h2 className="text-xl font-semibold text-tesla-electric-blue mb-4">
                互動式動畫測試
              </h2>
              
              <InteractiveAnimationTests />
            </div>
          </TeslaCard>
        </TeslaOptimizedAnimation>

        {/* 壓力測試區域 */}
        <TeslaOptimizedAnimation variant="entrance" priority="low" delay={700}>
          <TeslaCard>
            <div className="p-6">
              <h2 className="text-xl font-semibold text-tesla-electric-blue mb-4">
                動畫壓力測試
              </h2>
              
              <StressTestArea />
            </div>
          </TeslaCard>
        </TeslaOptimizedAnimation>

        {/* 調試器 */}
        {showDebugger && <TeslaAnimationDebugger />}
      </div>
    </TeslaAnimationOptimizerProvider>
  );
}

/**
 * 效能指標顯示組件
 */
function PerformanceMetricsDisplay() {
  const { monitor, getCurrentMetrics, getDeviceCapabilities, generateReport } = useTeslaAnimationMonitor();
  const [metrics, setMetrics] = useState<any>(null);
  const [deviceInfo, setDeviceInfo] = useState<any>(null);

  useEffect(() => {
    // 獲取設備資訊
    setDeviceInfo(getDeviceCapabilities());

    // 定期更新效能指標
    const interval = setInterval(() => {
      const currentMetrics = getCurrentMetrics();
      setMetrics(currentMetrics);
    }, 1000);

    return () => clearInterval(interval);
  }, [getCurrentMetrics, getDeviceCapabilities]);

  const handleGenerateReport = () => {
    const report = generateReport();
    console.log('Tesla Animation Performance Report:', report);
    
    // 下載報告
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tesla-animation-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* 即時效能指標 */}
      {metrics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-tesla-deep-space/50 p-3 rounded-lg">
            <div className="text-sm text-tesla-white/70">FPS</div>
            <div className={`text-xl font-bold ${
              metrics.averageFPS > 50 ? 'text-green-400' :
              metrics.averageFPS > 30 ? 'text-yellow-400' : 'text-red-400'
            }`}>
              {metrics.averageFPS.toFixed(1)}
            </div>
          </div>
          
          <div className="bg-tesla-deep-space/50 p-3 rounded-lg">
            <div className="text-sm text-tesla-white/70">Frame Drops</div>
            <div className={`text-xl font-bold ${
              metrics.frameDrops < 3 ? 'text-green-400' :
              metrics.frameDrops < 10 ? 'text-yellow-400' : 'text-red-400'
            }`}>
              {metrics.frameDrops}
            </div>
          </div>
          
          <div className="bg-tesla-deep-space/50 p-3 rounded-lg">
            <div className="text-sm text-tesla-white/70">GPU Memory</div>
            <div className={`text-xl font-bold ${
              metrics.gpuMemoryUsage < 50 ? 'text-green-400' :
              metrics.gpuMemoryUsage < 80 ? 'text-yellow-400' : 'text-red-400'
            }`}>
              {metrics.gpuMemoryUsage.toFixed(1)}MB
            </div>
          </div>
          
          <div className="bg-tesla-deep-space/50 p-3 rounded-lg">
            <div className="text-sm text-tesla-white/70">Animation Load</div>
            <div className={`text-xl font-bold ${
              metrics.animationLoad < 5 ? 'text-green-400' :
              metrics.animationLoad < 8 ? 'text-yellow-400' : 'text-red-400'
            }`}>
              {metrics.animationLoad.toFixed(1)}
            </div>
          </div>
        </div>
      )}

      {/* 設備資訊 */}
      {deviceInfo && (
        <div className="bg-tesla-deep-space/30 p-4 rounded-lg">
          <h4 className="text-sm font-semibold text-tesla-electric-blue mb-2">設備資訊</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-tesla-white/70">GPU 等級:</span>
              <span className="ml-2 text-tesla-white">{deviceInfo.gpu?.tier || 'Unknown'}</span>
            </div>
            <div>
              <span className="text-tesla-white/70">CPU 核心:</span>
              <span className="ml-2 text-tesla-white">{deviceInfo.hardwareConcurrency}</span>
            </div>
            <div>
              <span className="text-tesla-white/70">記憶體:</span>
              <span className="ml-2 text-tesla-white">{deviceInfo.deviceMemory}GB</span>
            </div>
            <div>
              <span className="text-tesla-white/70">WebGL:</span>
              <span className={`ml-2 ${deviceInfo.supports.webGL ? 'text-green-400' : 'text-red-400'}`}>
                {deviceInfo.supports.webGL ? '支援' : '不支援'}
              </span>
            </div>
            <div>
              <span className="text-tesla-white/70">WebGL2:</span>
              <span className={`ml-2 ${deviceInfo.supports.webGL2 ? 'text-green-400' : 'text-red-400'}`}>
                {deviceInfo.supports.webGL2 ? '支援' : '不支援'}
              </span>
            </div>
            <div>
              <span className="text-tesla-white/70">will-change:</span>
              <span className={`ml-2 ${deviceInfo.supports.willChange ? 'text-green-400' : 'text-red-400'}`}>
                {deviceInfo.supports.willChange ? '支援' : '不支援'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 報告生成 */}
      <div className="flex justify-end">
        <TeslaButton onClick={handleGenerateReport} variant="secondary" size="sm">
          生成效能報告
        </TeslaButton>
      </div>
    </div>
  );
}

/**
 * 互動式動畫測試組件
 */
function InteractiveAnimationTests() {
  const [activeAnimation, setActiveAnimation] = useState<string | null>(null);

  const animationTests = [
    { id: 'hover', name: 'Hover 效果', variant: 'hover' },
    { id: 'loading', name: '載入動畫', variant: 'loading' },
    { id: 'entrance', name: '入場動畫', variant: 'entrance' },
    { id: 'data-update', name: '數據更新', variant: 'data-update' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {animationTests.map((test) => (
          <TeslaButton
            key={test.id}
            size="sm"
            variant={activeAnimation === test.id ? "primary" : "secondary"}
            onClick={() => setActiveAnimation(activeAnimation === test.id ? null : test.id)}
          >
            {test.name}
          </TeslaButton>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {Array.from({ length: 6 }, (_, index) => (
          <TeslaOptimizedAnimation
            key={index}
            variant={activeAnimation as any || 'entrance'}
            priority="medium"
            onPerformanceWarning={(warning) => {
              console.warn(`Animation ${index} warning:`, warning);
            }}
          >
            <div className="tesla-hover-glow p-4 bg-tesla-deep-space/50 rounded-lg border border-tesla-electric-blue/20 text-center">
              測試卡片 {index + 1}
              {activeAnimation === 'loading' && (
                <div className="tesla-loading-dots mt-2 justify-center">
                  <div></div>
                  <div></div>
                  <div></div>
                </div>
              )}
            </div>
          </TeslaOptimizedAnimation>
        ))}
      </div>
    </div>
  );
}

/**
 * 壓力測試區域組件
 */
function StressTestArea() {
  const [elementCount, setElementCount] = useState(10);
  const [isStressTesting, setIsStressTesting] = useState(false);

  const runStressTest = () => {
    setIsStressTesting(true);
    
    // 漸進式增加元素數量
    let currentCount = 10;
    const interval = setInterval(() => {
      currentCount += 10;
      setElementCount(currentCount);
      
      if (currentCount >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          setIsStressTesting(false);
          setElementCount(10);
        }, 5000);
      }
    }, 1000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <TeslaButton
          onClick={runStressTest}
          disabled={isStressTesting}
          variant={isStressTesting ? "secondary" : "primary"}
        >
          {isStressTesting ? "壓力測試中..." : "開始壓力測試"}
        </TeslaButton>
        
        <div className="text-sm text-tesla-white/70">
          當前元素數量: {elementCount}
        </div>
      </div>

      <div className="grid grid-cols-5 md:grid-cols-10 gap-2 max-h-60 overflow-auto tesla-scrollbar">
        {Array.from({ length: elementCount }, (_, index) => (
          <TeslaOptimizedAnimation
            key={index}
            variant="entrance"
            priority="low"
            className="tesla-stagger-children"
            style={{ '--stagger-index': index } as React.CSSProperties}
          >
            <div className="tesla-quality-low w-8 h-8 bg-tesla-electric-blue/20 rounded border border-tesla-electric-blue/30 flex items-center justify-center text-xs">
              {index + 1}
            </div>
          </TeslaOptimizedAnimation>
        ))}
      </div>

      {isStressTesting && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
          <div className="text-yellow-400 text-sm font-semibold">
            ⚠️ 壓力測試進行中
          </div>
          <div className="text-yellow-300/70 text-xs mt-1">
            系統將自動監控效能並調整動畫品質
          </div>
        </div>
      )}
    </div>
  );
}

export default TeslaAnimationPerformanceExample;