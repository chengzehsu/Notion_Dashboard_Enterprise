/** @type {import('tailwindcss').Config} */

// 導入 Tesla 設計系統 tokens
const teslaColors = {
  // Tesla 品牌色彩 - Electric Blue 階層
  'electric-blue': {
    50: 'hsl(var(--tesla-electric-blue-50))',
    100: 'hsl(var(--tesla-electric-blue-100))',
    200: 'hsl(var(--tesla-electric-blue-200))',
    300: 'hsl(var(--tesla-electric-blue-300))',
    400: 'hsl(var(--tesla-electric-blue-400))',
    500: 'hsl(var(--tesla-electric-blue-500))',
    600: 'hsl(var(--tesla-electric-blue-600))',
    700: 'hsl(var(--tesla-electric-blue-700))',
    800: 'hsl(var(--tesla-electric-blue-800))',
    900: 'hsl(var(--tesla-electric-blue-900))',
    950: 'hsl(var(--tesla-electric-blue-950))',
    DEFAULT: 'hsl(var(--tesla-electric-blue-500))',
  },

  // Tesla 成功色 - Neon Green 階層
  'neon-green': {
    50: 'hsl(var(--tesla-neon-green-50))',
    100: 'hsl(var(--tesla-neon-green-100))',
    200: 'hsl(var(--tesla-neon-green-200))',
    300: 'hsl(var(--tesla-neon-green-300))',
    400: 'hsl(var(--tesla-neon-green-400))',
    500: 'hsl(var(--tesla-neon-green-500))',
    600: 'hsl(var(--tesla-neon-green-600))',
    700: 'hsl(var(--tesla-neon-green-700))',
    800: 'hsl(var(--tesla-neon-green-800))',
    900: 'hsl(var(--tesla-neon-green-900))',
    950: 'hsl(var(--tesla-neon-green-950))',
    DEFAULT: 'hsl(var(--tesla-neon-green-500))',
  },

  // Tesla 警告色 - Energy Orange 階層
  'energy-orange': {
    50: 'hsl(var(--tesla-energy-orange-50))',
    100: 'hsl(var(--tesla-energy-orange-100))',
    200: 'hsl(var(--tesla-energy-orange-200))',
    300: 'hsl(var(--tesla-energy-orange-300))',
    400: 'hsl(var(--tesla-energy-orange-400))',
    500: 'hsl(var(--tesla-energy-orange-500))',
    600: 'hsl(var(--tesla-energy-orange-600))',
    700: 'hsl(var(--tesla-energy-orange-700))',
    800: 'hsl(var(--tesla-energy-orange-800))',
    900: 'hsl(var(--tesla-energy-orange-900))',
    950: 'hsl(var(--tesla-energy-orange-950))',
    DEFAULT: 'hsl(var(--tesla-energy-orange-500))',
  },

  // Tesla 錯誤色 - Alert Red 階層
  'alert-red': {
    50: 'hsl(var(--tesla-alert-red-50))',
    100: 'hsl(var(--tesla-alert-red-100))',
    200: 'hsl(var(--tesla-alert-red-200))',
    300: 'hsl(var(--tesla-alert-red-300))',
    400: 'hsl(var(--tesla-alert-red-400))',
    500: 'hsl(var(--tesla-alert-red-500))',
    600: 'hsl(var(--tesla-alert-red-600))',
    700: 'hsl(var(--tesla-alert-red-700))',
    800: 'hsl(var(--tesla-alert-red-800))',
    900: 'hsl(var(--tesla-alert-red-900))',
    950: 'hsl(var(--tesla-alert-red-950))',
    DEFAULT: 'hsl(var(--tesla-alert-red-500))',
  },

  // Tesla 中性色系統
  'deep-space': 'hsl(var(--tesla-deep-space))',
  'dark-matter': 'hsl(var(--tesla-dark-matter))',
  'space-grey': 'hsl(var(--tesla-space-grey))',
  'charcoal': 'hsl(var(--tesla-charcoal))',
  'slate': 'hsl(var(--tesla-slate))',
  'steel': 'hsl(var(--tesla-steel))',
  'silver': 'hsl(var(--tesla-silver))',
  'platinum': 'hsl(var(--tesla-platinum))',
  'pearl': 'hsl(var(--tesla-pearl))',
  'frost': 'hsl(var(--tesla-frost))',
  'snow': 'hsl(var(--tesla-snow))',
  'white': 'hsl(var(--tesla-white))',
}

// Tesla 間距系統 (8pt Grid)
const teslaSpacing = {
  '0': '0',
  'px': '1px',
  '0.5': '0.125rem',   // 2px
  '1': '0.25rem',      // 4px
  '1.5': '0.375rem',   // 6px
  '2': '0.5rem',       // 8px
  '2.5': '0.625rem',   // 10px
  '3': '0.75rem',      // 12px
  '3.5': '0.875rem',   // 14px
  '4': '1rem',         // 16px
  '5': '1.25rem',      // 20px
  '6': '1.5rem',       // 24px
  '7': '1.75rem',      // 28px
  '8': '2rem',         // 32px
  '9': '2.25rem',      // 36px
  '10': '2.5rem',      // 40px
  '11': '2.75rem',     // 44px
  '12': '3rem',        // 48px
  '14': '3.5rem',      // 56px
  '16': '4rem',        // 64px
  '20': '5rem',        // 80px
  '24': '6rem',        // 96px
  '28': '7rem',        // 112px
  '32': '8rem',        // 128px
  '36': '9rem',        // 144px
  '40': '10rem',       // 160px
  '44': '11rem',       // 176px
  '48': '12rem',       // 192px
  '52': '13rem',       // 208px
  '56': '14rem',       // 224px
  '60': '15rem',       // 240px
  '64': '16rem',       // 256px
  '72': '18rem',       // 288px
  '80': '20rem',       // 320px
  '96': '24rem',       // 384px
}

// Tesla 字體系統
const teslaFontSizes = {
  'xs': ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.025em' }],
  'sm': ['0.875rem', { lineHeight: '1.25rem', letterSpacing: '0.02em' }],
  'base': ['1rem', { lineHeight: '1.5rem', letterSpacing: '0' }],
  'lg': ['1.125rem', { lineHeight: '1.75rem', letterSpacing: '-0.01em' }],
  'xl': ['1.25rem', { lineHeight: '1.875rem', letterSpacing: '-0.015em' }],
  '2xl': ['1.5rem', { lineHeight: '2rem', letterSpacing: '-0.02em' }],
  '3xl': ['1.875rem', { lineHeight: '2.25rem', letterSpacing: '-0.025em' }],
  '4xl': ['2.25rem', { lineHeight: '2.5rem', letterSpacing: '-0.03em' }],
  '5xl': ['3rem', { lineHeight: '3.5rem', letterSpacing: '-0.035em' }],
  '6xl': ['3.75rem', { lineHeight: '4rem', letterSpacing: '-0.04em' }],
  '7xl': ['4.5rem', { lineHeight: '5rem', letterSpacing: '-0.045em' }],
  '8xl': ['6rem', { lineHeight: '6.5rem', letterSpacing: '-0.05em' }],
  '9xl': ['8rem', { lineHeight: '8.5rem', letterSpacing: '-0.055em' }],
}

module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    // 覆寫預設字體家族
    fontFamily: {
      sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      mono: ['JetBrains Mono', 'Fira Code', 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', 'Consolas', 'monospace'],
      numeric: ['Inter', 'SF Pro Display', 'system-ui', 'sans-serif'],
    },

    // 覆寫預設字體大小
    fontSize: teslaFontSizes,

    // 覆寫預設間距
    spacing: teslaSpacing,

    container: {
      center: true,
      padding: {
        DEFAULT: '1rem',
        sm: '1.5rem', 
        lg: '2rem',
        xl: '2.5rem',
        '2xl': '3rem',
      },
      screens: {
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
        '2xl': '1536px',
      },
    },

    extend: {
      colors: {
        // 保持現有的語義化色彩
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
        },

        // 完整的 Tesla 色彩系統
        tesla: teslaColors,

        // 語義化 Tesla 色彩別名
        'tesla-brand': teslaColors['electric-blue'],
        'tesla-success': teslaColors['neon-green'],
        'tesla-warning': teslaColors['energy-orange'],
        'tesla-error': teslaColors['alert-red'],
      },
      // Tesla 圓角系統
      borderRadius: {
        none: '0',
        sm: '0.125rem',      // 2px
        DEFAULT: '0.25rem',  // 4px
        md: '0.375rem',      // 6px
        lg: '0.5rem',        // 8px
        xl: '0.75rem',       // 12px
        '2xl': '1rem',       // 16px
        '3xl': '1.5rem',     // 24px
        full: '9999px',
        
        // 向下相容現有設定
        'legacy-lg': "var(--radius)",
        'legacy-md': "calc(var(--radius) - 2px)",
        'legacy-sm': "calc(var(--radius) - 4px)",
      },

      // Tesla 陰影系統
      boxShadow: {
        // Tesla 標準陰影
        'tesla-sm': '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        'tesla': '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        'tesla-md': '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        'tesla-lg': '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
        'tesla-xl': '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
        'tesla-2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
        'tesla-inner': 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',

        // Tesla 發光陰影
        'tesla-glow-electric': '0 0 20px hsl(193 100% 55% / 0.3), 0 0 40px hsl(193 100% 55% / 0.1)',
        'tesla-glow-success': '0 0 20px hsl(145 85% 45% / 0.3), 0 0 40px hsl(145 85% 45% / 0.1)',
        'tesla-glow-warning': '0 0 20px hsl(35 95% 58% / 0.3), 0 0 40px hsl(35 95% 58% / 0.1)',
        'tesla-glow-error': '0 0 20px hsl(0 85% 60% / 0.3), 0 0 40px hsl(0 85% 60% / 0.1)',
        'tesla-glow-soft': '0 0 15px hsl(0 0% 100% / 0.1), 0 0 30px hsl(0 0% 100% / 0.05)',
      },

      // Tesla 字母間距
      letterSpacing: {
        tighter: '-0.05em',
        tight: '-0.025em',
        normal: '0em',
        wide: '0.025em',
        wider: '0.05em',
        widest: '0.1em',
      },

      // Tesla 行高系統
      lineHeight: {
        none: '1',
        tight: '1.25',
        snug: '1.375',
        normal: '1.5',
        relaxed: '1.625',
        loose: '2',
      },

      // Tesla 字體重量
      fontWeight: {
        thin: '100',
        extralight: '200',
        light: '300',
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
        extrabold: '800',
        black: '900',
      },

      // Tesla 動畫系統
      keyframes: {
        // 保持現有動畫
        "accordion-down": {
          from: { height: 0 },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: 0 },
        },

        // Tesla 特色動畫
        "tesla-entrance": {
          "0%": { 
            opacity: "0",
            transform: "translateY(20px) scale(0.95)" 
          },
          "100%": { 
            opacity: "1",
            transform: "translateY(0) scale(1)" 
          },
        },
        "tesla-glow": {
          "0%": { 
            boxShadow: "0 0 20px hsl(193 100% 55% / 0.2)" 
          },
          "100%": { 
            boxShadow: "0 0 35px hsl(193 100% 55% / 0.4)" 
          },
        },
        "tesla-pulse": {
          "0%, 100%": { 
            opacity: "1",
            transform: "scale(1)" 
          },
          "50%": { 
            opacity: "0.8",
            transform: "scale(1.05)" 
          },
        },
        "tesla-data-update": {
          "0%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.05)" },
          "100%": { transform: "scale(1)" },
        },
        "tesla-counter": {
          "0%": { 
            opacity: "0",
            transform: "translateY(10px)" 
          },
          "100%": { 
            opacity: "1",
            transform: "translateY(0)" 
          },
        },
        "tesla-slide-in": {
          "0%": { 
            opacity: "0",
            transform: "translateX(-20px)" 
          },
          "100%": { 
            opacity: "1",
            transform: "translateX(0)" 
          },
        },
        "tesla-fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "tesla-energy-flow": {
          "0%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
          "100%": { backgroundPosition: "0% 50%" },
        },

        // 向下相容
        "counter-up": {
          "0%": { 
            opacity: "0",
            transform: "translateY(10px)" 
          },
          "100%": { 
            opacity: "1",
            transform: "translateY(0)" 
          },
        },
      },

      animation: {
        // 保持現有動畫
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "counter-up": "counter-up 0.8s cubic-bezier(0.23, 1, 0.32, 1)",

        // Tesla 動畫系統
        "tesla-entrance": "tesla-entrance 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        "tesla-glow": "tesla-glow 2s ease-in-out infinite alternate",
        "tesla-pulse": "tesla-pulse 2s ease-in-out infinite",
        "tesla-data-update": "tesla-data-update 0.15s ease-out",
        "tesla-counter": "tesla-counter 0.8s cubic-bezier(0.23, 1, 0.32, 1)",
        "tesla-slide-in": "tesla-slide-in 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
        "tesla-fade-in": "tesla-fade-in 0.3s ease-out",
        "tesla-energy-flow": "tesla-energy-flow 4s ease infinite",
      },

      // Tesla 漸層系統
      backgroundImage: {
        'tesla-gradient-electric': 'linear-gradient(135deg, hsl(193 100% 55%) 0%, hsl(193 100% 35%) 100%)',
        'tesla-gradient-success': 'linear-gradient(135deg, hsl(145 85% 45%) 0%, hsl(145 85% 25%) 100%)',
        'tesla-gradient-warning': 'linear-gradient(135deg, hsl(35 95% 58%) 0%, hsl(35 95% 38%) 100%)',
        'tesla-gradient-space': 'linear-gradient(135deg, hsl(215 25% 4%) 0%, hsl(215 20% 8%) 100%)',
        'tesla-energy-flow': 'linear-gradient(270deg, hsl(193 100% 55%), hsl(200 100% 60%), hsl(145 85% 45%), hsl(193 100% 55%))',
      },

      // Tesla 最大寬度系統
      maxWidth: {
        'tesla-xs': '20rem',      // 320px
        'tesla-sm': '24rem',      // 384px
        'tesla-md': '28rem',      // 448px
        'tesla-lg': '32rem',      // 512px
        'tesla-xl': '36rem',      // 576px
        'tesla-2xl': '42rem',     // 672px
        'tesla-3xl': '48rem',     // 768px
        'tesla-4xl': '56rem',     // 896px
        'tesla-5xl': '64rem',     // 1024px
        'tesla-6xl': '72rem',     // 1152px
        'tesla-7xl': '80rem',     // 1280px
      },

      // Tesla 動畫時長
      transitionDuration: {
        'tesla-fast': '150ms',
        'tesla-normal': '300ms',
        'tesla-slow': '500ms',
      },

      // Tesla 動畫緩動
      transitionTimingFunction: {
        'tesla': 'cubic-bezier(0.4, 0, 0.2, 1)',
        'tesla-bounce': 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
      },

      // Tesla 模糊效果
      backdropBlur: {
        'tesla': '10px',
        'tesla-lg': '20px',
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    
    // Tesla 自定義插件
    function({ addUtilities, theme, addComponents }) {
      // Tesla 語義化間距工具
      addUtilities({
        '.tesla-space-component-xs': { gap: theme('spacing.1') },
        '.tesla-space-component-sm': { gap: theme('spacing.2') },
        '.tesla-space-component-md': { gap: theme('spacing.4') },
        '.tesla-space-component-lg': { gap: theme('spacing.6') },
        '.tesla-space-component-xl': { gap: theme('spacing.8') },
        
        '.tesla-space-container-xs': { gap: theme('spacing.4') },
        '.tesla-space-container-sm': { gap: theme('spacing.6') },
        '.tesla-space-container-md': { gap: theme('spacing.8') },
        '.tesla-space-container-lg': { gap: theme('spacing.12') },
        '.tesla-space-container-xl': { gap: theme('spacing.16') },
      })

      // Tesla 組件基礎樣式
      addComponents({
        '.tesla-card': {
          backgroundColor: 'hsl(var(--card))',
          border: '1px solid hsl(var(--border))',
          borderRadius: theme('borderRadius.lg'),
          padding: theme('spacing.6'),
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          backdropFilter: 'blur(10px)',
          position: 'relative',
          overflow: 'hidden',
        },
        
        '.tesla-button': {
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: theme('spacing.2'),
          padding: `${theme('spacing.2')} ${theme('spacing.6')}`,
          borderRadius: theme('borderRadius.md'),
          fontWeight: theme('fontWeight.medium'),
          fontSize: theme('fontSize.sm'),
          lineHeight: '1',
          textDecoration: 'none',
          border: 'none',
          cursor: 'pointer',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
          overflow: 'hidden',
          userSelect: 'none',
        },
      })
    },
  ],
}