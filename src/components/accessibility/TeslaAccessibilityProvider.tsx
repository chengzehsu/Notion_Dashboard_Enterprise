/**
 * Phase 1.4: Simplified Tesla Accessibility Provider - SSR Fixed
 * WCAG 2.1 AA compliant with simplified hydration-safe initialization
 */

'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

interface AccessibilityPreferences {
  reduceMotion: boolean;
  highContrast: boolean;
  largeText: boolean;
  focusVisible: boolean;
  screenReader: boolean;
}

interface AccessibilityContextType {
  preferences: AccessibilityPreferences;
  updatePreference: (key: keyof AccessibilityPreferences, value: boolean) => void;
  announceToScreenReader: (message: string, priority?: 'polite' | 'assertive') => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | null>(null);

// Phase 1.4: 简化的默认偏好设置，确保 SSR 兼容性
const defaultPreferences: AccessibilityPreferences = {
  reduceMotion: false,
  highContrast: false,
  largeText: false,
  focusVisible: true,
  screenReader: false,
};

export function TeslaAccessibilityProvider({ children }: { children: React.ReactNode }) {
  // Phase 1.4: 简化状态管理，避免复杂的水合逻辑
  const [preferences, setPreferences] = useState<AccessibilityPreferences>(defaultPreferences);
  const [isMounted, setIsMounted] = useState(false);

  // SSR-safe 客戶端初始化：分兩階段避免水合錯誤
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // 第二階段：延遲初始化避免 SSR 水合不一致
  useEffect(() => {
    if (!isMounted || typeof window === 'undefined') return;
    
    // 使用 requestAnimationFrame 確保 DOM 完全載入
    const initializePreferences = () => {
      try {
        // 延遲媒體查詢檢測，避免 SSR 不一致
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const highContrast = window.matchMedia('(prefers-contrast: high)').matches;
        
        let initialPreferences = {
          ...defaultPreferences,
          reduceMotion,
          highContrast,
        };

        // 安全的本地存儲加載
        try {
          const saved = localStorage.getItem('tesla-a11y-preferences');
          if (saved) {
            const savedPrefs = JSON.parse(saved);
            initialPreferences = { ...initialPreferences, ...savedPrefs };
          }
        } catch (error) {
          console.warn('Failed to load accessibility preferences:', error);
        }
        
        setPreferences(initialPreferences);
      } catch (error) {
        console.warn('Failed to initialize accessibility preferences:', error);
      }
    };

    // 延遲到下一個動畫幀避免水合衝突
    requestAnimationFrame(initializePreferences);
  }, [isMounted]);

  // SSR-safe 偏好應用邏輯：避免水合期間 DOM 修改衝突
  useEffect(() => {
    if (!isMounted || typeof window === 'undefined') return;
    
    // 延遲 DOM 操作避免水合錯誤
    const applyPreferences = () => {
      try {
        // 安全的本地存儲保存
        localStorage.setItem('tesla-a11y-preferences', JSON.stringify(preferences));
        
        // 確保 DOM 穩定後再應用 CSS 類別
        const root = document.documentElement;
        if (root) {
          root.classList.toggle('tesla-reduce-motion', preferences.reduceMotion);
          root.classList.toggle('tesla-high-contrast', preferences.highContrast);
          root.classList.toggle('tesla-large-text', preferences.largeText);
        }
      } catch (error) {
        console.warn('Failed to apply accessibility preferences:', error);
      }
    };

    // 微延遲確保水合完成
    const timeoutId = setTimeout(applyPreferences, 100);
    return () => clearTimeout(timeoutId);
  }, [preferences, isMounted]);

  // Phase 1.4: 简化的偏好更新函数
  const updatePreference = (key: keyof AccessibilityPreferences, value: boolean) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
  };

  // Phase 1.4: 简化的屏幕阅读器通知
  const announceToScreenReader = (message: string, priority: 'polite' | 'assertive' = 'polite') => {
    if (!isMounted || typeof window === 'undefined') return;
    
    try {
      const announcer = document.createElement('div');
      announcer.setAttribute('aria-live', priority);
      announcer.setAttribute('aria-atomic', 'true');
      announcer.style.position = 'absolute';
      announcer.style.left = '-10000px';
      announcer.style.width = '1px';
      announcer.style.height = '1px';
      announcer.style.overflow = 'hidden';
      announcer.textContent = message;
      document.body.appendChild(announcer);
      
      setTimeout(() => {
        if (document.body.contains(announcer)) {
          document.body.removeChild(announcer);
        }
      }, 1000);
    } catch (error) {
      console.warn('Failed to announce to screen reader:', error);
    }
  };

  // Phase 1.4: 简化的上下文值
  const contextValue = {
    preferences,
    updatePreference,
    announceToScreenReader,
  };

  return (
    <AccessibilityContext.Provider value={contextValue}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (!context) {
    // Return safe defaults if provider is missing
    return {
      preferences: defaultPreferences,
      updatePreference: () => {},
      announceToScreenReader: () => {},
    };
  }
  return context;
}