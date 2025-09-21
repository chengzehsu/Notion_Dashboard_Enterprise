/**
 * Tesla 設計系統 - 字體系統
 * 
 * 基於 Tesla 品牌設計的完整字體階層系統
 * 支援響應式設計和無障礙標準
 */

// Tesla 字體家族
export const teslaFontFamilies = {
  // 主要字體 - 現代無襯線字體
  sans: [
    'Inter',
    '-apple-system',
    'BlinkMacSystemFont',
    'Segoe UI',
    'Roboto',
    'Helvetica Neue',
    'Arial',
    'sans-serif',
  ],

  // 等寬字體 - 程式碼和數據顯示
  mono: [
    'JetBrains Mono',
    'Fira Code',
    'SF Mono',
    'Monaco',
    'Inconsolata',
    'Roboto Mono',
    'Consolas',
    'monospace',
  ],

  // 數字字體 - 特殊數字顯示
  numeric: [
    'Inter',
    'SF Pro Display',
    'system-ui',
    'sans-serif',
  ],
} as const

// Tesla 字體大小階層
export const teslaFontSizes = {
  // 極小 - 標籤、說明文字
  xs: {
    fontSize: '0.75rem',      // 12px
    lineHeight: '1rem',       // 16px
    letterSpacing: '0.025em',
  },

  // 小 - 次要文字、標籤
  sm: {
    fontSize: '0.875rem',     // 14px
    lineHeight: '1.25rem',    // 20px
    letterSpacing: '0.02em',
  },

  // 基本 - 正文、段落
  base: {
    fontSize: '1rem',         // 16px
    lineHeight: '1.5rem',     // 24px
    letterSpacing: '0',
  },

  // 大 - 副標題、重要文字
  lg: {
    fontSize: '1.125rem',     // 18px
    lineHeight: '1.75rem',    // 28px
    letterSpacing: '-0.01em',
  },

  // 特大 - 小標題
  xl: {
    fontSize: '1.25rem',      // 20px
    lineHeight: '1.875rem',   // 30px
    letterSpacing: '-0.015em',
  },

  // 2倍大 - 區域標題
  '2xl': {
    fontSize: '1.5rem',       // 24px
    lineHeight: '2rem',       // 32px
    letterSpacing: '-0.02em',
  },

  // 3倍大 - 頁面標題
  '3xl': {
    fontSize: '1.875rem',     // 30px
    lineHeight: '2.25rem',    // 36px
    letterSpacing: '-0.025em',
  },

  // 4倍大 - 主要標題
  '4xl': {
    fontSize: '2.25rem',      // 36px
    lineHeight: '2.5rem',     // 40px
    letterSpacing: '-0.03em',
  },

  // 5倍大 - 特大標題
  '5xl': {
    fontSize: '3rem',         // 48px
    lineHeight: '3.5rem',     // 56px
    letterSpacing: '-0.035em',
  },

  // 6倍大 - 展示標題
  '6xl': {
    fontSize: '3.75rem',      // 60px
    lineHeight: '4rem',       // 64px
    letterSpacing: '-0.04em',
  },

  // 7倍大 - 巨大展示標題
  '7xl': {
    fontSize: '4.5rem',       // 72px
    lineHeight: '5rem',       // 80px
    letterSpacing: '-0.045em',
  },

  // 8倍大 - 最大展示標題
  '8xl': {
    fontSize: '6rem',         // 96px
    lineHeight: '6.5rem',     // 104px
    letterSpacing: '-0.05em',
  },

  // 9倍大 - 極大展示標題
  '9xl': {
    fontSize: '8rem',         // 128px
    lineHeight: '8.5rem',     // 136px
    letterSpacing: '-0.055em',
  },
} as const

// Tesla 字體重量
export const teslaFontWeights = {
  thin: '100',
  extralight: '200',
  light: '300',
  normal: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
  black: '900',
} as const

// Tesla 行高系統
export const teslaLineHeights = {
  none: '1',
  tight: '1.25',
  snug: '1.375',
  normal: '1.5',
  relaxed: '1.625',
  loose: '2',
} as const

// Tesla 字母間距
export const teslaLetterSpacing = {
  tighter: '-0.05em',
  tight: '-0.025em',
  normal: '0em',
  wide: '0.025em',
  wider: '0.05em',
  widest: '0.1em',
} as const

// Tesla 語義化字體樣式
export const teslaSemanticTypography = {
  // 顯示標題 - 用於頁面主標題
  display: {
    ...teslaFontSizes['6xl'],
    fontFamily: teslaFontFamilies.sans.join(', '),
    fontWeight: teslaFontWeights.bold,
    letterSpacing: teslaLetterSpacing.tight,
  },

  // 大標題 - 用於區域標題
  heading: {
    ...teslaFontSizes['3xl'],
    fontFamily: teslaFontFamilies.sans.join(', '),
    fontWeight: teslaFontWeights.semibold,
    letterSpacing: teslaLetterSpacing.tight,
  },

  // 副標題 - 用於卡片標題
  subheading: {
    ...teslaFontSizes.xl,
    fontFamily: teslaFontFamilies.sans.join(', '),
    fontWeight: teslaFontWeights.medium,
    letterSpacing: teslaLetterSpacing.normal,
  },

  // 正文 - 用於段落文字
  body: {
    ...teslaFontSizes.base,
    fontFamily: teslaFontFamilies.sans.join(', '),
    fontWeight: teslaFontWeights.normal,
    letterSpacing: teslaLetterSpacing.normal,
  },

  // 小正文 - 用於次要內容
  bodySmall: {
    ...teslaFontSizes.sm,
    fontFamily: teslaFontFamilies.sans.join(', '),
    fontWeight: teslaFontWeights.normal,
    letterSpacing: teslaLetterSpacing.normal,
  },

  // 標籤 - 用於表單標籤
  label: {
    ...teslaFontSizes.sm,
    fontFamily: teslaFontFamilies.sans.join(', '),
    fontWeight: teslaFontWeights.medium,
    letterSpacing: teslaLetterSpacing.wide,
  },

  // 說明文字 - 用於輔助說明
  caption: {
    ...teslaFontSizes.xs,
    fontFamily: teslaFontFamilies.sans.join(', '),
    fontWeight: teslaFontWeights.normal,
    letterSpacing: teslaLetterSpacing.wide,
  },

  // 程式碼 - 用於程式碼顯示
  code: {
    ...teslaFontSizes.sm,
    fontFamily: teslaFontFamilies.mono.join(', '),
    fontWeight: teslaFontWeights.normal,
    letterSpacing: teslaLetterSpacing.normal,
  },

  // 數字顯示 - 用於 KPI 和指標
  numeric: {
    ...teslaFontSizes['2xl'],
    fontFamily: teslaFontFamilies.numeric.join(', '),
    fontWeight: teslaFontWeights.bold,
    letterSpacing: teslaLetterSpacing.tight,
    fontVariantNumeric: 'tabular-nums',
  },

  // 大數字顯示 - 用於重要指標
  numericLarge: {
    ...teslaFontSizes['4xl'],
    fontFamily: teslaFontFamilies.numeric.join(', '),
    fontWeight: teslaFontWeights.bold,
    letterSpacing: teslaLetterSpacing.tighter,
    fontVariantNumeric: 'tabular-nums',
  },
} as const

// Tesla 響應式字體系統
export const teslaResponsiveTypography = {
  // 顯示標題的響應式設定
  display: {
    sm: teslaFontSizes['4xl'],
    md: teslaFontSizes['5xl'],
    lg: teslaFontSizes['6xl'],
    xl: teslaFontSizes['7xl'],
  },

  // 標題的響應式設定
  heading: {
    sm: teslaFontSizes.xl,
    md: teslaFontSizes['2xl'],
    lg: teslaFontSizes['3xl'],
    xl: teslaFontSizes['4xl'],
  },

  // 副標題的響應式設定
  subheading: {
    sm: teslaFontSizes.lg,
    md: teslaFontSizes.xl,
    lg: teslaFontSizes.xl,
    xl: teslaFontSizes['2xl'],
  },

  // 正文的響應式設定
  body: {
    sm: teslaFontSizes.sm,
    md: teslaFontSizes.base,
    lg: teslaFontSizes.base,
    xl: teslaFontSizes.lg,
  },
} as const

// Tesla 字體工具函數
export const teslaTypographyUtils = {
  /**
   * 取得字體樣式物件
   */
  getTypographyStyle: (variant: keyof typeof teslaSemanticTypography): Record<string, string> => {
    const style = teslaSemanticTypography[variant]
    return {
      fontSize: style.fontSize,
      lineHeight: style.lineHeight,
      fontFamily: style.fontFamily,
      fontWeight: style.fontWeight,
      letterSpacing: style.letterSpacing,
      ...((style as any).fontVariantNumeric && { fontVariantNumeric: (style as any).fontVariantNumeric }),
    }
  },

  /**
   * 取得響應式字體樣式
   */
  getResponsiveStyle: (
    variant: keyof typeof teslaResponsiveTypography,
    breakpoint: 'sm' | 'md' | 'lg' | 'xl' = 'md'
  ): Record<string, string> => {
    const style = teslaResponsiveTypography[variant][breakpoint]
    return {
      fontSize: style.fontSize,
      lineHeight: style.lineHeight,
      letterSpacing: style.letterSpacing || teslaLetterSpacing.normal,
    }
  },

  /**
   * 生成字體樣式 CSS 類別名稱
   */
  generateFontClass: (variant: keyof typeof teslaSemanticTypography): string => {
    return `tesla-text-${variant}`
  },

  /**
   * 檢查字體是否為數字字體
   */
  isNumericFont: (variant: keyof typeof teslaSemanticTypography): boolean => {
    return variant === 'numeric' || variant === 'numericLarge'
  },

  /**
   * 取得最佳字體重量
   */
  getOptimalWeight: (size: keyof typeof teslaFontSizes): string => {
    const sizeOrder = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl', '7xl', '8xl', '9xl']
    const index = sizeOrder.indexOf(size)
    
    if (index <= 2) return teslaFontWeights.normal
    if (index <= 4) return teslaFontWeights.medium
    if (index <= 6) return teslaFontWeights.semibold
    return teslaFontWeights.bold
  },
} as const

// 無障礙支援
export const teslaAccessibilityTypography = {
  // 最小字體大小 (符合 WCAG 2.1 AA)
  minFontSize: '14px',

  // 推薦行高比例
  minLineHeight: 1.5,

  // 最大行寬 (提高可讀性)
  maxLineLength: '65ch',

  // 對比度要求
  contrastRatio: {
    normal: 4.5,  // 普通文字
    large: 3,     // 大文字 (18px+ 或 14px+ bold)
  },

  // 字體大小縮放支援
  scaleFactors: {
    small: 0.875,   // 87.5%
    normal: 1,      // 100%
    large: 1.125,   // 112.5%
    larger: 1.25,   // 125%
    largest: 1.5,   // 150%
  },
} as const

// 完整的 Tesla 字體系統
export const teslaTypography = {
  families: teslaFontFamilies,
  sizes: teslaFontSizes,
  weights: teslaFontWeights,
  lineHeights: teslaLineHeights,
  letterSpacing: teslaLetterSpacing,
  semantic: teslaSemanticTypography,
  responsive: teslaResponsiveTypography,
  utils: teslaTypographyUtils,
  accessibility: teslaAccessibilityTypography,
} as const

// 型別定義
export type TeslaFontFamily = keyof typeof teslaFontFamilies
export type TeslaFontSize = keyof typeof teslaFontSizes
export type TeslaFontWeight = keyof typeof teslaFontWeights
export type TeslaTypographyVariant = keyof typeof teslaSemanticTypography
export type TeslaResponsiveBreakpoint = 'sm' | 'md' | 'lg' | 'xl'

// 預設匯出
export default teslaTypography