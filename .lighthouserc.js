/**
 * Lighthouse CI 配置 - Tesla 無障礙性能監控
 */

module.exports = {
  ci: {
    collect: {
      url: [
        'http://localhost:3000',
        'http://localhost:3000?theme=light',
        'http://localhost:3000?theme=dark',
        'http://localhost:3000?reduce-motion=true'
      ],
      numberOfRuns: 3,
      settings: {
        chromeFlags: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-gpu'
        ],
        // 無障礙專用設定
        onlyCategories: ['accessibility', 'performance', 'best-practices'],
        skipAudits: [
          // 跳過對 Tesla 設計系統不適用的檢查
          'unused-javascript',
          'unused-css-rules'
        ]
      }
    },
    assert: {
      assertions: {
        // 無障礙要求
        'categories:accessibility': ['error', { minScore: 0.9 }],
        
        // 色彩對比度
        'color-contrast': 'error',
        
        // 鍵盤導航
        'focusable-controls': 'error',
        'keyboard-access': 'error',
        
        // ARIA 最佳實踐
        'aria-valid-attr': 'error',
        'aria-valid-attr-value': 'error',
        'button-name': 'error',
        'link-name': 'error',
        
        // 圖片無障礙
        'image-alt': 'error',
        
        // 語義結構
        'heading-order': 'error',
        'landmark-one-main': 'error',
        
        // 表單無障礙
        'label': 'error',
        
        // 效能要求（影響無障礙使用者體驗）
        'categories:performance': ['warn', { minScore: 0.8 }],
        'first-contentful-paint': ['warn', { maxNumericValue: 2000 }],
        'largest-contentful-paint': ['warn', { maxNumericValue: 4000 }],
        'cumulative-layout-shift': ['warn', { maxNumericValue: 0.1 }],
        
        // 最佳實踐
        'categories:best-practices': ['warn', { minScore: 0.9 }]
      }
    },
    upload: {
      target: 'temporary-public-storage',
      githubAppToken: process.env.LHCI_GITHUB_APP_TOKEN
    },
    server: {
      port: 9001,
      storage: {
        storageMethod: 'filesystem',
        storagePath: './.lighthouseci'
      }
    }
  }
};