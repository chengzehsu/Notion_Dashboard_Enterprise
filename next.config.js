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
  
  // Phase 1.5: 优化实验性功能配置
  experimental: {
    serverComponentsExternalPackages: ['@notionhq/client'],
    // 优化包导入
    optimizePackageImports: ['lucide-react', 'recharts'],
  },
  
  // Phase 1.5: 增强的 webpack 配置 - 修复模块解析冲突
  webpack: (config, { isServer, dev }) => {
    // 客户端 node 模块 fallback
    if (!isServer) {
      config.resolve.fallback = {
        fs: false,
        net: false,
        tls: false,
        crypto: false,
        stream: false,
        util: false,
      };
    }
    
    // Phase 1.5: 优化模块解析
    config.resolve.alias = {
      ...config.resolve.alias,
      // 确保路径别名与 TypeScript 一致
      '@': require('path').join(__dirname, 'src'),
    };
    
    // Phase 1.5: 优化代码分割
    if (!isServer && !dev) {
      config.optimization = {
        ...config.optimization,
        splitChunks: {
          ...config.optimization.splitChunks,
          cacheGroups: {
            ...config.optimization.splitChunks.cacheGroups,
            // 分离重型依赖
            recharts: {
              name: 'recharts',
              test: /[\\/]node_modules[\\/](recharts|d3-.*)[\\/]/,
              chunks: 'all',
              priority: 30,
            },
            notion: {
              name: 'notion',
              test: /[\\/]node_modules[\\/]@notionhq[\\/]/,
              chunks: 'all',
              priority: 25,
            },
          },
        },
      };
    }
    
    return config;
  },
}

module.exports = nextConfig;