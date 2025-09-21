/**
 * Storybook 預覽配置
 * 
 * Tesla 設計系統全域設定和主題
 */

import type { Preview } from '@storybook/react';
import { INITIAL_VIEWPORTS } from '@storybook/addon-viewport';
import '../src/styles/globals.css';
import '../src/styles/tesla-animations.css';

const preview: Preview = {
  // 全域參數
  parameters: {
    // 操作控制
    actions: { 
      argTypesRegex: '^on[A-Z].*',
      handles: ['mouseover', 'click', 'drag', 'keydown', 'keyup']
    },
    
    // 控制面板
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
      sort: 'requiredFirst',
      expanded: true,
    },
    
    // 背景主題
    backgrounds: {
      default: 'tesla-dark',
      values: [
        {
          name: 'tesla-dark',
          value: '#0a0a0a',
        },
        {
          name: 'tesla-light',
          value: '#ffffff',
        },
        {
          name: 'tesla-space',
          value: '#000000',
        },
      ],
    },
    
    // 視窗尺寸
    viewport: {
      viewports: {
        ...INITIAL_VIEWPORTS,
        // Tesla 自定義視窗
        teslaDesktop: {
          name: 'Tesla Desktop',
          styles: {
            width: '1920px',
            height: '1080px',
          },
        },
        teslaTablet: {
          name: 'Tesla Tablet',
          styles: {
            width: '1024px',
            height: '768px',
          },
        },
        teslaMobile: {
          name: 'Tesla Mobile',
          styles: {
            width: '375px',
            height: '812px',
          },
        },
        teslaWatch: {
          name: 'Tesla Watch',
          styles: {
            width: '312px',
            height: '390px',
          },
        },
      },
      defaultViewport: 'teslaDesktop',
    },
    
    // 文檔配置
    docs: {
      theme: 'dark',
      source: {
        state: 'open',
        excludeDecorators: true,
      },
      canvas: {
        sourceState: 'shown',
      },
    },
    
    // 無障礙測試
    a11y: {
      config: {
        rules: [
          // WCAG 2.1 AA 規則
          {
            id: 'color-contrast',
            enabled: true,
          },
          {
            id: 'focus-order-semantics',
            enabled: true,
          },
          {
            id: 'keyboard-navigation',
            enabled: true,
          },
        ],
      },
      options: {
        checks: { 'color-contrast': { options: { noScroll: true } } },
        restoreScroll: true,
      },
    },
    
    // 佈局配置
    layout: 'centered',
    
    // 工具欄配置
    toolbar: {
      title: { hidden: false },
      zoom: { hidden: false },
      eject: { hidden: false },
      copy: { hidden: false },
      fullscreen: { hidden: false },
    },
    
    // 選項配置
    options: {
      storySort: {
        order: [
          'Tesla Design System',
          [
            'Introduction',
            'Colors',
            'Typography',
            'Spacing',
            'Icons',
          ],
          'Foundation',
          [
            'Theme',
            'Animations',
            'Breakpoints',
          ],
          'Components',
          [
            'UI',
            ['Button', 'Card', 'Input', 'Skeleton', 'Loader'],
            'Business',
            ['KPI Card'],
            'Charts',
            'Loading',
            'Error',
          ],
          'Hooks',
          'Examples',
          '*',
        ],
      },
    },
  },
  
  // 全域 Args
  args: {
    // Tesla 品牌參數
    theme: 'dark',
    animation: true,
    reducedMotion: false,
  },
  
  // Arg Types
  argTypes: {
    theme: {
      control: {
        type: 'select',
        options: ['light', 'dark', 'system'],
      },
      description: 'Tesla 主題模式',
      table: {
        category: 'Tesla Theme',
        defaultValue: { summary: 'dark' },
      },
    },
    animation: {
      control: 'boolean',
      description: '啟用 Tesla 動畫效果',
      table: {
        category: 'Tesla Animation',
        defaultValue: { summary: 'true' },
      },
    },
    reducedMotion: {
      control: 'boolean',
      description: '減少動畫效果（無障礙選項）',
      table: {
        category: 'Tesla Animation',
        defaultValue: { summary: 'false' },
      },
    },
    size: {
      control: {
        type: 'select',
        options: ['sm', 'md', 'lg', 'xl'],
      },
      description: '組件尺寸',
      table: {
        category: 'Tesla Layout',
        defaultValue: { summary: 'md' },
      },
    },
    variant: {
      control: 'select',
      description: '組件變體',
      table: {
        category: 'Tesla Style',
      },
    },
    disabled: {
      control: 'boolean',
      description: '禁用狀態',
      table: {
        category: 'Tesla State',
        defaultValue: { summary: 'false' },
      },
    },
    loading: {
      control: 'boolean',
      description: '載入狀態',
      table: {
        category: 'Tesla State',
        defaultValue: { summary: 'false' },
      },
    },
  },
  
  // 全域 Decorators
  decorators: [
    (Story, context) => {
      // 應用主題類別到 body
      const theme = context.globals.theme || context.args.theme || 'dark';
      const reducedMotion = context.globals.reducedMotion || context.args.reducedMotion;
      
      // 設定 HTML 類別
      if (typeof document !== 'undefined') {
        document.documentElement.className = theme;
        document.documentElement.setAttribute('data-theme', theme);
        
        if (reducedMotion) {
          document.documentElement.classList.add('reduce-motion');
        } else {
          document.documentElement.classList.remove('reduce-motion');
        }
      }
      
      return Story();
    },
  ],
  
  // 全域變數
  globalTypes: {
    theme: {
      name: 'Theme',
      description: 'Tesla 主題選擇器',
      defaultValue: 'dark',
      toolbar: {
        icon: 'paintbrush',
        items: [
          { value: 'light', title: '亮色主題', icon: 'sun' },
          { value: 'dark', title: '暗色主題', icon: 'moon' },
          { value: 'system', title: '系統主題', icon: 'computer' },
        ],
        showName: true,
        dynamicTitle: true,
      },
    },
    locale: {
      name: 'Locale',
      description: '語言設定',
      defaultValue: 'zh-TW',
      toolbar: {
        icon: 'globe',
        items: [
          { value: 'zh-TW', title: '繁體中文' },
          { value: 'zh-CN', title: '简体中文' },
          { value: 'en-US', title: 'English' },
          { value: 'ja-JP', title: '日本語' },
        ],
        showName: true,
      },
    },
    reducedMotion: {
      name: 'Reduced Motion',
      description: '減少動畫效果',
      defaultValue: false,
      toolbar: {
        icon: 'accessibility',
        items: [
          { value: false, title: '正常動畫' },
          { value: true, title: '減少動畫' },
        ],
        showName: true,
      },
    },
  },
  
  // 標籤配置
  tags: ['autodocs'],
  
  // 初始化配置
  initialGlobals: {
    theme: 'dark',
    locale: 'zh-TW',
    reducedMotion: false,
  },
};

export default preview;