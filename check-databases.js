require('dotenv').config({ path: '.env.local' });

async function checkDatabasesViaAPI() {
  const databases = {
    'PROJECTS': process.env.NEXT_PUBLIC_NOTION_PROJECTS_DB_ID,
    'ACCOUNTS': process.env.NEXT_PUBLIC_NOTION_ACCOUNTS_DB_ID,
    'ACTIVITIES': process.env.NEXT_PUBLIC_NOTION_ACTIVITIES_DB_ID,
    'CONTACTS': process.env.NEXT_PUBLIC_NOTION_CONTACTS_DB_ID,
    'PAYMENTS': process.env.NEXT_PUBLIC_NOTION_PAYMENTS_DB_ID
  };

  console.log('檢查企業級資料庫結構和權限...\n');
  
  for (const [name, id] of Object.entries(databases)) {
    if (!id) {
      console.log(`❌ ${name}: 資料庫 ID 未設定`);
      continue;
    }
    
    console.log(`📋 ${name}:`);
    console.log(`   資料庫 ID: ${id}`);
    
    // 測試基本連線和資料讀取
    try {
      const response = await fetch('http://localhost:3000/api/notion-proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          database_id: id,
          query: { page_size: 2 }
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log(`   ✅ 連線成功`);
        console.log(`   📊 資料筆數: ${data.results?.length || 0}`);
        
        if (data.results && data.results.length > 0) {
          const properties = Object.keys(data.results[0].properties || {});
          console.log(`   🏷️  欄位列表: ${properties.slice(0, 8).join(', ')}`);
        }
      } else {
        const errorData = await response.json();
        console.log(`   ❌ 連線失敗: ${errorData.error || response.status}`);
      }
    } catch (error) {
      console.log(`   ❌ 測試失敗: ${error.message}`);
    }
    console.log('');
  }
}

async function checkOldDatabases() {
  console.log('\n檢查原有資料庫...\n');
  
  const oldDatabases = {
    'SALES': process.env.NEXT_PUBLIC_NOTION_SALES_DB_ID,
    'TASKS': process.env.NEXT_PUBLIC_NOTION_TASKS_DB_ID,
    'DEALS': process.env.NEXT_PUBLIC_NOTION_DEALS_DB_ID
  };
  
  for (const [name, id] of Object.entries(oldDatabases)) {
    if (!id || id.includes('#')) {
      console.log(`❌ ${name}: 資料庫 ID 未設定或被註解`);
      continue;
    }
    
    console.log(`📋 ${name}: 測試中...`);
    // 這裡可以加入類似的 API 測試邏輯
  }
}

async function testNotionConnection() {
  console.log('\n測試 Notion API 連線...\n');
  
  const testDatabaseId = process.env.NEXT_PUBLIC_NOTION_PROJECTS_DB_ID;
  if (!testDatabaseId) {
    console.log('❌ 無法測試：PROJECTS 資料庫 ID 未設定');
    return;
  }
  
  console.log('🔗 測試 Notion API 連線狀態...');
  console.log(`   Token: ${process.env.NOTION_TOKEN ? 'Set (' + process.env.NOTION_TOKEN.substring(0, 10) + '...)' : 'Not Set'}`);
  console.log(`   Target DB: ${testDatabaseId}`);
  console.log('');
}

async function main() {
  await testNotionConnection();
  await checkDatabasesViaAPI();
  await checkOldDatabases();
}

main().catch(console.error);