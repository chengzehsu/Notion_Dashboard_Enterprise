/**
 * Tesla 智能載入系統
 * 讓等待變成期待的載入體驗
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { TeslaMotion } from '@/components/animations/TeslaAnimationEngine';
import { useAccessibility } from '@/components/accessibility/TeslaAccessibilityProvider';
import { Zap, Database, BarChart3, Users, TrendingUp } from 'lucide-react';

interface LoadingStage {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  duration: number; // 預計耗時（毫秒）
  completed: boolean;
}

interface TeslaLoadingSystemProps {
  isLoading: boolean;
  currentStage?: string;
  progress?: number;
  estimatedTime?: number;
  onComplete?: () => void;
  customStages?: LoadingStage[];
}

const DEFAULT_STAGES: LoadingStage[] = [
  {
    id: 'connect',
    title: '連接 Notion 資料庫',
    description: '建立安全連線並驗證權限...',
    icon: <Database className="w-5 h-5" />,
    duration: 2000,
    completed: false,
  },
  {
    id: 'fetch',
    title: '提取業務資料',
    description: '正在獲取專案、客戶和活動資料...',
    icon: <Users className="w-5 h-5" />,
    duration: 3000,
    completed: false,
  },
  {
    id: 'process',
    title: '分析業務指標',
    description: '計算 KPI、轉化率和趨勢分析...',
    icon: <TrendingUp className="w-5 h-5" />,
    duration: 2500,
    completed: false,
  },
  {
    id: 'render',
    title: '準備視覺化',
    description: '生成圖表和儀表板組件...',
    icon: <BarChart3 className="w-5 h-5" />,
    duration: 1500,
    completed: false,
  },
];

export function TeslaLoadingSystem({
  isLoading,
  currentStage,
  progress = 0,
  estimatedTime,
  onComplete,
  customStages = DEFAULT_STAGES,
}: TeslaLoadingSystemProps) {
  const { preferences, announceToScreenReader } = useAccessibility();
  const [internalProgress, setInternalProgress] = useState(0);
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [stages, setStages] = useState(customStages);
  const [timeRemaining, setTimeRemaining] = useState(estimatedTime || 9000);

  // 模擬載入進度
  useEffect(() => {
    if (!isLoading) return;

    const interval = setInterval(() => {
      setInternalProgress(prev => {
        const newProgress = Math.min(prev + Math.random() * 15, 100);
        
        // 更新當前階段
        const totalStages = stages.length;
        const stageProgress = newProgress / 100 * totalStages;
        const newStageIndex = Math.floor(stageProgress);
        
        if (newStageIndex !== currentStageIndex && newStageIndex < totalStages) {
          setCurrentStageIndex(newStageIndex);
          
          // 標記前面的階段為完成
          setStages(prevStages => 
            prevStages.map((stage, index) => ({
              ...stage,
              completed: index < newStageIndex
            }))
          );

          // 無障礙播報
          if (preferences.screenReader) {
            announceToScreenReader(
              `載入進度 ${Math.round(newProgress)}%，當前階段：${stages[newStageIndex]?.title}`,
              'polite'
            );
          }
        }

        if (newProgress >= 100) {
          clearInterval(interval);
          setTimeout(() => onComplete?.(), 500);
        }
        
        return newProgress;
      });
    }, 200);

    return () => clearInterval(interval);
  }, [isLoading, currentStageIndex, stages, preferences.screenReader, announceToScreenReader, onComplete]);

  // 倒計時
  useEffect(() => {
    if (!isLoading || !timeRemaining) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => Math.max(0, prev - 1000));
    }, 1000);

    return () => clearInterval(timer);
  }, [isLoading, timeRemaining]);

  const actualProgress = progress || internalProgress;
  const currentStageData = stages[currentStageIndex];

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 bg-tesla-deep-space/90 backdrop-blur-sm z-50 flex items-center justify-center">
      <TeslaMotion variant="teslaEntrance">
        <Card className="tesla-card w-full max-w-md mx-4 bg-tesla-deep-space border-tesla-electric-blue/30">
          <CardContent className="p-8">
            {/* Tesla Logo 動畫 */}
            <div className="text-center mb-6">
              <TeslaMotion variant="teslaEntrance">
                <div className="w-16 h-16 mx-auto bg-tesla-electric-blue/20 rounded-full flex items-center justify-center mb-4">
                  <Zap className="w-8 h-8 text-tesla-electric-blue animate-pulse" />
                </div>
              </TeslaMotion>
              <h2 className="text-xl font-semibold text-white mb-2">
                Tesla Dashboard
              </h2>
              <p className="text-tesla-electric-blue text-sm">
                正在為您準備業務洞察
              </p>
            </div>

            {/* 進度條 */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">
                  載入進度
                </span>
                <span className="text-sm font-mono text-tesla-electric-blue">
                  {Math.round(actualProgress)}%
                </span>
              </div>
              
              <div className="w-full bg-muted/20 rounded-full h-2 overflow-hidden">
                <div
                  style={{
                    width: `${actualProgress}%`,
                    transition: 'width 0.5s ease-out'
                  }}
                  className="h-full bg-gradient-to-r from-tesla-electric-blue to-tesla-neon-green rounded-full shadow-glow"
                />
              </div>
            </div>

            {/* 當前階段資訊 */}
            {currentStageData && (
              <TeslaMotion variant="dataUpdate" key={currentStageData.id}>
                <div className="mb-6">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 bg-tesla-electric-blue/20 rounded-full flex items-center justify-center">
                      {currentStageData.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-white">
                        {currentStageData.title}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {currentStageData.description}
                      </p>
                    </div>
                    {currentStageData.completed && (
                      <div className="w-5 h-5 bg-tesla-neon-green rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full" />
                      </div>
                    )}
                  </div>
                </div>
              </TeslaMotion>
            )}

            {/* 階段列表 */}
            <div className="space-y-2 mb-6">
              {stages.map((stage, index) => (
                <div
                  key={stage.id}
                  className={`flex items-center gap-3 p-2 rounded-lg transition-all duration-300 ${
                    index === currentStageIndex
                      ? 'bg-tesla-electric-blue/10 border border-tesla-electric-blue/30'
                      : stage.completed
                      ? 'bg-tesla-neon-green/10'
                      : 'opacity-50'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    stage.completed
                      ? 'bg-tesla-neon-green text-white'
                      : index === currentStageIndex
                      ? 'bg-tesla-electric-blue text-white'
                      : 'bg-muted/20 text-muted-foreground'
                  }`}>
                    {stage.completed ? (
                      <div className="w-3 h-3 bg-white rounded-full" />
                    ) : (
                      <span className="text-xs font-bold">{index + 1}</span>
                    )}
                  </div>
                  <span className={`text-sm ${
                    stage.completed
                      ? 'text-tesla-neon-green'
                      : index === currentStageIndex
                      ? 'text-tesla-electric-blue'
                      : 'text-muted-foreground'
                  }`}>
                    {stage.title}
                  </span>
                </div>
              ))}
            </div>

            {/* 預估時間 */}
            {timeRemaining > 0 && (
              <div className="text-center">
                <p className="text-xs text-muted-foreground">
                  預計還需要{' '}
                  <span className="font-mono text-tesla-electric-blue">
                    {Math.ceil(timeRemaining / 1000)}
                  </span>{' '}
                  秒
                </p>
              </div>
            )}

            {/* 載入提示 */}
            <div className="text-center mt-4">
              <p className="text-xs text-muted-foreground italic">
                {actualProgress < 30 && "正在建立安全連線..."}
                {actualProgress >= 30 && actualProgress < 60 && "分析您的業務資料..."}
                {actualProgress >= 60 && actualProgress < 90 && "準備精美的視覺化..."}
                {actualProgress >= 90 && "即將完成，請稍候..."}
              </p>
            </div>

            {/* 無障礙文字 */}
            <div className="sr-only">
              載入進度 {Math.round(actualProgress)}%，
              當前階段：{currentStageData?.title}，
              {timeRemaining > 0 && `預計還需要 ${Math.ceil(timeRemaining / 1000)} 秒`}
            </div>
          </CardContent>
        </Card>
      </TeslaMotion>
    </div>
  );
}

/**
 * 載入錯誤狀態組件
 */
interface LoadingErrorProps {
  error: Error;
  onRetry: () => void;
  onCancel?: () => void;
}

export function TeslaLoadingError({ error, onRetry, onCancel }: LoadingErrorProps) {
  const { announceToScreenReader } = useAccessibility();

  useEffect(() => {
    announceToScreenReader(`載入發生錯誤：${error.message}`, 'assertive');
  }, [error.message, announceToScreenReader]);

  return (
    <div className="fixed inset-0 bg-tesla-deep-space/90 backdrop-blur-sm z-50 flex items-center justify-center">
      <TeslaMotion variant="teslaEntrance">
        <Card className="tesla-card w-full max-w-md mx-4 bg-tesla-deep-space border-red-500/30">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 mx-auto bg-red-500/20 rounded-full flex items-center justify-center mb-4">
              <Zap className="w-8 h-8 text-red-500" />
            </div>
            
            <h2 className="text-xl font-semibold text-white mb-2">
              載入遇到問題
            </h2>
            
            <p className="text-red-400 text-sm mb-6">
              {error.message || '連線或資料處理時發生錯誤'}
            </p>
            
            <div className="space-y-3">
              <button
                onClick={onRetry}
                className="w-full px-4 py-2 bg-tesla-electric-blue text-white rounded-lg hover:bg-tesla-electric-blue/80 transition-colors"
              >
                重新載入
              </button>
              
              {onCancel && (
                <button
                  onClick={onCancel}
                  className="w-full px-4 py-2 text-muted-foreground hover:text-white transition-colors"
                >
                  取消
                </button>
              )}
            </div>

            <div className="mt-4 p-3 bg-muted/10 rounded-lg">
              <p className="text-xs text-muted-foreground">
                💡 請檢查網路連線或聯繫技術支援
              </p>
            </div>
          </CardContent>
        </Card>
      </TeslaMotion>
    </div>
  );
}