require('dotenv').config({ path: '.env.local' });

const { NotionService } = require('./src/lib/notion-client.ts');

async function testAllDatabases() {
  console.log('🧪 開始測試所有已配置的資料庫連接性...\n');
  
  const databases = {
    '專案任務': process.env.NEXT_PUBLIC_NOTION_PROJECTS_DB_ID,
    '客戶總表': process.env.NEXT_PUBLIC_NOTION_ACCOUNTS_DB_ID,
    '專案進度': process.env.NEXT_PUBLIC_NOTION_ACTIVITIES_DB_ID,
    '利害關係人': process.env.NEXT_PUBLIC_NOTION_CONTACTS_DB_ID,
    '款項進度': process.env.NEXT_PUBLIC_NOTION_PAYMENTS_DB_ID,
    '任務': process.env.NEXT_PUBLIC_NOTION_TASKS_DB_ID
  };
  
  const results = {};
  let successful = 0;
  
  for (const [name, dbId] of Object.entries(databases)) {
    if (!dbId) {
      console.log(`❌ ${name}: 未配置資料庫 ID`);
      continue;
    }
    
    try {
      console.log(`🔍 測試 ${name} (${dbId.substring(0, 8)}...)...`);
      const response = await NotionService.getInstance().queryDatabase(dbId, { page_size: 5 });
      
      results[name] = {
        id: dbId,
        success: true,
        recordCount: response.results.length,
        hasMore: response.has_more,
        properties: response.results[0] ? Object.keys(response.results[0].properties) : []
      };
      
      console.log(`✅ ${name}: 成功連接，找到 ${response.results.length} 筆資料${response.has_more ? ' (還有更多)' : ''}`);
      
      if (response.results[0]?.properties) {
        const props = Object.keys(response.results[0].properties).slice(0, 8);
        const moreProps = Object.keys(response.results[0].properties).length > 8 ? '...' : '';
        console.log(`   主要欄位: ${props.join(', ')}${moreProps}`);
      }
      console.log('');
      successful++;
      
    } catch (error) {
      results[name] = {
        id: dbId,
        success: false,
        error: error.message
      };
      console.log(`❌ ${name}: 連接失敗 - ${error.message}`);
      console.log('');
    }
  }
  
  console.log('📊 測試結果摘要:');
  console.log('========================');
  
  const total = Object.keys(databases).filter(key => databases[key]).length;
  
  console.log(`✅ 成功: ${successful}/${total} 個資料庫`);
  console.log(`❌ 失敗: ${total - successful}/${total} 個資料庫`);
  
  if (successful === total) {
    console.log('\n🎉 所有資料庫連接測試成功！系統完全正常運作。');
  }
  
  // 詳細結果
  console.log('\n📋 詳細配置結果:');
  console.log('========================');
  Object.entries(results).forEach(([name, result]) => {
    if (result.success) {
      console.log(`✅ ${name}: ${result.recordCount} 筆資料，${result.properties.length} 個欄位`);
    } else {
      console.log(`❌ ${name}: ${result.error}`);
    }
  });
  
  return results;
}

testAllDatabases().catch(console.error);