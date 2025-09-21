/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  
  // Phase 1.5: 优化基本设置
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  
  // 图片优化
  images: {
    formats: ['image/webp', 'image/avif'],
  },
  
  // Tesla Bundle 優化實驗性功能
  experimental: {
    serverComponentsExternalPackages: ['@notionhq/client'],
    // Tesla Tree Shaking 優化包導入
    optimizePackageImports: [
      'lucide-react', 
      'recharts', 
      '@radix-ui/react-icons',
      'date-fns',
      'lodash-es'
    ],
  },
  
  // Phase 1.5: 增强的 webpack 配置 - 修复模块解析冲突
  webpack: (config, { isServer, dev }) => {
    // Tesla 模組解析優化
    config.resolve.alias = {
      ...config.resolve.alias,
      // 路徑別名與 TypeScript 一致
      '@': require('path').join(__dirname, 'src'),
      // Tesla 組件別名優化 Tree Shaking
      '@tesla': require('path').join(__dirname, 'src/components/ui'),
      '@tesla-animations': require('path').join(__dirname, 'src/components/animations'),
      '@tesla-theme': require('path').join(__dirname, 'src/components/theme'),
      // 直接映射 lodash 到 lodash-es (已安装)
      'lodash': 'lodash-es',
    };

    // 客户端 node 模块 fallback
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        crypto: false,
        stream: false,
        util: false,
      };
    }
    
    // Tesla Bundle 代碼分割優化
    if (!isServer && !dev) {
      config.optimization = {
        ...config.optimization,
        // Tesla Tree Shaking 配置
        sideEffects: false,
        usedExports: true,
        splitChunks: {
          ...config.optimization.splitChunks,
          chunks: 'all',
          cacheGroups: {
            ...config.optimization.splitChunks.cacheGroups,
            // Tesla 核心組件
            teslaCore: {
              name: 'tesla-core',
              test: /[\\/]src[\\/]components[\\/](ui|animations|theme)[\\/]/,
              chunks: 'all',
              priority: 35,
              enforce: true,
            },
            // Tesla 業務組件
            teslaBusiness: {
              name: 'tesla-business', 
              test: /[\\/]src[\\/]components[\\/](dashboard|charts|loading|error)[\\/]/,
              chunks: 'all',
              priority: 30,
            },
            // Recharts 圖表庫
            recharts: {
              name: 'recharts',
              test: /[\\/]node_modules[\\/](recharts|d3-.*)[\\/]/,
              chunks: 'all',
              priority: 25,
            },
            // Radix UI 組件
            radixUI: {
              name: 'radix-ui',
              test: /[\\/]node_modules[\\/]@radix-ui[\\/]/,
              chunks: 'all', 
              priority: 25,
            },
            // Notion API
            notion: {
              name: 'notion',
              test: /[\\/]node_modules[\\/]@notionhq[\\/]/,
              chunks: 'all',
              priority: 20,
            },
            // React 核心
            react: {
              name: 'react',
              test: /[\\/]node_modules[\\/](react|react-dom)[\\/]/,
              chunks: 'all',
              priority: 30,
            },
          },
        },
      };
    }
    
    return config;
  },
}

module.exports = nextConfig;