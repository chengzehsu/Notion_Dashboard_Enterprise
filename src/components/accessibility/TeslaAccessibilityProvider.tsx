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

  // Phase 1.4: 简化的客户端初始化
  useEffect(() => {
    setIsMounted(true);
    
    // 简化的初始化，仅在客户端运行
    if (typeof window !== 'undefined') {
      try {
        // 基本的媒体查询检测
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const highContrast = window.matchMedia('(prefers-contrast: high)').matches;
        
        let initialPreferences = {
          ...defaultPreferences,
          reduceMotion,
          highContrast,
        };

        // 简化的本地存储加载
        const saved = localStorage.getItem('tesla-a11y-preferences');
        if (saved) {
          try {
            const savedPrefs = JSON.parse(saved);
            initialPreferences = { ...initialPreferences, ...savedPrefs };
          } catch (error) {
            console.warn('Failed to load accessibility preferences:', error);
          }
        }
        
        setPreferences(initialPreferences);
      } catch (error) {
        console.warn('Failed to initialize accessibility preferences:', error);
      }
    }
  }, []);

  // Phase 1.4: 简化的偏好应用逻辑
  useEffect(() => {
    if (!isMounted) return;
    
    try {
      // 保存到本地存储
      localStorage.setItem('tesla-a11y-preferences', JSON.stringify(preferences));
      
      // 应用 CSS 类
      const root = document.documentElement;
      root.classList.toggle('tesla-reduce-motion', preferences.reduceMotion);
      root.classList.toggle('tesla-high-contrast', preferences.highContrast);
      root.classList.toggle('tesla-large-text', preferences.largeText);
    } catch (error) {
      console.warn('Failed to apply accessibility preferences:', error);
    }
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