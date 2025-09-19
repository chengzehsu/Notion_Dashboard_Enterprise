/**
 * 資料庫欄位診斷腳本
 * 分析實際 Notion 資料庫欄位結構與程式碼期望的差異
 */

const { Client } = require('@notionhq/client');
const fs = require('fs').promises;

// Notion 客戶端將在載入環境變數後初始化
let notion;

// 在載入環境變數之前先定義變數（將在腳本執行時重新賦值）
let databaseIds = {};

function initializeDatabaseIds() {
  // 初始化 Notion 客戶端
  notion = new Client({
    auth: process.env.NOTION_TOKEN,
  });

  // 初始化資料庫 ID
  databaseIds = {
    projects: process.env.NEXT_PUBLIC_NOTION_PROJECTS_DB_ID,
    accounts: process.env.NEXT_PUBLIC_NOTION_ACCOUNTS_DB_ID,
    activities: process.env.NEXT_PUBLIC_NOTION_ACTIVITIES_DB_ID,
    contacts: process.env.NEXT_PUBLIC_NOTION_CONTACTS_DB_ID,
    payments: process.env.NEXT_PUBLIC_NOTION_PAYMENTS_DB_ID,
  };
}

// 程式碼期望的欄位名稱
const expectedFields = {
  projects: [
    '專案名稱', '客戶', '營收規模', '成案率', '實際收入', 
    '來源', '責任業務', '專案經理', '延續潛力'
  ],
  accounts: [
    '客戶名稱', '產業', '年營收', '员工人數', '決策影響力', 
    '主要聯繫人', '關係層級', '負責業務'
  ],
  activities: [
    '業務階段', '關聯專案', '開始日期', '實際結束日期', 
    '花費時數', '負責人', '活動結果'
  ],
  contacts: [
    '姓名', '所屬客戶', '職稱', '部門', 'Email', '電話',
    '決策影響力', '決策權限'
  ],
  payments: [
    '關聯專案', '款項階段', '應收金額', '實收金額',
    '預期收款日', '實際收款日', '收款風險'
  ]
};

async function analyzeDatabaseSchema(databaseId, databaseName) {
  try {
    console.log(`\n=== 分析 ${databaseName} 資料庫 ===`);
    console.log(`資料庫 ID: ${databaseId}`);

    if (!databaseId) {
      console.log(`❌ ${databaseName} 資料庫 ID 未設定`);
      return null;
    }

    // 獲取資料庫資訊
    const database = await notion.databases.retrieve({ 
      database_id: databaseId 
    });

    console.log(`✅ 成功連接到 ${databaseName} 資料庫`);
    console.log(`資料庫標題: ${database.title[0]?.plain_text || '無標題'}`);

    // 分析欄位結構
    const properties = database.properties;
    const actualFields = Object.keys(properties);
    
    console.log(`\n📋 實際欄位 (共 ${actualFields.length} 個):`);
    actualFields.forEach((field, index) => {
      const property = properties[field];
      console.log(`${index + 1}. "${field}" (${property.type})`);
    });

    // 獲取幾筆樣本資料
    const response = await notion.databases.query({
      database_id: databaseId,
      page_size: 3
    });

    console.log(`\n📊 資料庫記錄數量: ${response.results.length}`);

    if (response.results.length > 0) {
      console.log(`\n🔍 第一筆資料樣本:`);
      const firstRecord = response.results[0];
      
      Object.keys(firstRecord.properties).forEach(propName => {
        const prop = firstRecord.properties[propName];
        let value = '';
        
        switch (prop.type) {
          case 'title':
            value = prop.title[0]?.plain_text || '';
            break;
          case 'rich_text':
            value = prop.rich_text[0]?.plain_text || '';
            break;
          case 'select':
            value = prop.select?.name || '';
            break;
          case 'multi_select':
            value = prop.multi_select.map(s => s.name).join(', ');
            break;
          case 'number':
            value = prop.number || '';
            break;
          case 'date':
            value = prop.date?.start || '';
            break;
          case 'people':
            value = prop.people.map(p => p.name).join(', ');
            break;
          case 'relation':
            value = `[關聯 ${prop.relation.length} 筆]`;
            break;
          default:
            value = `[${prop.type}]`;
        }
        
        console.log(`  "${propName}": ${value}`);
      });
    }

    // 比較期望欄位
    const expected = expectedFields[databaseName] || [];
    console.log(`\n🎯 程式碼期望欄位:`);
    expected.forEach((field, index) => {
      const exists = actualFields.includes(field);
      console.log(`${index + 1}. "${field}" ${exists ? '✅' : '❌'}`);
    });

    console.log(`\n📈 匹配度: ${expected.filter(f => actualFields.includes(f)).length}/${expected.length} (${(expected.filter(f => actualFields.includes(f)).length / expected.length * 100).toFixed(1)}%)`);

    return {
      databaseName,
      databaseId,
      connected: true,
      recordCount: response.results.length,
      actualFields,
      expectedFields: expected,
      matchingFields: expected.filter(f => actualFields.includes(f)),
      missingFields: expected.filter(f => !actualFields.includes(f)),
      extraFields: actualFields.filter(f => !expected.includes(f)),
      matchPercentage: expected.length > 0 ? (expected.filter(f => actualFields.includes(f)).length / expected.length * 100) : 0,
      sampleData: response.results.length > 0 ? response.results[0] : null
    };

  } catch (error) {
    console.log(`❌ ${databaseName} 資料庫連接失敗:`, error.message);
    return {
      databaseName,
      databaseId,
      connected: false,
      error: error.message
    };
  }
}

async function generateDiagnosticReport() {
  console.log('🔍 開始診斷 Notion 資料庫欄位結構...\n');
  
  const results = {};
  
  for (const [dbName, dbId] of Object.entries(databaseIds)) {
    results[dbName] = await analyzeDatabaseSchema(dbId, dbName);
  }

  // 生成總結報告
  console.log('\n' + '='.repeat(80));
  console.log('📊 診斷總結報告');
  console.log('='.repeat(80));

  let totalConnected = 0;
  let totalMatchPercentage = 0;
  let validDatabases = 0;

  Object.values(results).forEach(result => {
    if (result && result.connected) {
      totalConnected++;
      if (result.matchPercentage !== undefined) {
        totalMatchPercentage += result.matchPercentage;
        validDatabases++;
      }
    }
  });

  console.log(`\n🔗 資料庫連接狀態: ${totalConnected}/5 個資料庫成功連接`);
  if (validDatabases > 0) {
    console.log(`📋 平均欄位匹配度: ${(totalMatchPercentage / validDatabases).toFixed(1)}%`);
  }

  console.log('\n🚨 需要修正的欄位映射:');
  Object.values(results).forEach(result => {
    if (result && result.connected && result.missingFields && result.missingFields.length > 0) {
      console.log(`\n${result.databaseName}:`);
      result.missingFields.forEach(field => {
        console.log(`  ❌ 缺少: "${field}"`);
      });
      if (result.extraFields && result.extraFields.length > 0) {
        console.log(`  可用欄位:`);
        result.extraFields.slice(0, 5).forEach(field => {
          console.log(`    - "${field}"`);
        });
      }
    }
  });

  // 保存診斷結果到文件
  const reportData = {
    timestamp: new Date().toISOString(),
    summary: {
      connectedDatabases: totalConnected,
      totalDatabases: 5,
      averageMatchPercentage: validDatabases > 0 ? totalMatchPercentage / validDatabases : 0
    },
    databases: results
  };

  await fs.writeFile(
    'database-field-diagnosis.json', 
    JSON.stringify(reportData, null, 2)
  );

  console.log('\n💾 詳細診斷結果已保存到: database-field-diagnosis.json');
  console.log('\n🚀 下一步: 根據診斷結果修正 robust-business-service.ts 中的欄位映射');
  
  return results;
}

// 執行診斷
if (require.main === module) {
  // 載入環境變數
  require('dotenv').config({ path: '.env.local' });
  
  // 初始化資料庫 ID
  initializeDatabaseIds();
  
  // Debug: 檢查環境變數
  console.log('🔧 環境變數檢查:');
  console.log('NOTION_TOKEN:', process.env.NOTION_TOKEN ? '已設定' : '未設定');
  Object.entries(databaseIds).forEach(([name, id]) => {
    console.log(`${name}:`, id ? '已設定' : '未設定');
  });
  console.log('');
  
  generateDiagnosticReport()
    .then(() => {
      console.log('\n✅ 診斷完成');
      process.exit(0);
    })
    .catch(error => {
      console.error('\n❌ 診斷失敗:', error);
      process.exit(1);
    });
}

module.exports = { generateDiagnosticReport, analyzeDatabaseSchema };