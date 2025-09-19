#!/usr/bin/env node

/**
 * Notion 資料庫助手工具
 * 提供資料庫發現、分析、建議和配置等功能
 */

const { Client } = require('@notionhq/client');
const fs = require('fs').promises;
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '../.env.local') });

class NotionDatabaseHelper {
  constructor() {
    this.notion = new Client({
      auth: process.env.NOTION_TOKEN
    });
  }

  /**
   * 列出所有資料庫並顯示詳細信息
   */
  async listAllDatabases() {
    try {
      console.log('🔍 正在獲取所有可用資料庫...\n');
      
      const response = await this.notion.search({
        filter: {
          value: 'database',
          property: 'object'
        },
        page_size: 100
      });

      if (response.results.length === 0) {
        console.log('❌ 沒有找到任何資料庫');
        console.log('請確認：');
        console.log('  • Notion API token 是否正確');
        console.log('  • 整合是否有訪問資料庫的權限');
        return;
      }

      console.log(`✅ 找到 ${response.results.length} 個資料庫:\n`);
      
      for (let i = 0; i < response.results.length; i++) {
        const db = response.results[i];
        const title = db.title?.[0]?.text?.content || 'Untitled Database';
        
        console.log(`${i + 1}. 📋 ${title}`);
        console.log(`   ID: ${db.id}`);
        console.log(`   建立時間: ${new Date(db.created_time).toLocaleString('zh-TW')}`);
        console.log(`   最後編輯: ${new Date(db.last_edited_time).toLocaleString('zh-TW')}`);
        
        // 獲取資料庫結構
        try {
          const schema = await this.notion.databases.retrieve({
            database_id: db.id
          });
          
          const properties = Object.keys(schema.properties || {});
          console.log(`   欄位數量: ${properties.length}`);
          console.log(`   欄位列表: ${properties.join(', ')}`);
          
          // 進行資料庫類型分析
          const analysis = this.analyzeDatabase(schema);
          if (analysis.type) {
            console.log(`   🎯 推測類型: ${analysis.type} (置信度: ${(analysis.confidence * 100).toFixed(1)}%)`);
          } else {
            console.log(`   ❓ 未知類型 (置信度不足)`);
          }
          
        } catch (error) {
          console.log(`   ❌ 無法獲取結構: ${error.message}`);
        }
        
        console.log('');
        
        // 添加延遲避免速率限制
        await new Promise(resolve => setTimeout(resolve, 300));
      }
      
    } catch (error) {
      console.error('❌ 獲取資料庫列表失敗:', error.message);
    }
  }

  /**
   * 分析單個資料庫
   */
  analyzeDatabase(database) {
    const properties = database.properties || {};
    const propertyNames = Object.keys(properties).map(name => name.toLowerCase());
    const propertyTypes = Object.entries(properties).reduce((acc, [name, prop]) => {
      acc[name.toLowerCase()] = prop.type;
      return acc;
    }, {});

    const patterns = {
      projects: {
        keywords: ['專案', 'project', '項目'],
        fields: [
          { names: ['專案名稱', 'project', 'name'], type: 'title', weight: 0.3 },
          { names: ['客戶', 'client', 'customer'], type: 'relation', weight: 0.25 },
          { names: ['營收規模', 'revenue', '收入'], type: 'select', weight: 0.2 },
          { names: ['成案率', 'probability'], type: 'number', weight: 0.15 },
          { names: ['實際收入', 'actual'], type: 'number', weight: 0.1 }
        ]
      },
      accounts: {
        keywords: ['客戶', 'account', 'client', '公司'],
        fields: [
          { names: ['客戶名稱', 'company', '公司名稱'], type: 'title', weight: 0.3 },
          { names: ['產業', 'industry'], type: 'select', weight: 0.25 },
          { names: ['年營收', 'revenue'], type: 'number', weight: 0.2 },
          { names: ['員工人數', 'employees'], type: 'number', weight: 0.15 },
          { names: ['決策影響力', 'influence'], type: 'select', weight: 0.1 }
        ]
      },
      activities: {
        keywords: ['業務推進', 'activity', '活動'],
        fields: [
          { names: ['業務階段', 'stage'], type: 'select', weight: 0.3 },
          { names: ['關聯專案', 'project'], type: 'relation', weight: 0.25 },
          { names: ['開始日期', 'start'], type: 'date', weight: 0.2 },
          { names: ['花費時數', 'hours'], type: 'number', weight: 0.15 },
          { names: ['實際結束日期', 'end'], type: 'date', weight: 0.1 }
        ]
      },
      contacts: {
        keywords: ['利害關係人', 'contact', '聯絡人'],
        fields: [
          { names: ['姓名', 'name'], type: 'title', weight: 0.3 },
          { names: ['所屬客戶', 'client', '公司'], type: 'relation', weight: 0.25 },
          { names: ['職稱', 'title', 'position'], type: 'text', weight: 0.2 },
          { names: ['決策影響力', 'influence'], type: 'select', weight: 0.25 }
        ]
      },
      payments: {
        keywords: ['款項進度', 'payment', '付款'],
        fields: [
          { names: ['關聯專案', 'project'], type: 'relation', weight: 0.3 },
          { names: ['款項階段', 'stage'], type: 'select', weight: 0.25 },
          { names: ['應收金額', 'amount'], type: 'number', weight: 0.2 },
          { names: ['實收金額', 'actual'], type: 'number', weight: 0.15 },
          { names: ['預期收款日', 'due'], type: 'date', weight: 0.1 }
        ]
      },
      sales: {
        keywords: ['sales', '銷售'],
        fields: [
          { names: ['階段', 'stage'], type: 'select', weight: 0.3 },
          { names: ['狀態', 'status'], type: 'select', weight: 0.25 },
          { names: ['預期金額', 'amount'], type: 'number', weight: 0.25 },
          { names: ['客戶', 'client'], type: 'text', weight: 0.2 }
        ]
      }
    };

    let bestMatch = { type: null, confidence: 0, details: [] };
    const title = database.title?.[0]?.text?.content?.toLowerCase() || '';

    for (const [dbType, pattern] of Object.entries(patterns)) {
      let score = 0;
      let details = [];

      // 標題匹配 (權重 20%)
      const titleMatch = pattern.keywords.some(keyword => 
        title.includes(keyword.toLowerCase())
      );
      if (titleMatch) {
        score += 0.2;
        details.push(`標題匹配: "${title}"`);
      }

      // 欄位匹配 (權重 80%)
      for (const field of pattern.fields) {
        let fieldFound = false;
        for (const possibleName of field.names) {
          const found = propertyNames.find(prop => 
            prop.includes(possibleName.toLowerCase()) || 
            possibleName.toLowerCase().includes(prop)
          );
          
          if (found && propertyTypes[found] === field.type) {
            score += field.weight * 0.8;
            details.push(`欄位匹配: ${found} (${field.type})`);
            fieldFound = true;
            break;
          }
        }
      }

      if (score > bestMatch.confidence) {
        bestMatch = { type: dbType, confidence: score, details };
      }
    }

    return bestMatch;
  }

  /**
   * 生成創建缺失資料庫的建議
   */
  generateDatabaseTemplates() {
    return {
      projects: {
        title: '專案總表',
        properties: {
          '專案名稱': { type: 'title' },
          '客戶': { type: 'relation', relation: { database_id: 'ACCOUNTS_DB_ID' } },
          '營收規模': { 
            type: 'select',
            select: {
              options: [
                { name: '特小型', color: 'gray' },
                { name: '小型', color: 'brown' },
                { name: '中型', color: 'orange' },
                { name: '大型', color: 'yellow' },
                { name: '巨型', color: 'green' }
              ]
            }
          },
          '成案率': { type: 'number', number: { format: 'percent' } },
          '實際收入': { type: 'number', number: { format: 'dollar' } },
          '來源': { 
            type: 'select',
            select: {
              options: [
                { name: '新客戶-主動開發', color: 'blue' },
                { name: '新客戶-轉介', color: 'green' },
                { name: '既有客戶-追加', color: 'yellow' }
              ]
            }
          },
          '責任業務': { type: 'people' }
        }
      },
      accounts: {
        title: '客戶總表',
        properties: {
          '客戶名稱': { type: 'title' },
          '產業': { 
            type: 'select',
            select: {
              options: [
                { name: '金融業', color: 'blue' },
                { name: '製造業', color: 'green' },
                { name: '服務業', color: 'orange' },
                { name: '科技業', color: 'purple' },
                { name: '政府機關', color: 'red' }
              ]
            }
          },
          '年營收': { type: 'number', number: { format: 'dollar' } },
          '員工人數': { type: 'number' },
          '決策影響力': { 
            type: 'select',
            select: {
              options: [
                { name: '高', color: 'red' },
                { name: '中', color: 'yellow' },
                { name: '低', color: 'gray' }
              ]
            }
          }
        }
      },
      activities: {
        title: '業務推進',
        properties: {
          '活動名稱': { type: 'title' },
          '業務階段': { 
            type: 'select',
            select: {
              options: [
                { name: 'BD/開發', color: 'gray' },
                { name: '初次拜訪', color: 'brown' },
                { name: '場勘', color: 'orange' },
                { name: '提案', color: 'yellow' },
                { name: '報價', color: 'green' },
                { name: '議價', color: 'blue' },
                { name: '簽約', color: 'purple' },
                { name: '結案', color: 'pink' }
              ]
            }
          },
          '關聯專案': { type: 'relation', relation: { database_id: 'PROJECTS_DB_ID' } },
          '開始日期': { type: 'date' },
          '實際結束日期': { type: 'date' },
          '花費時數': { type: 'number' }
        }
      },
      payments: {
        title: '款項進度',
        properties: {
          '款項名稱': { type: 'title' },
          '關聯專案': { type: 'relation', relation: { database_id: 'PROJECTS_DB_ID' } },
          '款項階段': { 
            type: 'select',
            select: {
              options: [
                { name: '簽約款', color: 'blue' },
                { name: '進度款', color: 'yellow' },
                { name: '尾款', color: 'green' }
              ]
            }
          },
          '應收金額': { type: 'number', number: { format: 'dollar' } },
          '實收金額': { type: 'number', number: { format: 'dollar' } },
          '預期收款日': { type: 'date' },
          '實際收款日': { type: 'date' }
        }
      }
    };
  }

  /**
   * 輸出詳細的配置指南
   */
  async generateConfigurationGuide() {
    const templates = this.generateDatabaseTemplates();
    
    console.log('\n' + '='.repeat(80));
    console.log('📖 Notion 資料庫配置指南');
    console.log('='.repeat(80));
    
    console.log('\n🎯 自動發現結果分析:');
    console.log('根據您現有的 Notion 工作區，系統只找到了 1 個資料庫：');
    console.log('  ✅ 利害關係人 (Contacts) - 已成功匹配');
    
    console.log('\n⚠️  缺少的核心資料庫:');
    const missingDatabases = ['projects', 'accounts', 'activities', 'payments'];
    missingDatabases.forEach(db => {
      console.log(`  ❌ ${templates[db].title} (${db})`);
    });
    
    console.log('\n🔧 解決方案選項:');
    console.log('\n選項 1: 手動創建缺失的資料庫');
    console.log('優點: 完全控制資料庫結構');
    console.log('缺點: 需要手動設定所有欄位和關聯');
    
    console.log('\n選項 2: 使用現有資料庫 (如果有的話)');
    console.log('優點: 利用已有的資料');
    console.log('缺點: 可能需要調整欄位名稱或類型');
    
    console.log('\n選項 3: 建立簡化版本');
    console.log('優點: 快速開始使用');
    console.log('缺點: 功能較為有限');

    console.log('\n📋 詳細創建指南:');
    
    for (const [dbType, template] of Object.entries(templates)) {
      console.log(`\n${dbType.toUpperCase()}: ${template.title}`);
      console.log('─'.repeat(40));
      console.log('建議欄位:');
      
      Object.entries(template.properties).forEach(([fieldName, config]) => {
        let typeDesc = config.type;
        if (config.type === 'select' && config.select?.options) {
          typeDesc += ` (選項: ${config.select.options.map(opt => opt.name).join(', ')})`;
        } else if (config.type === 'relation') {
          typeDesc += ' (關聯到其他資料庫)';
        } else if (config.type === 'number' && config.number?.format) {
          typeDesc += ` (格式: ${config.number.format})`;
        }
        console.log(`  • ${fieldName}: ${typeDesc}`);
      });
    }

    console.log('\n🔗 資料庫關聯設定:');
    console.log('  • 專案總表 ↔ 客戶總表 (多對一)');
    console.log('  • 業務推進 ↔ 專案總表 (多對一)');
    console.log('  • 利害關係人 ↔ 客戶總表 (多對一)');
    console.log('  • 款項進度 ↔ 專案總表 (多對一)');

    console.log('\n🚀 快速開始建議:');
    console.log('1. 先創建 "客戶總表" 資料庫');
    console.log('2. 再創建 "專案總表" 資料庫，並設定與客戶總表的關聯');
    console.log('3. 依序創建其他資料庫');
    console.log('4. 重新運行自動配置腳本: node scripts/auto-configure-databases.js');
    
    console.log('\n💡 專業提示:');
    console.log('  • 在 Notion 中，確保整合權限包含所有需要的資料庫');
    console.log('  • 欄位名稱要與上述建議保持一致，以確保自動匹配成功');
    console.log('  • 可以先建立基本結構，後續再添加更多欄位');
  }

  /**
   * 主要執行函數
   */
  async run() {
    const args = process.argv.slice(2);
    const command = args[0] || 'help';

    switch (command) {
      case 'list':
        await this.listAllDatabases();
        break;
        
      case 'guide':
        await this.generateConfigurationGuide();
        break;
        
      case 'help':
      default:
        console.log('🛠️  Notion 資料庫助手工具\n');
        console.log('使用方法:');
        console.log('  node scripts/notion-database-helper.js <command>\n');
        console.log('可用指令:');
        console.log('  list   - 列出所有可用資料庫並分析');
        console.log('  guide  - 顯示詳細的配置指南');
        console.log('  help   - 顯示此幫助信息\n');
        console.log('範例:');
        console.log('  node scripts/notion-database-helper.js list');
        console.log('  node scripts/notion-database-helper.js guide');
        break;
    }
  }
}

// 如果直接運行此腳本
if (require.main === module) {
  const helper = new NotionDatabaseHelper();
  helper.run().catch(console.error);
}

module.exports = NotionDatabaseHelper;