/**
 * Tesla 無障礙功能提供者
 * 
 * UX/UI 設計師專用 - 全域無障礙功能管理
 */

'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';

// Tesla 無障礙偏好設定介面
interface TeslaA11yPreferences {
  // 動畫和動作偏好
  reduceMotion: boolean;
  
  // 色彩和對比偏好
  highContrast: boolean;
  colorBlindnessType?: 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia';
  
  // 字體和文字偏好
  fontSize: 'small' | 'medium' | 'large' | 'x-large';
  fontWeight: 'normal' | 'medium' | 'bold';
  
  // 鍵盤和導航偏好
  focusVisible: boolean;
  keyboardNavigation: boolean;
  
  // 螢幕閱讀器支援
  screenReader: boolean;
  announcements: boolean;
  
  // Tesla 特定偏好
  teslaAnimations: boolean;
  teslaGlow: boolean;
}

// Tesla 無障礙上下文介面
interface TeslaA11yContextType {
  preferences: TeslaA11yPreferences;
  updatePreferences: (updates: Partial<TeslaA11yPreferences>) => void;
  announce: (message: string, priority?: 'polite' | 'assertive') => void;
  focus: (elementId: string) => void;
  isAccessibilityEnabled: () => boolean;
}

// 預設無障礙偏好設定
const defaultPreferences: TeslaA11yPreferences = {
  reduceMotion: false,
  highContrast: false,
  colorBlindnessType: 'none',
  fontSize: 'medium',
  fontWeight: 'normal',
  focusVisible: true,
  keyboardNavigation: true,
  screenReader: false,
  announcements: true,
  teslaAnimations: true,
  teslaGlow: true,
};

// 建立上下文
const TeslaA11yContext = createContext<TeslaA11yContextType | undefined>(undefined);

// Tesla 無障礙功能提供者屬性
interface TeslaA11yProviderProps {
  children: ReactNode;
  initialPreferences?: Partial<TeslaA11yPreferences>;
}

export function TeslaA11yProvider({ 
  children, 
  initialPreferences = {} 
}: TeslaA11yProviderProps) {
  const [preferences, setPreferences] = useState<TeslaA11yPreferences>({
    ...defaultPreferences,
    ...initialPreferences,
  });

  // 螢幕閱讀器公告區域參考
  const announcementRef = React.useRef<HTMLDivElement>(null);

  // 偵測系統無障礙偏好
  useEffect(() => {
    // 偵測 reduce-motion 偏好
    const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateReduceMotion = (e: MediaQueryListEvent) => {
      setPreferences(prev => ({ ...prev, reduceMotion: e.matches }));
    };

    if (reduceMotionQuery.matches) {
      setPreferences(prev => ({ ...prev, reduceMotion: true }));
    }

    reduceMotionQuery.addEventListener('change', updateReduceMotion);

    // 偵測高對比偏好
    const highContrastQuery = window.matchMedia('(prefers-contrast: high)');
    const updateHighContrast = (e: MediaQueryListEvent) => {
      setPreferences(prev => ({ ...prev, highContrast: e.matches }));
    };

    if (highContrastQuery.matches) {
      setPreferences(prev => ({ ...prev, highContrast: true }));
    }

    highContrastQuery.addEventListener('change', updateHighContrast);

    // 偵測螢幕閱讀器
    const detectScreenReader = () => {
      // 檢查常見的螢幕閱讀器 API
      const hasScreenReader = !!(
        (window as any).speechSynthesis ||
        (window as any).navigator?.userAgent?.includes('NVDA') ||
        (window as any).navigator?.userAgent?.includes('JAWS') ||
        (window as any).navigator?.userAgent?.includes('VoiceOver')
      );

      if (hasScreenReader) {
        setPreferences(prev => ({ ...prev, screenReader: true }));
      }
    };

    detectScreenReader();

    // 清理事件監聽器
    return () => {
      reduceMotionQuery.removeEventListener('change', updateReduceMotion);
      highContrastQuery.removeEventListener('change', updateHighContrast);
    };
  }, []);

  // 應用無障礙偏好到 DOM
  useEffect(() => {
    const root = document.documentElement;

    // 應用 CSS 自定義屬性
    root.style.setProperty('--tesla-reduce-motion', preferences.reduceMotion ? '1' : '0');
    root.style.setProperty('--tesla-high-contrast', preferences.highContrast ? '1' : '0');
    root.style.setProperty('--tesla-font-size-scale', getFontSizeScale(preferences.fontSize));
    root.style.setProperty('--tesla-font-weight-scale', getFontWeightScale(preferences.fontWeight));

    // 設定 CSS 類別
    root.classList.toggle('tesla-reduce-motion', preferences.reduceMotion);
    root.classList.toggle('tesla-high-contrast', preferences.highContrast);
    root.classList.toggle('tesla-focus-visible', preferences.focusVisible);
    root.classList.toggle('tesla-screen-reader', preferences.screenReader);

    // 色盲支援
    if (preferences.colorBlindnessType !== 'none') {
      root.classList.add(`tesla-colorblind-${preferences.colorBlindnessType}`);
    }

    // Tesla 動畫偏好
    root.classList.toggle('tesla-animations-disabled', !preferences.teslaAnimations);
    root.classList.toggle('tesla-glow-disabled', !preferences.teslaGlow);

    // 設定 aria 屬性
    root.setAttribute('data-tesla-a11y', 'enabled');
    
    return () => {
      // 清理
      root.classList.remove(
        'tesla-reduce-motion',
        'tesla-high-contrast', 
        'tesla-focus-visible',
        'tesla-screen-reader',
        'tesla-animations-disabled',
        'tesla-glow-disabled'
      );
    };
  }, [preferences]);

  // 更新偏好設定
  const updatePreferences = (updates: Partial<TeslaA11yPreferences>) => {
    setPreferences(prev => ({ ...prev, ...updates }));
    
    // 儲存到 localStorage
    try {
      localStorage.setItem('tesla-a11y-preferences', JSON.stringify({ ...preferences, ...updates }));
    } catch (error) {
      console.warn('無法儲存無障礙偏好設定:', error);
    }
  };

  // 螢幕閱讀器公告
  const announce = (message: string, priority: 'polite' | 'assertive' = 'polite') => {
    if (!preferences.announcements || !announcementRef.current) return;

    // 清空現有公告
    announcementRef.current.textContent = '';
    
    // 短暫延遲後設定新公告
    setTimeout(() => {
      if (announcementRef.current) {
        announcementRef.current.setAttribute('aria-live', priority);
        announcementRef.current.textContent = message;
      }
    }, 100);
  };

  // 聚焦到指定元素
  const focus = (elementId: string) => {
    const element = document.getElementById(elementId);
    if (element) {
      element.focus();
      
      // 如果元素不在視窗中，滾動到該元素
      element.scrollIntoView({
        behavior: preferences.reduceMotion ? 'auto' : 'smooth',
        block: 'center'
      });
    }
  };

  // 檢查無障礙功能是否啟用
  const isAccessibilityEnabled = () => {
    return preferences.screenReader || 
           preferences.reduceMotion || 
           preferences.highContrast || 
           preferences.keyboardNavigation;
  };

  const contextValue: TeslaA11yContextType = {
    preferences,
    updatePreferences,
    announce,
    focus,
    isAccessibilityEnabled,
  };

  return (
    <TeslaA11yContext.Provider value={contextValue}>
      {children}
      
      {/* 螢幕閱讀器公告區域 */}
      <div
        ref={announcementRef}
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
        data-testid="tesla-announcements"
      />
      
      {/* 跳過導航連結 */}
      <a
        href="#main-content"
        className="tesla-skip-link"
        onFocus={(e) => e.currentTarget.classList.add('visible')}
        onBlur={(e) => e.currentTarget.classList.remove('visible')}
      >
        跳到主要內容
      </a>
    </TeslaA11yContext.Provider>
  );
}

// 使用 Tesla 無障礙功能的 Hook
export function useTeslaA11y() {
  const context = useContext(TeslaA11yContext);
  if (context === undefined) {
    throw new Error('useTeslaA11y 必須在 TeslaA11yProvider 內使用');
  }
  return context;
}

// 無障礙 Hook 集合
export const useTeslaA11yHooks = () => {
  const { preferences, announce, focus } = useTeslaA11y();

  return {
    // 動畫 Hook
    useReducedMotion: () => preferences.reduceMotion,
    
    // 焦點管理 Hook
    useFocusManagement: () => ({
      focus,
      trapFocus: (containerId: string) => {
        // 實作焦點陷阱邏輯
      },
      restoreFocus: (previousElementId?: string) => {
        // 實作焦點恢復邏輯
      }
    }),
    
    // 公告 Hook
    useAnnouncements: () => ({
      announce,
      announceNavigation: (page: string) => announce(`導航到 ${page}`),
      announceUpdate: (update: string) => announce(update, 'assertive'),
    }),
    
    // 鍵盤導航 Hook
    useKeyboardNavigation: () => ({
      enabled: preferences.keyboardNavigation,
      handleArrowKeys: (direction: 'up' | 'down' | 'left' | 'right') => {
        // 實作方向鍵導航邏輯
      },
      handleEscape: () => {
        // 實作 ESC 鍵邏輯
      }
    }),
  };
};

// 輔助函數
function getFontSizeScale(size: TeslaA11yPreferences['fontSize']): string {
  const scales = {
    'small': '0.875',
    'medium': '1',
    'large': '1.125',
    'x-large': '1.25'
  };
  return scales[size];
}

function getFontWeightScale(weight: TeslaA11yPreferences['fontWeight']): string {
  const weights = {
    'normal': '400',
    'medium': '500',
    'bold': '700'
  };
  return weights[weight];
}

// 無障礙工具組件
export const TeslaA11yUtils = {
  // 跳過連結組件
  SkipLink: ({ href, children }: { href: string; children: string }) => (
    <a href={href} className="tesla-skip-link">
      {children}
    </a>
  ),

  // 視覺隱藏文字組件
  VisuallyHidden: ({ children }: { children: ReactNode }) => (
    <span className="sr-only">{children}</span>
  ),

  // 聚焦指示器組件
  FocusIndicator: ({ children, id }: { children: ReactNode; id?: string }) => (
    <div className="tesla-focus-indicator" id={id}>
      {children}
    </div>
  ),
};