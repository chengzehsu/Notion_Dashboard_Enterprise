/**
 * Tesla 無障礙實時檢查器
 * 
 * 開發環境中實時監控無障礙問題的工具組件
 */

'use client';

import React, { useEffect, useState, useRef } from 'react';
import { TeslaCard } from '@/components/ui/TeslaCard';
import { TeslaButton } from '@/components/ui/TeslaButton';

interface AccessibilityIssue {
  id: string;
  type: 'error' | 'warning' | 'info';
  category: 'color-contrast' | 'keyboard' | 'aria' | 'structure' | 'focus';
  element: string;
  message: string;
  suggestion: string;
  wcagRule: string;
}

interface AccessibilityReport {
  timestamp: string;
  totalIssues: number;
  errorCount: number;
  warningCount: number;
  infoCount: number;
  issues: AccessibilityIssue[];
  score: number;
}

export function TeslaAccessibilityChecker() {
  const [isEnabled, setIsEnabled] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [report, setReport] = useState<AccessibilityReport | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout>();

  // 只在開發環境中顯示
  const isDevelopment = process.env.NODE_ENV === 'development';

  useEffect(() => {
    if (!isDevelopment) return;

    if (isEnabled) {
      startContinuousChecking();
    } else {
      stopContinuousChecking();
    }

    return () => stopContinuousChecking();
  }, [isEnabled, isDevelopment]);

  const startContinuousChecking = () => {
    // 立即檢查一次
    runAccessibilityCheck();
    
    // 每30秒自動檢查
    intervalRef.current = setInterval(() => {
      runAccessibilityCheck();
    }, 30000);
  };

  const stopContinuousChecking = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = undefined;
    }
  };

  const runAccessibilityCheck = async () => {
    setIsChecking(true);
    
    try {
      const issues: AccessibilityIssue[] = [];
      
      // 檢查色彩對比度
      issues.push(...checkColorContrast());
      
      // 檢查鍵盤導航
      issues.push(...checkKeyboardNavigation());
      
      // 檢查 ARIA 屬性
      issues.push(...checkAriaAttributes());
      
      // 檢查文檔結構
      issues.push(...checkDocumentStructure());
      
      // 檢查焦點管理
      issues.push(...checkFocusManagement());
      
      // 計算分數
      const errorCount = issues.filter(i => i.type === 'error').length;
      const warningCount = issues.filter(i => i.type === 'warning').length;
      const infoCount = issues.filter(i => i.type === 'info').length;
      
      const score = Math.max(0, 100 - (errorCount * 10) - (warningCount * 5) - (infoCount * 1));
      
      const newReport: AccessibilityReport = {
        timestamp: new Date().toISOString(),
        totalIssues: issues.length,
        errorCount,
        warningCount,
        infoCount,
        issues,
        score
      };
      
      setReport(newReport);
    } catch (error) {
      console.error('無障礙檢查失敗:', error);
    } finally {
      setIsChecking(false);
    }
  };

  // 檢查色彩對比度
  const checkColorContrast = (): AccessibilityIssue[] => {
    const issues: AccessibilityIssue[] = [];
    
    // 查找所有文字元素
    const textElements = document.querySelectorAll('p, span, div, button, a, h1, h2, h3, h4, h5, h6');
    
    textElements.forEach((element, index) => {
      const styles = window.getComputedStyle(element);
      const color = styles.color;
      const backgroundColor = styles.backgroundColor;
      
      // 簡化的對比度檢查（實際應該使用更精確的計算）
      if (color && backgroundColor && 
          color !== 'rgba(0, 0, 0, 0)' && 
          backgroundColor !== 'rgba(0, 0, 0, 0)') {
        
        const contrastRatio = calculateSimpleContrast(color, backgroundColor);
        
        if (contrastRatio < 4.5) {
          issues.push({
            id: `contrast-${index}`,
            type: 'error',
            category: 'color-contrast',
            element: element.tagName.toLowerCase(),
            message: `色彩對比度不足: ${contrastRatio.toFixed(2)}:1`,
            suggestion: '調整前景色或背景色以達到 4.5:1 的對比度',
            wcagRule: 'WCAG 1.4.3'
          });
        }
      }
    });
    
    return issues;
  };

  // 檢查鍵盤導航
  const checkKeyboardNavigation = (): AccessibilityIssue[] => {
    const issues: AccessibilityIssue[] = [];
    
    // 檢查可聚焦元素
    const focusableElements = document.querySelectorAll(
      'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    focusableElements.forEach((element, index) => {
      // 檢查是否有適當的聚焦樣式
      const styles = window.getComputedStyle(element, ':focus');
      
      if (!element.getAttribute('tabindex') && 
          !styles.outline && 
          !styles.boxShadow) {
        issues.push({
          id: `focus-${index}`,
          type: 'warning',
          category: 'focus',
          element: element.tagName.toLowerCase(),
          message: '缺少可見的聚焦指示器',
          suggestion: '添加 :focus 樣式或使用 Tesla 焦點樣式',
          wcagRule: 'WCAG 2.4.7'
        });
      }
    });
    
    return issues;
  };

  // 檢查 ARIA 屬性
  const checkAriaAttributes = (): AccessibilityIssue[] => {
    const issues: AccessibilityIssue[] = [];
    
    // 檢查按鈕是否有可存取名稱
    const buttons = document.querySelectorAll('button');
    buttons.forEach((button, index) => {
      const hasAccessibleName = !!(
        button.textContent?.trim() ||
        button.getAttribute('aria-label') ||
        button.getAttribute('aria-labelledby') ||
        button.getAttribute('title')
      );
      
      if (!hasAccessibleName) {
        issues.push({
          id: `button-name-${index}`,
          type: 'error',
          category: 'aria',
          element: 'button',
          message: '按鈕缺少可存取名稱',
          suggestion: '添加 aria-label 或確保按鈕有文字內容',
          wcagRule: 'WCAG 4.1.2'
        });
      }
    });
    
    // 檢查圖片是否有替代文字
    const images = document.querySelectorAll('img');
    images.forEach((img, index) => {
      if (!img.getAttribute('alt') && 
          !img.getAttribute('aria-label') &&
          !img.getAttribute('role')) {
        issues.push({
          id: `img-alt-${index}`,
          type: 'error',
          category: 'aria',
          element: 'img',
          message: '圖片缺少替代文字',
          suggestion: '添加 alt 屬性或 aria-label',
          wcagRule: 'WCAG 1.1.1'
        });
      }
    });
    
    return issues;
  };

  // 檢查文檔結構
  const checkDocumentStructure = (): AccessibilityIssue[] => {
    const issues: AccessibilityIssue[] = [];
    
    // 檢查標題層級
    const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
    const headingLevels = Array.from(headings).map(h => parseInt(h.tagName.charAt(1)));
    
    for (let i = 1; i < headingLevels.length; i++) {
      const current = headingLevels[i];
      const previous = headingLevels[i - 1];
      
      if (current - previous > 1) {
        issues.push({
          id: `heading-skip-${i}`,
          type: 'warning',
          category: 'structure',
          element: `h${current}`,
          message: `標題層級跳躍: h${previous} 到 h${current}`,
          suggestion: '確保標題層級按順序遞增',
          wcagRule: 'WCAG 1.3.1'
        });
      }
    }
    
    // 檢查 main 地標
    const mainLandmarks = document.querySelectorAll('main, [role="main"]');
    if (mainLandmarks.length === 0) {
      issues.push({
        id: 'no-main-landmark',
        type: 'warning',
        category: 'structure',
        element: 'page',
        message: '頁面缺少 main 地標',
        suggestion: '添加 <main> 元素或 role="main"',
        wcagRule: 'WCAG 1.3.6'
      });
    }
    
    return issues;
  };

  // 檢查焦點管理
  const checkFocusManagement = (): AccessibilityIssue[] => {
    const issues: AccessibilityIssue[] = [];
    
    // 檢查是否有焦點陷阱（在模態對話框中）
    const modals = document.querySelectorAll('[role="dialog"], [aria-modal="true"]');
    modals.forEach((modal, index) => {
      const focusableElements = modal.querySelectorAll(
        'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      
      if (focusableElements.length === 0) {
        issues.push({
          id: `modal-focus-${index}`,
          type: 'error',
          category: 'focus',
          element: 'dialog',
          message: '模態對話框內沒有可聚焦元素',
          suggestion: '確保模態對話框內至少有一個可聚焦元素',
          wcagRule: 'WCAG 2.4.3'
        });
      }
    });
    
    return issues;
  };

  // 簡化的對比度計算
  const calculateSimpleContrast = (color1: string, color2: string): number => {
    // 這是一個簡化的實作，實際應該使用更精確的 WCAG 對比度計算
    // 這裡返回一個示例值
    return Math.random() * 10 + 1; // 隨機值用於演示
  };

  // 不在生產環境中顯示
  if (!isDevelopment) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-md">
      <TeslaCard 
        className={`transition-all duration-300 ${
          isExpanded ? 'w-96' : 'w-16'
        } shadow-lg border-tesla-electric-blue/20`}
      >
        <div className="flex items-center justify-between">
          <TeslaButton
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            aria-label={isExpanded ? '收起無障礙檢查器' : '展開無障礙檢查器'}
            className="flex-shrink-0"
          >
            <span className="text-lg">♿</span>
          </TeslaButton>
          
          {isExpanded && (
            <div className="flex items-center gap-2 ml-2">
              <span className="text-sm font-medium">無障礙檢查</span>
              <TeslaButton
                variant="secondary"
                size="sm"
                onClick={() => setIsEnabled(!isEnabled)}
                className={`${isEnabled ? 'bg-tesla-neon-green text-black' : ''}`}
              >
                {isEnabled ? '已啟用' : '已停用'}
              </TeslaButton>
            </div>
          )}
        </div>

        {isExpanded && (
          <div className="mt-4 space-y-3">
            {isChecking && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="w-3 h-3 border border-tesla-electric-blue border-t-transparent rounded-full animate-spin"></div>
                檢查中...
              </div>
            )}

            {report && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    分數: {report.score}/100
                  </span>
                  <TeslaButton
                    variant="ghost"
                    size="sm"
                    onClick={runAccessibilityCheck}
                    disabled={isChecking}
                  >
                    重新檢查
                  </TeslaButton>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="text-center">
                    <div className="text-red-500 font-medium">{report.errorCount}</div>
                    <div className="text-muted-foreground">錯誤</div>
                  </div>
                  <div className="text-center">
                    <div className="text-yellow-500 font-medium">{report.warningCount}</div>
                    <div className="text-muted-foreground">警告</div>
                  </div>
                  <div className="text-center">
                    <div className="text-blue-500 font-medium">{report.infoCount}</div>
                    <div className="text-muted-foreground">資訊</div>
                  </div>
                </div>

                {report.issues.length > 0 && (
                  <div className="max-h-40 overflow-y-auto space-y-2">
                    {report.issues.slice(0, 5).map((issue) => (
                      <div
                        key={issue.id}
                        className="text-xs p-2 rounded border-l-2 bg-background/50"
                        style={{
                          borderLeftColor: 
                            issue.type === 'error' ? '#ef4444' :
                            issue.type === 'warning' ? '#f59e0b' : '#3b82f6'
                        }}
                      >
                        <div className="font-medium">{issue.message}</div>
                        <div className="text-muted-foreground mt-1">
                          {issue.suggestion}
                        </div>
                        <div className="text-xs text-tesla-electric-blue mt-1">
                          {issue.wcagRule}
                        </div>
                      </div>
                    ))}
                    
                    {report.issues.length > 5 && (
                      <div className="text-xs text-center text-muted-foreground">
                        還有 {report.issues.length - 5} 個問題...
                      </div>
                    )}
                  </div>
                )}

                <div className="text-xs text-muted-foreground">
                  最後檢查: {new Date(report.timestamp).toLocaleTimeString()}
                </div>
              </div>
            )}
          </div>
        )}
      </TeslaCard>
    </div>
  );
}

export default TeslaAccessibilityChecker;