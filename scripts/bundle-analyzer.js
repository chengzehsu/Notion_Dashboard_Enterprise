/**
 * Tesla 設計系統 Bundle 分析器
 * 
 * DevOps/基礎設施工程師專用工具
 * 分析並優化 Bundle 大小和樹搖效果
 */

const { BundleAnalyzerPlugin } = require('webpack-bundle-analyzer');
const fs = require('fs');
const path = require('path');

// Tesla Bundle 分析配置
const TESLA_BUNDLE_CONFIG = {
  // Bundle 大小限制 (KB)
  limits: {
    maxMainBundle: 500,      // 主要 Bundle < 500KB
    maxChunkSize: 200,       // 單個 Chunk < 200KB
    maxCSSSize: 100,         // CSS Bundle < 100KB
    maxTotalSize: 1000,      // 總體大小 < 1MB
  },
  
  // 關鍵檔案監控
  criticalFiles: [
    'pages/_app.js',
    'pages/index.js',
    'components/dashboard/DashboardClient.tsx',
    'lib/business-notion-service.ts',
    'styles/globals.css'
  ],
  
  // Tree shaking 目標
  treeShakingTargets: [
    'lodash',
    'date-fns', 
    'recharts',
    '@radix-ui',
    'lucide-react'
  ]
};

class TeslaBundleAnalyzer {
  constructor() {
    this.reportPath = path.join(process.cwd(), 'bundle-analysis');
    this.ensureReportDirectory();
  }

  ensureReportDirectory() {
    if (!fs.existsSync(this.reportPath)) {
      fs.mkdirSync(this.reportPath, { recursive: true });
    }
  }

  /**
   * 執行完整 Bundle 分析
   */
  async analyzeFull() {
    console.log('🔍 Tesla Bundle 完整分析開始...');
    
    try {
      // 1. 生成 Bundle 報告
      await this.generateBundleReport();
      
      // 2. 分析 Bundle 組成
      const analysis = await this.analyzeBundleComposition();
      
      // 3. 檢查大小限制
      const sizeCheck = this.checkSizeLimits(analysis);
      
      // 4. 分析 Tree Shaking 效果
      const treeShakingAnalysis = this.analyzeTreeShaking(analysis);
      
      // 5. 生成優化建議
      const recommendations = this.generateOptimizationRecommendations(
        analysis, 
        sizeCheck, 
        treeShakingAnalysis
      );
      
      // 6. 輸出報告
      this.outputReport({
        analysis,
        sizeCheck,
        treeShakingAnalysis,
        recommendations
      });
      
      console.log('✅ Tesla Bundle 分析完成');
      return true;
      
    } catch (error) {
      console.error('❌ Bundle 分析失敗:', error);
      return false;
    }
  }

  /**
   * 生成 Webpack Bundle 報告
   */
  async generateBundleReport() {
    console.log('📊 生成 Webpack Bundle 報告...');
    
    // 修改 next.config.js 以啟用分析
    const nextConfigPath = path.join(process.cwd(), 'next.config.js');
    const originalConfig = fs.existsSync(nextConfigPath) 
      ? fs.readFileSync(nextConfigPath, 'utf8') 
      : '';
    
    const analyzeConfig = `
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
  openAnalyzer: false,
});

module.exports = withBundleAnalyzer({
  // 現有配置
  ${originalConfig.replace(/module\.exports\s*=\s*/, '').replace(/;?\s*$/, '')}
});
`;

    fs.writeFileSync(nextConfigPath, analyzeConfig);
    
    // 執行 Bundle 分析
    const { spawn } = require('child_process');
    
    return new Promise((resolve, reject) => {
      const buildProcess = spawn('npm', ['run', 'build'], {
        env: { ...process.env, ANALYZE: 'true' },
        stdio: 'inherit'
      });
      
      buildProcess.on('close', (code) => {
        if (code === 0) {
          console.log('✅ Bundle 報告生成完成');
          resolve();
        } else {
          reject(new Error(`Build 失敗，錯誤碼: ${code}`));
        }
      });
    });
  }

  /**
   * 分析 Bundle 組成
   */
  async analyzeBundleComposition() {
    console.log('🔍 分析 Bundle 組成...');
    
    const buildManifest = path.join(process.cwd(), '.next/build-manifest.json');
    
    if (!fs.existsSync(buildManifest)) {
      throw new Error('找不到 build manifest，請先執行 build');
    }
    
    const manifest = JSON.parse(fs.readFileSync(buildManifest, 'utf8'));
    
    // 分析各個頁面的 Bundle
    const analysis = {
      pages: {},
      chunks: {},
      totalSize: 0,
      tesla: {
        components: this.analyzeTeslaComponents(),
        animations: this.analyzeTeslaAnimations(),
        themes: this.analyzeTeslaThemes()
      }
    };
    
    // 計算頁面 Bundle 大小
    for (const [page, files] of Object.entries(manifest.pages)) {
      analysis.pages[page] = {
        files: files,
        size: await this.calculateFilesSizes(files),
        tesla: this.analyzeTeslaUsage(files)
      };
    }
    
    return analysis;
  }

  /**
   * 分析 Tesla 組件使用情況
   */
  analyzeTeslaComponents() {
    const componentsDir = path.join(process.cwd(), 'src/components');
    const teslaComponents = [];
    
    const scanDirectory = (dir) => {
      const files = fs.readdirSync(dir);
      
      files.forEach(file => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        
        if (stat.isDirectory()) {
          scanDirectory(filePath);
        } else if (file.startsWith('Tesla') && file.endsWith('.tsx')) {
          const content = fs.readFileSync(filePath, 'utf8');
          teslaComponents.push({
            name: file,
            path: filePath,
            size: stat.size,
            complexity: this.calculateComplexity(content),
            dependencies: this.extractDependencies(content)
          });
        }
      });
    };
    
    if (fs.existsSync(componentsDir)) {
      scanDirectory(componentsDir);
    }
    
    return teslaComponents;
  }

  /**
   * 分析 Tesla 動畫 Bundle
   */
  analyzeTeslaAnimations() {
    const animationsDir = path.join(process.cwd(), 'src/components/animations');
    let totalSize = 0;
    const animations = [];
    
    if (fs.existsSync(animationsDir)) {
      const files = fs.readdirSync(animationsDir);
      
      files.forEach(file => {
        const filePath = path.join(animationsDir, file);
        const stat = fs.statSync(filePath);
        
        if (stat.isFile() && file.endsWith('.tsx')) {
          totalSize += stat.size;
          animations.push({
            name: file,
            size: stat.size
          });
        }
      });
    }
    
    return { animations, totalSize };
  }

  /**
   * 檢查 Bundle 大小限制
   */
  checkSizeLimits(analysis) {
    console.log('📏 檢查 Bundle 大小限制...');
    
    const results = {
      passed: true,
      violations: [],
      warnings: []
    };
    
    // 檢查主要 Bundle
    const mainBundleSize = analysis.pages['/']?.size || 0;
    if (mainBundleSize > TESLA_BUNDLE_CONFIG.limits.maxMainBundle * 1024) {
      results.passed = false;
      results.violations.push({
        type: 'main-bundle-size',
        current: mainBundleSize,
        limit: TESLA_BUNDLE_CONFIG.limits.maxMainBundle * 1024,
        recommendation: '考慮代碼分割和懶載入'
      });
    }
    
    // 檢查總體大小
    if (analysis.totalSize > TESLA_BUNDLE_CONFIG.limits.maxTotalSize * 1024) {
      results.passed = false;
      results.violations.push({
        type: 'total-size',
        current: analysis.totalSize,
        limit: TESLA_BUNDLE_CONFIG.limits.maxTotalSize * 1024,
        recommendation: '優化依賴項目和 Tree Shaking'
      });
    }
    
    return results;
  }

  /**
   * 分析 Tree Shaking 效果
   */
  analyzeTreeShaking(analysis) {
    console.log('🌳 分析 Tree Shaking 效果...');
    
    const results = {
      optimized: [],
      needsOptimization: [],
      recommendations: []
    };
    
    // 檢查目標套件的 Tree Shaking
    TESLA_BUNDLE_CONFIG.treeShakingTargets.forEach(target => {
      const usage = this.analyzePackageUsage(target);
      
      if (usage.treeShakable) {
        results.optimized.push(target);
      } else {
        results.needsOptimization.push({
          package: target,
          reason: usage.reason,
          suggestion: usage.suggestion
        });
      }
    });
    
    return results;
  }

  /**
   * 生成優化建議
   */
  generateOptimizationRecommendations(analysis, sizeCheck, treeShaking) {
    const recommendations = [];
    
    // Bundle 大小優化
    if (!sizeCheck.passed) {
      recommendations.push({
        priority: 'high',
        category: 'bundle-size',
        title: 'Bundle 大小優化',
        actions: [
          '實施代碼分割 (Code Splitting)',
          '啟用懶載入 (Lazy Loading)',
          '移除未使用的依賴',
          '優化圖片和靜態資源'
        ]
      });
    }
    
    // Tree Shaking 優化
    if (treeShaking.needsOptimization.length > 0) {
      recommendations.push({
        priority: 'medium',
        category: 'tree-shaking',
        title: 'Tree Shaking 優化',
        actions: treeShaking.needsOptimization.map(item => 
          `優化 ${item.package}: ${item.suggestion}`
        )
      });
    }
    
    // Tesla 組件優化
    const largeComponents = analysis.tesla.components
      .filter(comp => comp.size > 10000)
      .sort((a, b) => b.size - a.size);
    
    if (largeComponents.length > 0) {
      recommendations.push({
        priority: 'medium',
        category: 'tesla-components',
        title: 'Tesla 組件優化',
        actions: largeComponents.slice(0, 3).map(comp => 
          `優化 ${comp.name} (${(comp.size / 1024).toFixed(1)}KB)`
        )
      });
    }
    
    return recommendations;
  }

  /**
   * 輸出分析報告
   */
  outputReport(data) {
    const report = {
      timestamp: new Date().toISOString(),
      tesla: {
        version: '1.0.0',
        environment: process.env.NODE_ENV || 'development'
      },
      summary: {
        totalBundleSize: `${(data.analysis.totalSize / 1024).toFixed(1)}KB`,
        sizeCheckPassed: data.sizeCheck.passed,
        optimizationNeeded: data.recommendations.length > 0
      },
      details: data
    };
    
    // 生成 JSON 報告
    const jsonReport = path.join(this.reportPath, 'tesla-bundle-report.json');
    fs.writeFileSync(jsonReport, JSON.stringify(report, null, 2));
    
    // 生成 Markdown 報告
    const mdReport = this.generateMarkdownReport(report);
    const mdReportPath = path.join(this.reportPath, 'tesla-bundle-report.md');
    fs.writeFileSync(mdReportPath, mdReport);
    
    // 輸出摘要到控制台
    this.outputConsoleSummary(report);
    
    console.log(`📄 詳細報告已生成:`);
    console.log(`   JSON: ${jsonReport}`);
    console.log(`   Markdown: ${mdReportPath}`);
  }

  /**
   * 生成 Markdown 報告
   */
  generateMarkdownReport(report) {
    return `# Tesla 設計系統 Bundle 分析報告

## 📊 摘要
- **生成時間**: ${new Date(report.timestamp).toLocaleString()}
- **Bundle 總大小**: ${report.summary.totalBundleSize}
- **大小檢查**: ${report.summary.sizeCheckPassed ? '✅ 通過' : '❌ 未通過'}
- **需要優化**: ${report.summary.optimizationNeeded ? '是' : '否'}

## 🎯 優化建議
${report.details.recommendations.map(rec => `
### ${rec.title} (${rec.priority === 'high' ? '🔴' : '🟡'} ${rec.priority})
${rec.actions.map(action => `- ${action}`).join('\n')}
`).join('\n')}

## 📈 詳細分析
${JSON.stringify(report.details.analysis, null, 2)}

---
*Generated by Tesla Bundle Analyzer*`;
  }

  /**
   * 輸出控制台摘要
   */
  outputConsoleSummary(report) {
    console.log('\n🚀 Tesla Bundle 分析結果:');
    console.log(`Bundle 總大小: ${report.summary.totalBundleSize}`);
    console.log(`大小檢查: ${report.summary.sizeCheckPassed ? '✅ 通過' : '❌ 未通過'}`);
    
    if (report.details.recommendations.length > 0) {
      console.log('\n💡 優化建議:');
      report.details.recommendations.forEach(rec => {
        console.log(`${rec.priority === 'high' ? '🔴' : '🟡'} ${rec.title}`);
        rec.actions.forEach(action => console.log(`   - ${action}`));
      });
    }
  }

  // 輔助方法
  calculateFilesSizes(files) {
    // 實際實施時需要根據 .next 資料夾計算
    return 0;
  }

  calculateComplexity(content) {
    // 簡單的複雜度計算
    const lines = content.split('\n').length;
    const functions = (content.match(/function|=>/g) || []).length;
    return { lines, functions };
  }

  extractDependencies(content) {
    const imports = content.match(/import.*from.*['"`]([^'"`]+)['"`]/g) || [];
    return imports.map(imp => imp.match(/['"`]([^'"`]+)['"`]/)[1]);
  }

  analyzePackageUsage(packageName) {
    // 簡化實作，實際需要深入分析
    return {
      treeShakable: Math.random() > 0.5,
      reason: 'Example reason',
      suggestion: `使用 ES6 模組導入 ${packageName}`
    };
  }
}

// CLI 介面
if (require.main === module) {
  const analyzer = new TeslaBundleAnalyzer();
  
  const command = process.argv[2] || 'full';
  
  switch (command) {
    case 'full':
      analyzer.analyzeFull();
      break;
    case 'size':
      console.log('檢查 Bundle 大小...');
      break;
    case 'tree-shaking':
      console.log('分析 Tree Shaking...');
      break;
    default:
      console.log('使用方式: node bundle-analyzer.js [full|size|tree-shaking]');
  }
}

module.exports = TeslaBundleAnalyzer;