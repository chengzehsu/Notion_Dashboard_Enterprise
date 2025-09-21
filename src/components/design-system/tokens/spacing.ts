/**
 * Tesla 設計系統 - 間距系統
 * 
 * 基於 8pt Grid 系統的完整間距和布局系統
 * 提供一致的空間層次和視覺節奏
 */

// Tesla 基礎間距單位 (8pt Grid System)
export const teslaBaseSpacing = 8 // 8px 基礎單位

// Tesla 間距階層
export const teslaSpacing = {
  // 零間距
  0: '0',
  
  // 極小間距 - 0.5 * 8px = 4px
  px: '1px',
  0.5: '0.125rem',  // 2px
  1: '0.25rem',     // 4px
  
  // 小間距 - 1-2 * 8px
  1.5: '0.375rem',  // 6px
  2: '0.5rem',      // 8px
  2.5: '0.625rem',  // 10px
  3: '0.75rem',     // 12px
  3.5: '0.875rem',  // 14px
  
  // 中間距 - 2-4 * 8px
  4: '1rem',        // 16px
  5: '1.25rem',     // 20px
  6: '1.5rem',      // 24px
  7: '1.75rem',     // 28px
  8: '2rem',        // 32px
  
  // 大間距 - 4-6 * 8px
  9: '2.25rem',     // 36px
  10: '2.5rem',     // 40px
  11: '2.75rem',    // 44px
  12: '3rem',       // 48px
  
  // 特大間距 - 6-10 * 8px
  14: '3.5rem',     // 56px
  16: '4rem',       // 64px
  20: '5rem',       // 80px
  24: '6rem',       // 96px
  
  // 超大間距 - 10+ * 8px
  28: '7rem',       // 112px
  32: '8rem',       // 128px
  36: '9rem',       // 144px
  40: '10rem',      // 160px
  44: '11rem',      // 176px
  48: '12rem',      // 192px
  52: '13rem',      // 208px
  56: '14rem',      // 224px
  60: '15rem',      // 240px
  64: '16rem',      // 256px
  72: '18rem',      // 288px
  80: '20rem',      // 320px
  96: '24rem',      // 384px
} as const

// Tesla 語義化間距
export const teslaSemanticSpacing = {
  // 組件內部間距
  component: {
    xs: teslaSpacing[1],      // 4px - 極小內距
    sm: teslaSpacing[2],      // 8px - 小內距
    md: teslaSpacing[4],      // 16px - 標準內距
    lg: teslaSpacing[6],      // 24px - 大內距
    xl: teslaSpacing[8],      // 32px - 特大內距
  },

  // 容器間距
  container: {
    xs: teslaSpacing[4],      // 16px - 緊湊容器
    sm: teslaSpacing[6],      // 24px - 小容器
    md: teslaSpacing[8],      // 32px - 標準容器
    lg: teslaSpacing[12],     // 48px - 大容器
    xl: teslaSpacing[16],     // 64px - 特大容器
  },

  // 區域間距
  section: {
    xs: teslaSpacing[8],      // 32px - 緊湊區域
    sm: teslaSpacing[12],     // 48px - 小區域
    md: teslaSpacing[16],     // 64px - 標準區域
    lg: teslaSpacing[24],     // 96px - 大區域
    xl: teslaSpacing[32],     // 128px - 特大區域
  },

  // 頁面間距
  page: {
    xs: teslaSpacing[16],     // 64px - 緊湊頁面
    sm: teslaSpacing[20],     // 80px - 小頁面
    md: teslaSpacing[24],     // 96px - 標準頁面
    lg: teslaSpacing[32],     // 128px - 大頁面
    xl: teslaSpacing[40],     // 160px - 特大頁面
  },
} as const

// Tesla 圓角系統
export const teslaBorderRadius = {
  none: '0',
  sm: '0.125rem',     // 2px - 小圓角
  default: '0.25rem', // 4px - 預設圓角
  md: '0.375rem',     // 6px - 中圓角
  lg: '0.5rem',       // 8px - 大圓角
  xl: '0.75rem',      // 12px - 特大圓角
  '2xl': '1rem',      // 16px - 超大圓角
  '3xl': '1.5rem',    // 24px - 極大圓角
  full: '9999px',     // 完全圓形
} as const

// Tesla 陰影系統
export const teslaShadows = {
  none: 'none',
  
  // 小陰影 - 用於按鈕、小卡片
  sm: [
    '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  ],
  
  // 預設陰影 - 用於一般卡片
  default: [
    '0 1px 3px 0 rgb(0 0 0 / 0.1)',
    '0 1px 2px -1px rgb(0 0 0 / 0.1)',
  ],
  
  // 中陰影 - 用於懸浮狀態
  md: [
    '0 4px 6px -1px rgb(0 0 0 / 0.1)',
    '0 2px 4px -2px rgb(0 0 0 / 0.1)',
  ],
  
  // 大陰影 - 用於彈窗、重要元素
  lg: [
    '0 10px 15px -3px rgb(0 0 0 / 0.1)',
    '0 4px 6px -4px rgb(0 0 0 / 0.1)',
  ],
  
  // 特大陰影 - 用於模態框
  xl: [
    '0 20px 25px -5px rgb(0 0 0 / 0.1)',
    '0 8px 10px -6px rgb(0 0 0 / 0.1)',
  ],
  
  // 超大陰影 - 用於最高層級元素
  '2xl': [
    '0 25px 50px -12px rgb(0 0 0 / 0.25)',
  ],
  
  // 內陰影
  inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
} as const

// Tesla 特殊陰影效果
export const teslaGlowShadows = {
  // Tesla 電藍發光
  electric: [
    '0 0 20px hsl(193 100% 55% / 0.3)',
    '0 0 40px hsl(193 100% 55% / 0.1)',
  ],
  
  // Tesla 綠光發光
  success: [
    '0 0 20px hsl(145 85% 45% / 0.3)',
    '0 0 40px hsl(145 85% 45% / 0.1)',
  ],
  
  // Tesla 橙光發光
  warning: [
    '0 0 20px hsl(35 95% 58% / 0.3)',
    '0 0 40px hsl(35 95% 58% / 0.1)',
  ],
  
  // Tesla 紅光發光
  error: [
    '0 0 20px hsl(0 85% 60% / 0.3)',
    '0 0 40px hsl(0 85% 60% / 0.1)',
  ],
  
  // 軟光發光
  soft: [
    '0 0 15px hsl(0 0% 100% / 0.1)',
    '0 0 30px hsl(0 0% 100% / 0.05)',
  ],
} as const

// Tesla 響應式間距系統
export const teslaResponsiveSpacing = {
  // 響應式組件間距
  component: {
    sm: teslaSemanticSpacing.component.xs,
    md: teslaSemanticSpacing.component.sm,
    lg: teslaSemanticSpacing.component.md,
    xl: teslaSemanticSpacing.component.lg,
  },
  
  // 響應式容器間距
  container: {
    sm: teslaSemanticSpacing.container.xs,
    md: teslaSemanticSpacing.container.sm,
    lg: teslaSemanticSpacing.container.md,
    xl: teslaSemanticSpacing.container.lg,
  },
  
  // 響應式區域間距
  section: {
    sm: teslaSemanticSpacing.section.xs,
    md: teslaSemanticSpacing.section.sm,
    lg: teslaSemanticSpacing.section.md,
    xl: teslaSemanticSpacing.section.lg,
  },
  
  // 響應式頁面間距
  page: {
    sm: teslaSemanticSpacing.page.xs,
    md: teslaSemanticSpacing.page.sm,
    lg: teslaSemanticSpacing.page.md,
    xl: teslaSemanticSpacing.page.lg,
  },
} as const

// Tesla 間距工具函數
export const teslaSpacingUtils = {
  /**
   * 將間距值轉換為 rem
   */
  toRem: (spacing: keyof typeof teslaSpacing): string => {
    return teslaSpacing[spacing]
  },

  /**
   * 將間距值轉換為 px
   */
  toPx: (spacing: keyof typeof teslaSpacing): string => {
    const remValue = parseFloat(teslaSpacing[spacing])
    return `${remValue * 16}px`
  },

  /**
   * 計算間距比例
   */
  scale: (spacing: keyof typeof teslaSpacing, factor: number): string => {
    const baseValue = parseFloat(teslaSpacing[spacing])
    return `${baseValue * factor}rem`
  },

  /**
   * 取得語義化間距
   */
  getSemantic: (
    category: keyof typeof teslaSemanticSpacing,
    size: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  ): string => {
    return teslaSemanticSpacing[category][size]
  },

  /**
   * 取得響應式間距
   */
  getResponsive: (
    category: keyof typeof teslaResponsiveSpacing,
    breakpoint: 'sm' | 'md' | 'lg' | 'xl'
  ): string => {
    return teslaResponsiveSpacing[category][breakpoint]
  },

  /**
   * 生成 CSS 邊距屬性
   */
  generateMargin: (
    top?: keyof typeof teslaSpacing,
    right?: keyof typeof teslaSpacing,
    bottom?: keyof typeof teslaSpacing,
    left?: keyof typeof teslaSpacing
  ): Record<string, string> => {
    const margin: Record<string, string> = {}
    
    if (top !== undefined) margin.marginTop = teslaSpacing[top]
    if (right !== undefined) margin.marginRight = teslaSpacing[right]
    if (bottom !== undefined) margin.marginBottom = teslaSpacing[bottom]
    if (left !== undefined) margin.marginLeft = teslaSpacing[left]
    
    return margin
  },

  /**
   * 生成 CSS 內距屬性
   */
  generatePadding: (
    top?: keyof typeof teslaSpacing,
    right?: keyof typeof teslaSpacing,
    bottom?: keyof typeof teslaSpacing,
    left?: keyof typeof teslaSpacing
  ): Record<string, string> => {
    const padding: Record<string, string> = {}
    
    if (top !== undefined) padding.paddingTop = teslaSpacing[top]
    if (right !== undefined) padding.paddingRight = teslaSpacing[right]
    if (bottom !== undefined) padding.paddingBottom = teslaSpacing[bottom]
    if (left !== undefined) padding.paddingLeft = teslaSpacing[left]
    
    return padding
  },

  /**
   * 檢查是否為有效間距
   */
  isValidSpacing: (value: string | number): boolean => {
    if (typeof value === 'number') {
      return value >= 0
    }
    return Object.values(teslaSpacing).includes(value as any)
  },
} as const

// Tesla 布局約束
export const teslaLayoutConstraints = {
  // 最大內容寬度
  maxContentWidth: {
    xs: '20rem',      // 320px - 手機
    sm: '24rem',      // 384px - 大手機
    md: '28rem',      // 448px - 平板
    lg: '32rem',      // 512px - 小桌面
    xl: '36rem',      // 576px - 桌面
    '2xl': '42rem',   // 672px - 大桌面
    '3xl': '48rem',   // 768px - 超大桌面
    '4xl': '56rem',   // 896px - 特大桌面
    '5xl': '64rem',   // 1024px - 極大桌面
    '6xl': '72rem',   // 1152px - 最大桌面
    '7xl': '80rem',   // 1280px - 超寬桌面
    full: '100%',     // 全寬
  },

  // 最小互動區域 (符合無障礙標準)
  minTouchTarget: teslaSpacing[11], // 44px

  // 理想行寬 (提高可讀性)
  optimalLineLength: '65ch',

  // 黃金比例間距
  goldenRatio: 1.618,
} as const

// 完整的 Tesla 間距系統
export const teslaSpacingSystem = {
  base: teslaBaseSpacing,
  spacing: teslaSpacing,
  semantic: teslaSemanticSpacing,
  responsive: teslaResponsiveSpacing,
  radius: teslaBorderRadius,
  shadows: teslaShadows,
  glowShadows: teslaGlowShadows,
  utils: teslaSpacingUtils,
  constraints: teslaLayoutConstraints,
} as const

// 型別定義
export type TeslaSpacing = keyof typeof teslaSpacing
export type TeslaSemanticSpacingCategory = keyof typeof teslaSemanticSpacing
export type TeslaSpacingSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type TeslaBorderRadius = keyof typeof teslaBorderRadius
export type TeslaShadow = keyof typeof teslaShadows
export type TeslaGlowShadow = keyof typeof teslaGlowShadows
export type TeslaBreakpoint = 'sm' | 'md' | 'lg' | 'xl'

// 預設匯出
export default teslaSpacingSystem