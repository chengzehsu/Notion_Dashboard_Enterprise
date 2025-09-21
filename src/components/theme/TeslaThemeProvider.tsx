/**
 * Tesla 主題系統 - 暗色/亮色主題切換和持久化
 * 
 * 提供完整的 Tesla 主題管理，包含系統偏好檢測、持久化和平滑過渡
 */

'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

// Tesla 主題類型
export type TeslaTheme = 'light' | 'dark' | 'system';
export type TeslaResolvedTheme = 'light' | 'dark';

// 主題配置
interface TeslaThemeConfig {
  theme: TeslaTheme;
  resolvedTheme: TeslaResolvedTheme;
  systemTheme: TeslaResolvedTheme;
  setTheme: (theme: TeslaTheme) => void;
  toggleTheme: () => void;
  isTransitioning: boolean;
}

// 預設值
const defaultThemeConfig: TeslaThemeConfig = {
  theme: 'system',
  resolvedTheme: 'dark',
  systemTheme: 'dark',
  setTheme: () => {},
  toggleTheme: () => {},
  isTransitioning: false,
};

// 主題 Context
const TeslaThemeContext = createContext<TeslaThemeConfig>(defaultThemeConfig);

// 本地存儲鍵
const THEME_STORAGE_KEY = 'tesla-theme';
const THEME_PREFERENCE_KEY = 'tesla-theme-preference';

// 系統主題檢測
function getSystemTheme(): TeslaResolvedTheme {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// 主題應用函數
function applyTheme(theme: TeslaResolvedTheme) {
  const root = document.documentElement;
  
  // 移除舊主題類
  root.classList.remove('light', 'dark');
  
  // 添加新主題類
  root.classList.add(theme);
  
  // 設置 data 屬性，供 CSS 選擇器使用
  root.setAttribute('data-theme', theme);
  
  // 更新 meta theme-color
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute(
      'content', 
      theme === 'dark' ? '#0a0a0a' : '#ffffff'
    );
  }
}

// 平滑過渡效果
function enableThemeTransition() {
  const css = document.createElement('style');
  css.type = 'text/css';
  css.appendChild(document.createTextNode(`
    * {
      transition: background-color 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                  border-color 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                  color 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                  box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
    }
  `));
  document.head.appendChild(css);
  
  // 移除過渡樣式
  setTimeout(() => {
    document.head.removeChild(css);
  }, 300);
}

// 主題 Provider 組件
interface TeslaThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: TeslaTheme;
  enableSystem?: boolean;
  disableTransitionOnChange?: boolean;
  storageKey?: string;
}

export function TeslaThemeProvider({
  children,
  defaultTheme = 'system',
  enableSystem = true,
  disableTransitionOnChange = false,
  storageKey = THEME_STORAGE_KEY,
}: TeslaThemeProviderProps) {
  const [theme, setThemeState] = useState<TeslaTheme>(defaultTheme);
  const [systemTheme, setSystemTheme] = useState<TeslaResolvedTheme>('dark');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [mounted, setMounted] = useState(false);

  // 計算解析後的主題
  const resolvedTheme: TeslaResolvedTheme = theme === 'system' ? systemTheme : theme;

  // 設置主題
  const setTheme = useCallback((newTheme: TeslaTheme) => {
    if (!mounted) return;

    setIsTransitioning(true);
    
    // 啟用過渡動畫
    if (!disableTransitionOnChange) {
      enableThemeTransition();
    }

    setThemeState(newTheme);
    
    // 保存到本地存儲
    try {
      if (newTheme === 'system') {
        localStorage.removeItem(storageKey);
      } else {
        localStorage.setItem(storageKey, newTheme);
      }
      localStorage.setItem(THEME_PREFERENCE_KEY, newTheme);
    } catch (error) {
      console.warn('Failed to save theme preference:', error);
    }

    // 應用主題
    const resolvedNewTheme = newTheme === 'system' ? systemTheme : newTheme;
    applyTheme(resolvedNewTheme);

    // 結束過渡狀態
    setTimeout(() => {
      setIsTransitioning(false);
    }, 300);
  }, [mounted, disableTransitionOnChange, storageKey, systemTheme]);

  // 切換主題
  const toggleTheme = useCallback(() => {
    if (theme === 'system') {
      setTheme(systemTheme === 'dark' ? 'light' : 'dark');
    } else {
      setTheme(theme === 'dark' ? 'light' : 'dark');
    }
  }, [theme, systemTheme, setTheme]);

  // 監聽系統主題變化
  useEffect(() => {
    if (!enableSystem) return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = (e: MediaQueryListEvent) => {
      const newSystemTheme = e.matches ? 'dark' : 'light';
      setSystemTheme(newSystemTheme);
      
      // 如果當前使用系統主題，則應用新的系統主題
      if (theme === 'system') {
        applyTheme(newSystemTheme);
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    setSystemTheme(getSystemTheme());

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, [enableSystem, theme]);

  // 初始化主題
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      // 從本地存儲讀取主題
      const savedTheme = localStorage.getItem(storageKey) as TeslaTheme;
      const savedPreference = localStorage.getItem(THEME_PREFERENCE_KEY) as TeslaTheme;
      
      // 優先使用保存的偏好，其次是保存的主題，最後是預設主題
      const initialTheme = savedPreference || savedTheme || defaultTheme;
      
      setThemeState(initialTheme);
      setSystemTheme(getSystemTheme());
      
      // 應用主題
      const resolvedInitialTheme = initialTheme === 'system' ? getSystemTheme() : initialTheme;
      applyTheme(resolvedInitialTheme);
    } catch (error) {
      console.warn('Failed to load theme preference:', error);
      setSystemTheme(getSystemTheme());
      applyTheme(defaultTheme === 'system' ? getSystemTheme() : defaultTheme);
    }

    setMounted(true);
  }, [defaultTheme, storageKey]);

  // 應用主題變化
  useEffect(() => {
    if (mounted) {
      applyTheme(resolvedTheme);
    }
  }, [resolvedTheme, mounted]);

  const contextValue: TeslaThemeConfig = {
    theme,
    resolvedTheme,
    systemTheme,
    setTheme,
    toggleTheme,
    isTransitioning,
  };

  return (
    <TeslaThemeContext.Provider value={contextValue}>
      {children}
    </TeslaThemeContext.Provider>
  );
}

// 主題 Hook
export function useTeslaTheme(): TeslaThemeConfig {
  const context = useContext(TeslaThemeContext);
  
  if (context === undefined) {
    throw new Error('useTeslaTheme must be used within a TeslaThemeProvider');
  }
  
  return context;
}

// 主題切換按鈕組件
interface TeslaThemeToggleProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'button' | 'switch' | 'icon';
  showLabel?: boolean;
}

export function TeslaThemeToggle({
  className = '',
  size = 'md',
  variant = 'button',
  showLabel = true,
}: TeslaThemeToggleProps) {
  const { theme, resolvedTheme, setTheme, toggleTheme, isTransitioning } = useTeslaTheme();

  const sizeClasses = {
    sm: 'h-8 w-8 text-sm',
    md: 'h-10 w-10 text-base',
    lg: 'h-12 w-12 text-lg',
  };

  const buttonClasses = [
    'relative',
    'inline-flex',
    'items-center',
    'justify-center',
    'rounded-lg',
    'border',
    'border-tesla-steel/20',
    'bg-tesla-pearl/5',
    'hover:bg-tesla-electric-blue/10',
    'focus:outline-none',
    'focus:ring-2',
    'focus:ring-tesla-electric-blue',
    'focus:ring-offset-2',
    'transition-all',
    'duration-300',
    'tesla-button',
    sizeClasses[size],
    className,
  ].join(' ');

  if (variant === 'switch') {
    return (
      <label className={`relative inline-flex items-center cursor-pointer ${className}`}>
        <input
          type="checkbox"
          checked={resolvedTheme === 'dark'}
          onChange={toggleTheme}
          className="sr-only"
        />
        <div className="relative">
          <div className={`
            block bg-tesla-steel/20 w-14 h-8 rounded-full
            ${resolvedTheme === 'dark' ? 'bg-tesla-electric-blue' : 'bg-tesla-steel/30'}
            transition-colors duration-300
          `}></div>
          <div className={`
            absolute left-1 top-1 bg-white w-6 h-6 rounded-full
            transform transition-transform duration-300
            ${resolvedTheme === 'dark' ? 'translate-x-6' : 'translate-x-0'}
            shadow-lg
          `}>
            <div className="w-full h-full flex items-center justify-center text-xs">
              {resolvedTheme === 'dark' ? '🌙' : '☀️'}
            </div>
          </div>
        </div>
        {showLabel && (
          <span className="ml-3 text-sm font-medium text-tesla-foreground">
            {resolvedTheme === 'dark' ? 'Dark' : 'Light'} Mode
          </span>
        )}
      </label>
    );
  }

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        disabled={isTransitioning}
        className={buttonClasses}
        aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
      >
        <div className="relative w-full h-full flex items-center justify-center">
          <div
            className={`
              absolute inset-0 flex items-center justify-center
              transition-all duration-300 transform
              ${resolvedTheme === 'dark' ? 'opacity-0 rotate-180 scale-0' : 'opacity-100 rotate-0 scale-100'}
            `}
          >
            ☀️
          </div>
          <div
            className={`
              absolute inset-0 flex items-center justify-center
              transition-all duration-300 transform
              ${resolvedTheme === 'dark' ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-180 scale-0'}
            `}
          >
            🌙
          </div>
        </div>
      </button>
    );
  }

  // 預設按鈕變體
  return (
    <button
      type="button"
      onClick={toggleTheme}
      disabled={isTransitioning}
      className={buttonClasses}
    >
      <span className="flex items-center gap-2">
        <span className="text-lg">
          {resolvedTheme === 'dark' ? '🌙' : '☀️'}
        </span>
        {showLabel && (
          <span className="text-sm font-medium">
            {resolvedTheme === 'dark' ? 'Dark' : 'Light'}
          </span>
        )}
      </span>
    </button>
  );
}

// 三態主題選擇器
export function TeslaThemeSelector({ className = '' }: { className?: string }) {
  const { theme, setTheme } = useTeslaTheme();

  const options: { value: TeslaTheme; label: string; icon: string }[] = [
    { value: 'light', label: 'Light', icon: '☀️' },
    { value: 'dark', label: 'Dark', icon: '🌙' },
    { value: 'system', label: 'System', icon: '💻' },
  ];

  return (
    <div className={`flex items-center gap-1 p-1 bg-tesla-card border border-tesla-border rounded-lg ${className}`}>
      {options.map(({ value, label, icon }) => (
        <button
          key={value}
          type="button"
          onClick={() => setTheme(value)}
          className={`
            relative px-3 py-2 rounded-md text-sm font-medium
            transition-all duration-200
            ${theme === value
              ? 'bg-tesla-electric-blue text-white shadow-tesla-glow-electric'
              : 'text-tesla-foreground hover:bg-tesla-muted'
            }
          `}
        >
          <span className="flex items-center gap-2">
            <span>{icon}</span>
            <span>{label}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

export default TeslaThemeProvider;