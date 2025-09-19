#!/usr/bin/env node

/**
 * 自動配置資料庫腳本
 * 使用 Notion API 自動發現和匹配資料庫，並更新 .env.local 檔案
 */

const { Client } = require('@notionhq/client');
const fs = require('fs').promises;
const path = require('path');

// 從環境變數或 .env.local 讀取 token
require('dotenv').config({ path: path.join(__dirname, '../.env.local') });

class DatabaseAutoConfigurator {
  constructor() {
    this.notion = new Client({
      auth: process.env.NOTION_TOKEN
    });
    this.envPath = path.join(__dirname, '../.env.local');
  }

  /**
   * 獲取所有可用的資料庫
   */
  async getAllDatabases() {
    try {
      console.log('🔍 正在搜尋所有可用的 Notion 資料庫...');
      
      const response = await this.notion.search({
        filter: {
          value: 'database',
          property: 'object'
        },
        page_size: 100
      });

      console.log(`✅ 找到 ${response.results.length} 個資料庫`);
      return response.results;
    } catch (error) {
      console.error('❌ 獲取資料庫清單失敗:', error.message);
      throw error;
    }
  }

  /**
   * 獲取資料庫的詳細結構
   */
  async getDatabaseSchema(databaseId) {
    try {
      const response = await this.notion.databases.retrieve({
        database_id: databaseId
      });
      return response;
    } catch (error) {
      console.error(`❌ 獲取資料庫 ${databaseId} 結構失敗:`, error.message);
      return null;
    }
  }

  /**
   * 智能匹配資料庫類型
   */
  identifyDatabaseType(database) {
    const properties = database.properties || {};
    const propertyNames = Object.keys(properties).map(name => name.toLowerCase());
    const propertyTypes = Object.entries(properties).reduce((acc, [name, prop]) => {
      acc[name.toLowerCase()] = prop.type;
      return acc;
    }, {});

    // 企業級業務資料庫匹配模式
    const enterprisePatterns = {
      projects: {
        keywords: ['專案', 'project', '項目', '案子'],
        required: [
          { names: ['專案名稱', 'project', 'name', '項目名稱'], type: 'title' },
          { names: ['客戶', 'client', 'customer', '顧客'], type: 'relation' },
          { names: ['營收規模', 'revenue', '收入', '金額'], type: 'select' }
        ]
      },
      accounts: {
        keywords: ['客戶', 'account', 'client', 'customer', '公司'],
        required: [
          { names: ['客戶名稱', 'client', 'company', '公司名稱'], type: 'title' },
          { names: ['產業', 'industry', '行業'], type: 'select' },
          { names: ['年營收', 'revenue', '營收'], type: 'number' }
        ]
      },
      activities: {
        keywords: ['業務推進', 'activity', 'activities', '活動', '業務'],
        required: [
          { names: ['業務階段', 'stage', 'phase', '階段'], type: 'select' },
          { names: ['關聯專案', 'project', '專案'], type: 'relation' },
          { names: ['開始日期', 'start_date', '開始'], type: 'date' }
        ]
      },
      contacts: {
        keywords: ['利害關係人', 'contact', '聯絡人', '聯繫人'],
        required: [
          { names: ['姓名', 'name', '名字'], type: 'title' },
          { names: ['所屬客戶', 'client', 'company', '公司'], type: 'relation' },
          { names: ['決策影響力', 'influence', '影響力'], type: 'select' }
        ]
      },
      payments: {
        keywords: ['款項進度', 'payment', 'invoice', '付款', '收款'],
        required: [
          { names: ['關聯專案', 'project', '專案'], type: 'relation' },
          { names: ['款項階段', 'stage', '階段'], type: 'select' },
          { names: ['應收金額', 'amount', '金額'], type: 'number' }
        ]
      }
    };

    // 基礎資料庫匹配模式
    const basicPatterns = {
      sales: {
        keywords: ['sales', 'selling', '銷售', '業績'],
        required: [
          { names: ['階段', 'stage', 'phase'], type: 'select' },
          { names: ['狀態', 'status'], type: 'select' },
          { names: ['預期金額', 'amount', 'value', '金額'], type: 'number' }
        ]
      },
      tasks: {
        keywords: ['task', 'todo', '任務', '待辦'],
        required: [
          { names: ['負責人', 'assignee', 'owner'], type: 'people' },
          { names: ['狀態', 'status'], type: 'select' },
          { names: ['完成日期', 'due_date', 'completion'], type: 'date' }
        ]
      },
      deals: {
        keywords: ['deal', 'transaction', '交易', '成交'],
        required: [
          { names: ['階段', 'stage', 'phase'], type: 'select' },
          { names: ['交易金額', 'deal_amount', '金額'], type: 'number' },
          { names: ['成交日期', 'close_date'], type: 'date' }
        ]
      }
    };

    const allPatterns = { ...enterprisePatterns, ...basicPatterns };
    
    let bestMatch = { type: null, confidence: 0, matches: [] };
    const title = database.title?.[0]?.text?.content?.toLowerCase() || '';

    for (const [dbType, pattern] of Object.entries(allPatterns)) {
      let score = 0;
      let matchedFields = [];

      // 標題關鍵字匹配 (權重: 30%)
      const titleMatchScore = pattern.keywords.some(keyword => 
        title.includes(keyword.toLowerCase())
      ) ? 0.3 : 0;
      
      // 欄位匹配 (權重: 70%)
      let fieldMatchScore = 0;
      for (const requirement of pattern.required) {
        let fieldFound = false;
        
        for (const possibleName of requirement.names) {
          const found = propertyNames.find(prop => 
            prop.includes(possibleName.toLowerCase()) || 
            possibleName.toLowerCase().includes(prop)
          );
          
          if (found && propertyTypes[found] === requirement.type) {
            fieldMatchScore += 0.7 / pattern.required.length;
            matchedFields.push(found);
            fieldFound = true;
            break;
          }
        }
      }

      score = titleMatchScore + fieldMatchScore;
      
      if (score > bestMatch.confidence) {
        bestMatch = {
          type: dbType,
          confidence: score,
          matches: matchedFields
        };
      }
    }

    return bestMatch;
  }

  /**
   * 分析並匹配所有資料庫
   */
  async discoverAndMatchDatabases() {
    const databases = await this.getAllDatabases();
    const results = {
      matched: {},
      unmatched: [],
      summary: {
        total: databases.length,
        matched: 0,
        unmatched: 0
      }
    };

    console.log('\n🧠 正在分析資料庫結構並進行智能匹配...');

    for (const db of databases) {
      const schema = await this.getDatabaseSchema(db.id);
      if (!schema) continue;

      const match = this.identifyDatabaseType(schema);
      const dbInfo = {
        id: db.id,
        title: schema.title?.[0]?.text?.content || 'Untitled Database',
        confidence: match.confidence,
        properties: Object.keys(schema.properties || {})
      };

      // 置信度閾值設為 0.5 (較寬鬆的匹配)
      if (match.confidence >= 0.5 && match.type) {
        results.matched[match.type] = {
          ...dbInfo,
          matchedFields: match.matches
        };
        results.summary.matched++;
        console.log(`✅ 匹配成功: ${dbInfo.title} → ${match.type} (置信度: ${(match.confidence * 100).toFixed(1)}%)`);
      } else {
        results.unmatched.push(dbInfo);
        results.summary.unmatched++;
        console.log(`⚠️  無法匹配: ${dbInfo.title} (置信度: ${(match.confidence * 100).toFixed(1)}%)`);
      }

      // 添加延遲避免速率限制
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    return results;
  }

  /**
   * 讀取現有的 .env.local 檔案
   */
  async readEnvFile() {
    try {
      const content = await fs.readFile(this.envPath, 'utf8');
      return content;
    } catch (error) {
      console.log('⚠️  找不到 .env.local 檔案，將創建新檔案');
      return '';
    }
  }

  /**
   * 更新 .env.local 檔案
   */
  async updateEnvFile(matchedDatabases) {
    const currentEnv = await this.readEnvFile();
    
    // 定義環境變數映射
    const envMapping = {
      // 企業級業務資料庫
      projects: 'NEXT_PUBLIC_NOTION_PROJECTS_DB_ID',
      accounts: 'NEXT_PUBLIC_NOTION_ACCOUNTS_DB_ID', 
      activities: 'NEXT_PUBLIC_NOTION_ACTIVITIES_DB_ID',
      contacts: 'NEXT_PUBLIC_NOTION_CONTACTS_DB_ID',
      payments: 'NEXT_PUBLIC_NOTION_PAYMENTS_DB_ID',
      // 基礎資料庫
      sales: 'NEXT_PUBLIC_NOTION_SALES_DB_ID',
      tasks: 'NEXT_PUBLIC_NOTION_TASKS_DB_ID',
      deals: 'NEXT_PUBLIC_NOTION_DEALS_DB_ID'
    };

    let updatedEnv = currentEnv;
    const updates = [];

    for (const [dbType, envVar] of Object.entries(envMapping)) {
      const db = matchedDatabases[dbType];
      if (db) {
        const newLine = `${envVar}=${db.id}  # ${db.title} - ✅ 自動匹配 (置信度: ${(db.confidence * 100).toFixed(1)}%)`;
        
        // 檢查是否已存在該環境變數
        const envVarRegex = new RegExp(`^${envVar}=.*$`, 'm');
        const commentedRegex = new RegExp(`^# ${envVar}=.*$`, 'm');
        
        if (envVarRegex.test(updatedEnv)) {
          // 更新現有的環境變數
          updatedEnv = updatedEnv.replace(envVarRegex, newLine);
          updates.push(`🔄 更新: ${envVar}`);
        } else if (commentedRegex.test(updatedEnv)) {
          // 取消註解並更新
          updatedEnv = updatedEnv.replace(commentedRegex, newLine);
          updates.push(`✅ 啟用: ${envVar}`);
        } else {
          // 添加新的環境變數
          updatedEnv += `\n${newLine}`;
          updates.push(`➕ 新增: ${envVar}`);
        }
      }
    }

    // 添加時間戳記
    const timestamp = new Date().toISOString();
    const header = `# 資料庫配置自動更新 - ${timestamp}\n# 由 auto-configure-databases.js 腳本自動生成\n\n`;
    
    if (!updatedEnv.includes('# 資料庫配置自動更新')) {
      updatedEnv = header + updatedEnv;
    }

    await fs.writeFile(this.envPath, updatedEnv);
    
    return updates;
  }

  /**
   * 生成配置報告
   */
  generateReport(results, updates) {
    const report = {
      timestamp: new Date().toISOString(),
      summary: results.summary,
      matched: results.matched,
      unmatched: results.unmatched,
      envUpdates: updates,
      recommendations: []
    };

    // 生成建議
    if (results.summary.unmatched > 0) {
      report.recommendations.push('📋 請手動檢查未匹配的資料庫，確認是否需要手動配置');
    }

    // 檢查必需的資料庫是否都已找到
    const requiredDatabases = ['projects', 'accounts', 'activities', 'contacts', 'payments'];
    const missingDatabases = requiredDatabases.filter(db => !results.matched[db]);
    
    if (missingDatabases.length > 0) {
      report.recommendations.push(`⚠️  缺少必需的企業級資料庫: ${missingDatabases.join(', ')}`);
      report.recommendations.push('🔧 請在 Notion 中創建這些資料庫，或檢查資料庫結構是否符合預期');
    }

    return report;
  }

  /**
   * 主要執行函數
   */
  async run() {
    console.log('🚀 開始自動配置 Notion 資料庫...\n');
    
    try {
      // 檢查 token
      if (!process.env.NOTION_TOKEN) {
        throw new Error('找不到 NOTION_TOKEN 環境變數，請確認 .env.local 檔案設定正確');
      }

      // 1. 發現和匹配資料庫
      const results = await this.discoverAndMatchDatabases();
      
      // 2. 更新環境變數檔案
      console.log('\n📝 正在更新 .env.local 檔案...');
      const updates = await this.updateEnvFile(results.matched);
      
      // 3. 生成報告
      const report = this.generateReport(results, updates);
      
      // 4. 輸出結果
      console.log('\n' + '='.repeat(60));
      console.log('📊 配置完成報告');
      console.log('='.repeat(60));
      
      console.log(`\n📈 統計數據:`);
      console.log(`  • 總資料庫數: ${report.summary.total}`);
      console.log(`  • 成功匹配: ${report.summary.matched}`);
      console.log(`  • 未匹配: ${report.summary.unmatched}`);
      
      if (Object.keys(results.matched).length > 0) {
        console.log(`\n✅ 已匹配的資料庫:`);
        for (const [type, db] of Object.entries(results.matched)) {
          console.log(`  • ${type}: ${db.title} (${(db.confidence * 100).toFixed(1)}%)`);
        }
      }
      
      if (results.unmatched.length > 0) {
        console.log(`\n⚠️  未匹配的資料庫:`);
        results.unmatched.forEach(db => {
          console.log(`  • ${db.title} (ID: ${db.id})`);
        });
      }
      
      if (updates.length > 0) {
        console.log(`\n🔧 環境變數更新:`);
        updates.forEach(update => console.log(`  • ${update}`));
      }
      
      if (report.recommendations.length > 0) {
        console.log(`\n💡 建議:`);
        report.recommendations.forEach(rec => console.log(`  ${rec}`));
      }
      
      // 保存詳細報告到檔案
      const reportPath = path.join(__dirname, '../database-config-report.json');
      await fs.writeFile(reportPath, JSON.stringify(report, null, 2));
      console.log(`\n📄 詳細報告已保存至: ${reportPath}`);
      
      console.log('\n🎉 自動配置完成！請重新啟動開發服務器以載入新的環境變數。');
      
    } catch (error) {
      console.error('\n❌ 自動配置失敗:', error.message);
      console.error('\n請檢查以下項目:');
      console.error('  • Notion API token 是否正確');
      console.error('  • 網路連接是否正常');
      console.error('  • Notion 整合是否有正確的權限');
      process.exit(1);
    }
  }
}

// 如果直接運行此腳本
if (require.main === module) {
  const configurator = new DatabaseAutoConfigurator();
  configurator.run();
}

module.exports = DatabaseAutoConfigurator;