#!/usr/bin/env node

/**
 * Tesla 無障礙測試執行器
 * 
 * 自動化執行完整的 WCAG 2.1 AA 合規測試
 */

const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

class TeslaAccessibilityTester {
  constructor() {
    this.testResults = {
      timestamp: new Date().toISOString(),
      tests: {},
      summary: {
        totalTests: 0,
        passedTests: 0,
        failedTests: 0,
        score: 0,
        compliance: 'UNKNOWN'
      }
    };

    this.reportDir = path.join(process.cwd(), 'accessibility-reports');
    this.ensureReportDirectory();
  }

  // 確保報告目錄存在
  ensureReportDirectory() {
    if (!fs.existsSync(this.reportDir)) {
      fs.mkdirSync(this.reportDir, { recursive: true });
    }
  }

  // 執行單元測試
  async runUnitTests() {
    console.log('🧪 執行 Tesla 無障礙單元測試...');
    
    try {
      const testCommand = 'npm run test:accessibility -- --reporter=json';
      const result = execSync(testCommand, { 
        encoding: 'utf8',
        timeout: 120000 // 2 分鐘超時
      });

      this.testResults.tests.unit = {
        status: 'PASSED',
        output: result,
        message: '所有無障礙單元測試通過'
      };

      console.log('✅ 單元測試完成');
      return true;
    } catch (error) {
      this.testResults.tests.unit = {
        status: 'FAILED',
        error: error.message,
        message: '無障礙單元測試失敗'
      };

      console.log('❌ 單元測試失敗:', error.message);
      return false;
    }
  }

  // 執行 WCAG 合規測試
  async runWcagCompliance() {
    console.log('📋 執行 WCAG 2.1 AA 合規測試...');
    
    try {
      const testCommand = 'npm run test:wcag -- --reporter=json';
      const result = execSync(testCommand, { 
        encoding: 'utf8',
        timeout: 180000 // 3 分鐘超時
      });

      this.testResults.tests.wcag = {
        status: 'PASSED',
        output: result,
        message: 'WCAG 2.1 AA 合規測試通過'
      };

      console.log('✅ WCAG 合規測試完成');
      return true;
    } catch (error) {
      this.testResults.tests.wcag = {
        status: 'FAILED',
        error: error.message,
        message: 'WCAG 2.1 AA 合規測試失敗'
      };

      console.log('❌ WCAG 合規測試失敗:', error.message);
      return false;
    }
  }

  // 執行色彩對比度測試
  async runColorContrastTests() {
    console.log('🎨 執行色彩對比度測試...');

    try {
      // 建立色彩對比度測試腳本
      const contrastTestScript = `
        const { TESLA_COLORS, ColorContrastAnalyzer } = require('../src/__tests__/accessibility/color-contrast.test.ts');
        
        const results = [];
        const combinations = [
          { name: 'Tesla 暗色主題', bg: '#0a0a0a', fg: '#ffffff' },
          { name: 'Tesla Electric Blue', bg: '#00d4ff', fg: '#0a0a0a' },
          { name: 'Tesla Neon Green', bg: '#00ff88', fg: '#0a0a0a' },
          { name: 'Tesla Energy Orange', bg: '#ff6500', fg: '#ffffff' }
        ];

        combinations.forEach(({ name, bg, fg }) => {
          const ratio = ColorContrastAnalyzer.getContrastRatio(bg, fg);
          const wcagAA = ColorContrastAnalyzer.isWCAGAACompliant(ratio);
          const wcagAAA = ColorContrastAnalyzer.isWCAGAAACompliant(ratio);
          
          results.push({
            name,
            background: bg,
            foreground: fg,
            contrastRatio: ratio,
            wcagAA,
            wcagAAA
          });
        });

        console.log(JSON.stringify(results, null, 2));
      `;

      // 寫入臨時測試檔案
      const tempFile = path.join(this.reportDir, 'color-contrast-test.js');
      fs.writeFileSync(tempFile, contrastTestScript);

      const result = execSync(`node ${tempFile}`, { encoding: 'utf8' });
      const contrastResults = JSON.parse(result);

      // 計算通過率
      const passedTests = contrastResults.filter(r => r.wcagAA).length;
      const totalTests = contrastResults.length;
      const passRate = (passedTests / totalTests) * 100;

      this.testResults.tests.colorContrast = {
        status: passRate >= 90 ? 'PASSED' : 'FAILED',
        results: contrastResults,
        passRate,
        message: `色彩對比度測試：${passedTests}/${totalTests} 通過 (${passRate.toFixed(1)}%)`
      };

      console.log(`✅ 色彩對比度測試完成：${passRate.toFixed(1)}% 通過率`);
      
      // 清理臨時檔案
      fs.unlinkSync(tempFile);
      
      return passRate >= 90;
    } catch (error) {
      this.testResults.tests.colorContrast = {
        status: 'FAILED',
        error: error.message,
        message: '色彩對比度測試執行失敗'
      };

      console.log('❌ 色彩對比度測試失敗:', error.message);
      return false;
    }
  }

  // 執行鍵盤導航測試
  async runKeyboardNavigationTests() {
    console.log('⌨️ 執行鍵盤導航測試...');

    try {
      const testCommand = 'npx vitest run src/__tests__/accessibility/keyboard-navigation.test.ts --reporter=json';
      const result = execSync(testCommand, { 
        encoding: 'utf8',
        timeout: 120000
      });

      this.testResults.tests.keyboardNavigation = {
        status: 'PASSED',
        output: result,
        message: '鍵盤導航測試通過'
      };

      console.log('✅ 鍵盤導航測試完成');
      return true;
    } catch (error) {
      this.testResults.tests.keyboardNavigation = {
        status: 'FAILED',
        error: error.message,
        message: '鍵盤導航測試失敗'
      };

      console.log('❌ 鍵盤導航測試失敗:', error.message);
      return false;
    }
  }

  // 執行螢幕閱讀器測試
  async runScreenReaderTests() {
    console.log('🔊 執行螢幕閱讀器相容性測試...');

    try {
      const testCommand = 'npx vitest run src/__tests__/accessibility/screen-reader.test.ts --reporter=json';
      const result = execSync(testCommand, { 
        encoding: 'utf8',
        timeout: 120000
      });

      this.testResults.tests.screenReader = {
        status: 'PASSED',
        output: result,
        message: '螢幕閱讀器相容性測試通過'
      };

      console.log('✅ 螢幕閱讀器測試完成');
      return true;
    } catch (error) {
      this.testResults.tests.screenReader = {
        status: 'FAILED',
        error: error.message,
        message: '螢幕閱讀器相容性測試失敗'
      };

      console.log('❌ 螢幕閱讀器測試失敗:', error.message);
      return false;
    }
  }

  // 執行 Axe Core 自動化測試
  async runAxeCoreTests() {
    console.log('🔍 執行 Axe Core 自動化無障礙掃描...');

    try {
      // 啟動開發服務器（如果尚未執行）
      const isServerRunning = await this.checkServerRunning();
      if (!isServerRunning) {
        console.log('📡 啟動測試服務器...');
        await this.startTestServer();
      }

      // 執行 Axe Core 測試
      const axeTestScript = this.createAxeTestScript();
      const tempFile = path.join(this.reportDir, 'axe-test.js');
      fs.writeFileSync(tempFile, axeTestScript);

      const result = execSync(`node ${tempFile}`, { 
        encoding: 'utf8',
        timeout: 180000
      });

      const axeResults = JSON.parse(result);

      this.testResults.tests.axeCore = {
        status: axeResults.violations.length === 0 ? 'PASSED' : 'FAILED',
        violations: axeResults.violations,
        passes: axeResults.passes,
        message: `Axe Core 測試：${axeResults.violations.length} 個違規，${axeResults.passes} 個通過`
      };

      console.log(`✅ Axe Core 測試完成：${axeResults.violations.length} 個違規`);
      
      // 清理
      fs.unlinkSync(tempFile);
      
      return axeResults.violations.length === 0;
    } catch (error) {
      this.testResults.tests.axeCore = {
        status: 'FAILED',
        error: error.message,
        message: 'Axe Core 測試執行失敗'
      };

      console.log('❌ Axe Core 測試失敗:', error.message);
      return false;
    }
  }

  // 檢查服務器是否執行
  async checkServerRunning() {
    try {
      const { default: fetch } = await import('node-fetch');
      const response = await fetch('http://localhost:3000', { 
        timeout: 5000 
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  // 啟動測試服務器
  async startTestServer() {
    return new Promise((resolve, reject) => {
      const server = spawn('npm', ['run', 'dev'], {
        stdio: 'pipe',
        detached: false
      });

      let serverReady = false;
      const timeout = setTimeout(() => {
        if (!serverReady) {
          server.kill();
          reject(new Error('服務器啟動超時'));
        }
      }, 30000);

      server.stdout.on('data', (data) => {
        const output = data.toString();
        if (output.includes('Ready') || output.includes('localhost:3000')) {
          serverReady = true;
          clearTimeout(timeout);
          console.log('✅ 測試服務器已啟動');
          resolve(server);
        }
      });

      server.stderr.on('data', (data) => {
        console.error('服務器錯誤:', data.toString());
      });
    });
  }

  // 建立 Axe Core 測試腳本
  createAxeTestScript() {
    return `
      const puppeteer = require('puppeteer');
      const { AxePuppeteer } = require('@axe-core/puppeteer');

      (async () => {
        const browser = await puppeteer.launch({
          headless: true,
          args: ['--no-sandbox', '--disable-setuid-sandbox']
        });

        const page = await browser.newPage();
        await page.goto('http://localhost:3000');

        // 等待頁面載入完成
        await page.waitForSelector('[data-testid="tesla-app"], body', { timeout: 10000 });

        const results = await new AxePuppeteer(page)
          .withRules(['wcag2a', 'wcag2aa', 'wcag21aa'])
          .analyze();

        await browser.close();

        console.log(JSON.stringify({
          violations: results.violations,
          passes: results.passes.length,
          incomplete: results.incomplete.length
        }, null, 2));
      })();
    `;
  }

  // 計算總體分數
  calculateOverallScore() {
    const tests = Object.values(this.testResults.tests);
    const totalTests = tests.length;
    const passedTests = tests.filter(test => test.status === 'PASSED').length;

    this.testResults.summary.totalTests = totalTests;
    this.testResults.summary.passedTests = passedTests;
    this.testResults.summary.failedTests = totalTests - passedTests;
    this.testResults.summary.score = totalTests > 0 ? (passedTests / totalTests) * 100 : 0;

    // 判定合規等級
    const score = this.testResults.summary.score;
    if (score >= 95) {
      this.testResults.summary.compliance = 'WCAG 2.1 AAA';
    } else if (score >= 90) {
      this.testResults.summary.compliance = 'WCAG 2.1 AA';
    } else if (score >= 80) {
      this.testResults.summary.compliance = 'WCAG 2.1 A';
    } else {
      this.testResults.summary.compliance = 'NOT_COMPLIANT';
    }
  }

  // 生成報告
  generateReports() {
    console.log('📊 生成無障礙測試報告...');

    // JSON 報告
    const jsonReport = path.join(this.reportDir, 'tesla-accessibility-report.json');
    fs.writeFileSync(jsonReport, JSON.stringify(this.testResults, null, 2));

    // Markdown 報告
    const markdownReport = this.generateMarkdownReport();
    const mdReport = path.join(this.reportDir, 'tesla-accessibility-report.md');
    fs.writeFileSync(mdReport, markdownReport);

    // CSV 報告（用於追蹤）
    const csvReport = this.generateCSVReport();
    const csvFile = path.join(this.reportDir, 'tesla-accessibility-summary.csv');
    fs.writeFileSync(csvFile, csvReport);

    console.log(`📄 報告已生成：`);
    console.log(`  - JSON: ${jsonReport}`);
    console.log(`  - Markdown: ${mdReport}`);
    console.log(`  - CSV: ${csvFile}`);
  }

  // 生成 Markdown 報告
  generateMarkdownReport() {
    const { summary, tests, timestamp } = this.testResults;
    
    let markdown = `# Tesla 設計系統無障礙測試報告\n\n`;
    markdown += `**生成時間**: ${new Date(timestamp).toLocaleString()}\n\n`;
    markdown += `## 📊 測試結果摘要\n\n`;
    markdown += `| 指標 | 數值 |\n`;
    markdown += `|------|------|\n`;
    markdown += `| **總體分數** | ${summary.score.toFixed(1)}% |\n`;
    markdown += `| **合規等級** | ${summary.compliance} |\n`;
    markdown += `| **通過測試** | ${summary.passedTests}/${summary.totalTests} |\n`;
    markdown += `| **失敗測試** | ${summary.failedTests} |\n\n`;

    // 測試詳情
    markdown += `## 🔍 測試詳情\n\n`;
    
    Object.entries(tests).forEach(([testName, result]) => {
      const status = result.status === 'PASSED' ? '✅' : '❌';
      const testDisplayName = {
        unit: '單元測試',
        wcag: 'WCAG 2.1 AA 合規',
        colorContrast: '色彩對比度',
        keyboardNavigation: '鍵盤導航',
        screenReader: '螢幕閱讀器',
        axeCore: 'Axe Core 自動化'
      }[testName] || testName;

      markdown += `### ${status} ${testDisplayName}\n\n`;
      markdown += `**狀態**: ${result.status}\n\n`;
      markdown += `**訊息**: ${result.message}\n\n`;

      if (result.error) {
        markdown += `**錯誤**: \`${result.error}\`\n\n`;
      }

      if (result.violations && result.violations.length > 0) {
        markdown += `**違規項目**: ${result.violations.length} 個\n\n`;
      }
    });

    // 建議改進
    if (summary.score < 90) {
      markdown += `## 🔧 建議改進\n\n`;
      
      if (tests.colorContrast?.status === 'FAILED') {
        markdown += `- 🎨 **色彩對比度**: 調整色彩配置以符合 WCAG AA 標準\n`;
      }
      
      if (tests.keyboardNavigation?.status === 'FAILED') {
        markdown += `- ⌨️ **鍵盤導航**: 確保所有互動元素可透過鍵盤操作\n`;
      }
      
      if (tests.screenReader?.status === 'FAILED') {
        markdown += `- 🔊 **螢幕閱讀器**: 添加適當的 ARIA 標籤和結構\n`;
      }
      
      if (tests.axeCore?.violations?.length > 0) {
        markdown += `- 🔍 **自動化檢測**: 修復 Axe Core 檢測到的 ${tests.axeCore.violations.length} 個問題\n`;
      }
    }

    markdown += `\n---\n*Generated by Tesla Accessibility Tester*`;
    
    return markdown;
  }

  // 生成 CSV 報告
  generateCSVReport() {
    const { summary, timestamp } = this.testResults;
    
    let csv = 'Timestamp,Score,Compliance,PassedTests,FailedTests,TotalTests\n';
    csv += `${timestamp},${summary.score.toFixed(1)},${summary.compliance},${summary.passedTests},${summary.failedTests},${summary.totalTests}\n`;
    
    return csv;
  }

  // 主要執行函數
  async run() {
    console.log('🚀 開始 Tesla 設計系統無障礙測試\n');

    const tests = [
      { name: '單元測試', fn: () => this.runUnitTests() },
      { name: 'WCAG 合規測試', fn: () => this.runWcagCompliance() },
      { name: '色彩對比度測試', fn: () => this.runColorContrastTests() },
      { name: '鍵盤導航測試', fn: () => this.runKeyboardNavigationTests() },
      { name: '螢幕閱讀器測試', fn: () => this.runScreenReaderTests() },
      { name: 'Axe Core 測試', fn: () => this.runAxeCoreTests() }
    ];

    for (const { name, fn } of tests) {
      console.log(`\n🔄 執行 ${name}...`);
      await fn();
    }

    this.calculateOverallScore();
    this.generateReports();

    console.log(`\n🏆 Tesla 無障礙測試完成！`);
    console.log(`📊 總體分數: ${this.testResults.summary.score.toFixed(1)}%`);
    console.log(`🎯 合規等級: ${this.testResults.summary.compliance}`);

    if (this.testResults.summary.score >= 90) {
      console.log('✅ 恭喜！Tesla 設計系統符合 WCAG 2.1 AA 標準');
      process.exit(0);
    } else {
      console.log('⚠️ 需要改進以達到 WCAG 2.1 AA 標準');
      process.exit(1);
    }
  }
}

// 執行測試
if (require.main === module) {
  const tester = new TeslaAccessibilityTester();
  tester.run().catch(error => {
    console.error('❌ 測試執行失敗:', error);
    process.exit(1);
  });
}

module.exports = TeslaAccessibilityTester;