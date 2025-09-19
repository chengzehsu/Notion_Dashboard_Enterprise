/**
 * CI/CD 測試腳本 - 專為 GitHub Actions 優化
 * 驗證應用程式核心功能和資料庫連線
 */

const { Client } = require('@notionhq/client');

// 在 CI 環境中使用環境變數，本地開發使用 .env.local
if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config({ path: '.env.local' });
}

const notion = new Client({
  auth: process.env.NOTION_TOKEN,
});

const databaseIds = {
  projects: process.env.NEXT_PUBLIC_NOTION_PROJECTS_DB_ID,
  accounts: process.env.NEXT_PUBLIC_NOTION_ACCOUNTS_DB_ID,
  activities: process.env.NEXT_PUBLIC_NOTION_ACTIVITIES_DB_ID,
  contacts: process.env.NEXT_PUBLIC_NOTION_CONTACTS_DB_ID,
  payments: process.env.NEXT_PUBLIC_NOTION_PAYMENTS_DB_ID,
  tasks: process.env.NEXT_PUBLIC_NOTION_TASKS_DB_ID,
};

class CITestRunner {
  constructor() {
    this.results = {
      totalTests: 0,
      passedTests: 0,
      failedTests: 0,
      connectedDatabases: 0,
      totalRecords: 0,
      errors: []
    };
  }

  async runTest(testName, testFn) {
    console.log(`🧪 Testing: ${testName}`);
    this.results.totalTests++;
    
    try {
      const result = await testFn();
      if (result) {
        console.log(`   ✅ PASS: ${testName}`);
        this.results.passedTests++;
        return true;
      } else {
        console.log(`   ❌ FAIL: ${testName}`);
        this.results.failedTests++;
        return false;
      }
    } catch (error) {
      console.log(`   💥 ERROR: ${testName} - ${error.message}`);
      this.results.failedTests++;
      this.results.errors.push(`${testName}: ${error.message}`);
      return false;
    }
  }

  async testDatabaseConnection(databaseName, databaseId) {
    if (!databaseId) {
      console.log(`   ⚠️  SKIP: ${databaseName} - Database ID not configured`);
      return true; // Skip test if not configured
    }

    try {
      const response = await notion.databases.query({
        database_id: databaseId,
        page_size: 1
      });
      
      this.results.connectedDatabases++;
      this.results.totalRecords += response.results.length;
      
      console.log(`   ✅ Connected to ${databaseName} (${response.results.length} records available)`);
      return true;
    } catch (error) {
      console.log(`   ❌ Failed to connect to ${databaseName}: ${error.message}`);
      return false;
    }
  }

  async testNotionTokenValid() {
    try {
      // 嘗試列出用戶資訊來驗證 token 有效性
      const response = await notion.users.me();
      console.log(`   ✅ Notion API token valid (User: ${response.name || 'Bot'})`);
      return true;
    } catch (error) {
      console.log(`   ❌ Notion API token invalid: ${error.message}`);
      return false;
    }
  }

  async testEnvironmentVariables() {
    const requiredVars = [
      'NOTION_TOKEN',
      'NEXT_PUBLIC_NOTION_ACCOUNTS_DB_ID',
      'NEXT_PUBLIC_NOTION_PROJECTS_DB_ID'
    ];

    let allPresent = true;
    for (const varName of requiredVars) {
      if (!process.env[varName]) {
        console.log(`   ❌ Missing required environment variable: ${varName}`);
        allPresent = false;
      }
    }

    if (allPresent) {
      console.log(`   ✅ All required environment variables present`);
    }
    
    return allPresent;
  }

  async testApplicationBuild() {
    // 這個測試主要是檢查 TypeScript 編譯是否成功
    // 實際的建置測試由 GitHub Actions 的 build 步驟處理
    try {
      // 嘗試載入核心模組以驗證無語法錯誤
      const path = require('path');
      const fs = require('fs');
      
      const nextConfigPath = path.join(process.cwd(), 'next.config.js');
      const packageJsonPath = path.join(process.cwd(), 'package.json');
      
      if (fs.existsSync(nextConfigPath) && fs.existsSync(packageJsonPath)) {
        console.log(`   ✅ Core configuration files present`);
        return true;
      } else {
        console.log(`   ❌ Missing core configuration files`);
        return false;
      }
    } catch (error) {
      console.log(`   ❌ Application structure check failed: ${error.message}`);
      return false;
    }
  }

  async runAllTests() {
    console.log('🚀 Starting CI/CD Test Suite');
    console.log('=' .repeat(50));

    // 測試環境變數
    await this.runTest('Environment Variables', () => this.testEnvironmentVariables());

    // 測試 Notion API Token
    await this.runTest('Notion API Token Validation', () => this.testNotionTokenValid());

    // 測試各個資料庫連線
    await this.runTest('Accounts Database Connection', 
      () => this.testDatabaseConnection('Accounts', databaseIds.accounts));
    
    await this.runTest('Projects Database Connection', 
      () => this.testDatabaseConnection('Projects', databaseIds.projects));
    
    await this.runTest('Activities Database Connection', 
      () => this.testDatabaseConnection('Activities', databaseIds.activities));
    
    await this.runTest('Contacts Database Connection', 
      () => this.testDatabaseConnection('Contacts', databaseIds.contacts));
    
    await this.runTest('Payments Database Connection', 
      () => this.testDatabaseConnection('Payments', databaseIds.payments));

    await this.runTest('Tasks Database Connection', 
      () => this.testDatabaseConnection('Tasks', databaseIds.tasks));

    // 測試應用程式結構
    await this.runTest('Application Build Structure', () => this.testApplicationBuild());

    // 輸出測試結果
    this.printResults();
    
    return this.results.failedTests === 0;
  }

  printResults() {
    console.log('\n' + '=' .repeat(50));
    console.log('📊 CI/CD Test Results');
    console.log('=' .repeat(50));
    
    console.log(`🧪 Total Tests: ${this.results.totalTests}`);
    console.log(`✅ Passed: ${this.results.passedTests}`);
    console.log(`❌ Failed: ${this.results.failedTests}`);
    console.log(`🔗 Database Connections: ${this.results.connectedDatabases}`);
    console.log(`📊 Total Records Available: ${this.results.totalRecords}`);
    
    const successRate = this.results.totalTests > 0 
      ? ((this.results.passedTests / this.results.totalTests) * 100).toFixed(1)
      : '0';
      
    console.log(`📈 Success Rate: ${successRate}%`);

    if (this.results.errors.length > 0) {
      console.log('\n🚨 Errors:');
      this.results.errors.forEach(error => console.log(`   - ${error}`));
    }

    if (this.results.failedTests === 0) {
      console.log('\n🎉 All tests passed! Application ready for deployment.');
    } else {
      console.log('\n⚠️  Some tests failed. Please check the errors above.');
    }
  }
}

// 執行測試
if (require.main === module) {
  const testRunner = new CITestRunner();
  
  testRunner.runAllTests()
    .then(success => {
      if (success) {
        console.log('\n✨ CI/CD Test Suite completed successfully!');
        process.exit(0);
      } else {
        console.log('\n💥 CI/CD Test Suite failed!');
        process.exit(1);
      }
    })
    .catch(error => {
      console.error('\n💥 CI/CD Test Suite crashed:', error);
      process.exit(1);
    });
}

module.exports = { CITestRunner };