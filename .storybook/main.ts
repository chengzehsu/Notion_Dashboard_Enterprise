/**
 * Storybook 主配置文件
 * 
 * Tesla 設計系統 Storybook 配置
 */

import type { StorybookConfig } from '@storybook/nextjs';
import path from 'path';

const config: StorybookConfig = {
  // Stories 檔案位置
  stories: [
    '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)',
    '../src/**/*.story.@(js|jsx|mjs|ts|tsx)',
  ],
  
  // 必要的插件
  addons: [
    '@storybook/addon-links',
    '@storybook/addon-essentials',
    '@storybook/addon-onboarding',
    '@storybook/addon-interactions',
    '@storybook/addon-a11y',
    '@storybook/addon-viewport',
    '@storybook/addon-docs',
    {
      name: '@storybook/addon-styling-webpack',
      options: {
        rules: [
          {
            test: /\.css$/,
            sideEffects: true,
            use: [
              require.resolve('style-loader'),
              {
                loader: require.resolve('css-loader'),
                options: {
                  importLoaders: 1,
                },
              },
              {
                loader: require.resolve('postcss-loader'),
                options: {
                  implementation: require.resolve('postcss'),
                },
              },
            ],
          },
        ],
      },
    },
  ],
  
  // 框架配置
  framework: {
    name: '@storybook/nextjs',
    options: {},
  },
  
  // TypeScript 配置
  typescript: {
    check: false,
    reactDocgen: 'react-docgen-typescript',
    reactDocgenTypescriptOptions: {
      shouldExtractLiteralValuesFromEnum: true,
      propFilter: (prop) => (prop.parent ? !/node_modules/.test(prop.parent.fileName) : true),
    },
  },
  
  // 文檔配置
  docs: {
    autodocs: 'tag',
    defaultName: 'Documentation',
  },
  
  // Webpack 自定義配置
  webpackFinal: async (config) => {
    // 路徑別名
    if (config.resolve) {
      config.resolve.alias = {
        ...config.resolve.alias,
        '@': path.resolve(__dirname, '../src'),
        '@/components': path.resolve(__dirname, '../src/components'),
        '@/hooks': path.resolve(__dirname, '../src/hooks'),
        '@/lib': path.resolve(__dirname, '../src/lib'),
        '@/styles': path.resolve(__dirname, '../src/styles'),
        '@/utils': path.resolve(__dirname, '../src/utils'),
      };
    }

    // CSS 模組支援
    const cssRule = config.module?.rules?.find((rule) => {
      if (typeof rule === 'object' && rule && 'test' in rule) {
        return rule.test?.toString().includes('css');
      }
      return false;
    });

    if (cssRule && typeof cssRule === 'object' && 'use' in cssRule) {
      const cssLoaders = Array.isArray(cssRule.use) ? cssRule.use : [cssRule.use];
      cssLoaders.forEach((loader) => {
        if (typeof loader === 'object' && loader && 'loader' in loader) {
          if (loader.loader?.includes('css-loader')) {
            loader.options = {
              ...loader.options,
              modules: {
                auto: true,
                localIdentName: '[name]__[local]__[hash:base64:5]',
              },
            };
          }
        }
      });
    }

    return config;
  },
  
  // 建置配置
  core: {
    disableTelemetry: true,
  },
  
  // 靜態檔案目錄
  staticDirs: ['../public'],
  
  // 預覽設定
  previewHead: (head) => `
    ${head}
    <style>
      body {
        margin: 0;
        padding: 0;
      }
    </style>
  `,
  
  // Features
  features: {
    buildStoriesJson: true,
    interactionsDebugger: true,
  },
  
  // 環境變數
  env: (config) => ({
    ...config,
    STORYBOOK: 'true',
    NODE_ENV: 'development',
  }),
};

export default config;