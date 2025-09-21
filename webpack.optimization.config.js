/**
 * Webpack Tree Shaking 優化配置
 * 
 * 前端架構師專用 - Tesla 設計系統 Bundle 優化
 */

const path = require('path');

// Tesla Tree Shaking 優化配置
const teslaTreeShakingConfig = {
  // 確保所有模組都標記為 side effect free
  sideEffects: [
    // 保留有副作用的文件
    '*.css',
    '*.scss', 
    '*.sass',
    '*.less',
    './src/styles/**/*',
    './src/components/**/index.ts', // 可能包含初始化代碼
  ],

  // 優化分割點
  splitChunks: {
    chunks: 'all',
    minSize: 20000,
    minRemainingSize: 0,
    minChunks: 1,
    maxAsyncRequests: 30,
    maxInitialRequests: 30,
    enforceSizeThreshold: 50000,
    
    cacheGroups: {
      // Tesla 核心組件
      teslaCore: {
        test: /[\\/]src[\\/]components[\\/](ui|animations|theme)[\\/]/,
        name: 'tesla-core',
        priority: 30,
        chunks: 'all',
        enforce: true,
      },
      
      // Tesla 業務組件
      teslaBusiness: {
        test: /[\\/]src[\\/]components[\\/](dashboard|charts|loading|error)[\\/]/,
        name: 'tesla-business',
        priority: 25,
        chunks: 'all',
      },
      
      // Recharts 圖表庫
      recharts: {
        test: /[\\/]node_modules[\\/]recharts[\\/]/,
        name: 'recharts',
        priority: 20,
        chunks: 'all',
      },
      
      // Radix UI 組件
      radixUI: {
        test: /[\\/]node_modules[\\/]@radix-ui[\\/]/,
        name: 'radix-ui',
        priority: 20,
        chunks: 'all',
      },
      
      // React 相關
      react: {
        test: /[\\/]node_modules[\\/](react|react-dom)[\\/]/,
        name: 'react',
        priority: 25,
        chunks: 'all',
      },
      
      // Vendor 庫
      vendor: {
        test: /[\\/]node_modules[\\/]/,
        name: 'vendors',
        priority: 10,
        chunks: 'all',
        minChunks: 2,
      },
      
      // 默認組
      default: {
        minChunks: 2,
        priority: -10,
        reuseExistingChunk: true,
      },
    },
  },

  // 壓縮優化
  minimizer: [
    // 已在 Next.js 中配置
  ],

  // 使用生產模式優化
  usedExports: true,
  providedExports: true,
  concatenateModules: true,
  flagIncludedChunks: true,
  removeAvailableModules: true,
  removeEmptyChunks: true,
  mergeDuplicateChunks: true,
};

// Tesla 特定的 Webpack 優化
const teslaWebpackOptimizations = {
  resolve: {
    alias: {
      // Tesla 組件別名優化
      '@tesla': path.resolve(__dirname, 'src/components/ui'),
      '@tesla-animations': path.resolve(__dirname, 'src/components/animations'),
      '@tesla-theme': path.resolve(__dirname, 'src/components/theme'),
      '@tesla-charts': path.resolve(__dirname, 'src/components/charts'),
      
      // 優化常用庫的引入路徑
      'lodash': 'lodash-es',
      'date-fns': 'date-fns/esm',
    },
    
    // 模組解析優化
    modules: [
      'node_modules',
      path.resolve(__dirname, 'src'),
    ],
    
    // 擴展名解析順序
    extensions: ['.ts', '.tsx', '.js', '.jsx', '.json'],
    
    // 主要字段優化
    mainFields: ['browser', 'module', 'main'],
  },

  module: {
    rules: [
      // TypeScript 優化
      {
        test: /\.tsx?$/,
        use: [
          {
            loader: 'ts-loader',
            options: {
              transpileOnly: true,
              experimentalWatchApi: true,
            },
          },
        ],
        exclude: /node_modules/,
      },
      
      // CSS 模組優化
      {
        test: /\.module\.css$/,
        use: [
          'style-loader',
          {
            loader: 'css-loader',
            options: {
              modules: {
                localIdentName: '[name]__[local]__[hash:base64:5]',
              },
            },
          },
        ],
      },
      
      // Tesla 動畫 CSS 優化
      {
        test: /tesla-animations\.css$/,
        use: [
          'style-loader',
          'css-loader',
          {
            loader: 'postcss-loader',
            options: {
              postcssOptions: {
                plugins: [
                  'autoprefixer',
                  'cssnano',
                ],
              },
            },
          },
        ],
      },
    ],
  },

  // 忽略不必要的檔案
  ignorePlugin: [
    // 忽略 moment.js 的語言包
    {
      resourceRegExp: /^\.\/locale$/,
      contextRegExp: /moment$/,
    },
    
    // 忽略 date-fns 的語言包
    {
      resourceRegExp: /^\.\/locale$/,
      contextRegExp: /date-fns$/,
    },
  ],
};

// Tree Shaking 最佳實踐配置
const treeShakingBestPractices = {
  // ES6 模組導入配置
  esModuleImports: {
    // Lodash 優化導入
    lodash: {
      from: 'lodash',
      to: 'lodash-es',
      example: "import { debounce } from 'lodash-es'",
    },
    
    // Date-fns 優化導入
    dateFns: {
      from: 'date-fns',
      to: 'date-fns/esm',
      example: "import { format } from 'date-fns/esm'",
    },
    
    // Recharts 優化導入
    recharts: {
      example: "import { LineChart, XAxis, YAxis } from 'recharts'",
      avoid: "import * as Recharts from 'recharts'",
    },
    
    // Radix UI 優化導入
    radixUI: {
      example: "import * as Dialog from '@radix-ui/react-dialog'",
      note: "Radix UI 已經最佳化，使用命名空間導入",
    },
  },

  // Tesla 組件導入最佳實踐
  teslaComponents: {
    // 推薦的導入方式
    recommended: {
      individual: "import { TeslaButton } from '@/components/ui/TeslaButton'",
      multiple: "import { TeslaButton, TeslaCard } from '@/components/ui'",
    },
    
    // 避免的導入方式
    avoid: {
      wildcard: "import * as Tesla from '@/components/ui'",
      default: "import Tesla from '@/components/ui'",
    },
  },

  // Bundle 分析工具配置
  analysis: {
    webpack: {
      plugin: '@next/bundle-analyzer',
      command: 'ANALYZE=true npm run build',
    },
    
    tools: [
      'webpack-bundle-analyzer',
      'bundlephobia.com',
      'packagephobia.com',
    ],
  },
};

// Next.js 專用優化配置
const nextJSOptimizations = {
  // 實驗性功能
  experimental: {
    // 優化包導入
    optimizePackageImports: [
      'recharts',
      'lucide-react',
      '@radix-ui/react-icons',
      'date-fns',
    ],
    
    // 服務器組件
    serverComponents: true,
    
    // 應用目錄
    appDir: true,
  },

  // 編譯器優化
  compiler: {
    // 移除 console.log
    removeConsole: process.env.NODE_ENV === 'production',
    
    // React 編譯器優化
    reactRemoveProperties: process.env.NODE_ENV === 'production',
  },

  // 圖片優化
  images: {
    domains: [],
    formats: ['image/webp', 'image/avif'],
    minimumCacheTTL: 60,
  },

  // 字體優化
  fontLoaders: [
    { loader: '@next/font/google', options: { subsets: ['latin'] } },
  ],
};

// Tesla Bundle 優化檢查清單
const optimizationChecklist = {
  treeshaking: [
    '✅ 使用 ES6 模組語法 (import/export)',
    '✅ 避免使用 require() 動態導入',
    '✅ 標記無副作用的模組',
    '✅ 使用具名導入而非默認導入',
    '✅ 避免導入整個庫',
  ],
  
  bundleSize: [
    '✅ 啟用代碼分割',
    '✅ 配置適當的 chunk 策略',
    '✅ 使用動態導入進行懶載入',
    '✅ 優化圖片和字體',
    '✅ 啟用 gzip/brotli 壓縮',
  ],
  
  performance: [
    '✅ 移除未使用的依賴',
    '✅ 更新到最新版本的依賴',
    '✅ 使用 production build',
    '✅ 啟用 minification',
    '✅ 配置 CDN',
  ],
  
  tesla: [
    '✅ Tesla 組件按需載入',
    '✅ 動畫 CSS 分離載入',
    '✅ 主題系統優化',
    '✅ 圖示庫 Tree Shaking',
    '✅ 字體子集化',
  ],
};

module.exports = {
  teslaTreeShakingConfig,
  teslaWebpackOptimizations,
  treeShakingBestPractices,
  nextJSOptimizations,
  optimizationChecklist,
};