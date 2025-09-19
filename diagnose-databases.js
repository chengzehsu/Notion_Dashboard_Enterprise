require('dotenv').config({ path: '.env.local' });

async function diagnoseDatabases() {
  console.log('🔍 診斷 Notion 資料庫結構和數據...\n');

  const databases = {
    'PROJECTS': process.env.NEXT_PUBLIC_NOTION_PROJECTS_DB_ID,
    'ACCOUNTS': process.env.NEXT_PUBLIC_NOTION_ACCOUNTS_DB_ID,
    'ACTIVITIES': process.env.NEXT_PUBLIC_NOTION_ACTIVITIES_DB_ID,
    'CONTACTS': process.env.NEXT_PUBLIC_NOTION_CONTACTS_DB_ID,
    'PAYMENTS': process.env.NEXT_PUBLIC_NOTION_PAYMENTS_DB_ID
  };

  for (const [name, id] of Object.entries(databases)) {
    console.log(`📋 ${name} (${id})`);
    
    try {
      // 獲取資料庫結構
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
          const firstRecord = data.results[0];
          const properties = Object.keys(firstRecord.properties || {});
          console.log(`   🏷️  可用欄位 (${properties.length}個):`);
          
          // 顯示前 10 個欄位和其類型
          properties.slice(0, 10).forEach(prop => {
            const propData = firstRecord.properties[prop];
            const value = typeof propData === 'object' && propData !== null ? 
              (Array.isArray(propData) ? `Array[${propData.length}]` : 'Object') : 
              typeof propData;
            console.log(`     - ${prop}: ${value}`);
          });
          
          if (properties.length > 10) {
            console.log(`     ... 還有 ${properties.length - 10} 個欄位`);
          }
        } else {
          console.log('   ⚠️  資料庫為空，無法檢查欄位結構');
        }
      } else {
        const errorData = await response.json();
        console.log(`   ❌ 連線失敗: ${errorData.error || response.status}`);
        console.log(`   📝 詳細錯誤: ${errorData.details || '無詳細資訊'}`);
      }
    } catch (error) {
      console.log(`   ❌ 測試失敗: ${error.message}`);
    }
    console.log('');
  }
  
  console.log('🎯 診斷建議:');
  console.log('1. 檢查 Notion Integration 是否有存取所有資料庫的權限');
  console.log('2. 確認資料庫中有資料且欄位名稱符合程式碼期望');
  console.log('3. 確認網路連線和 Notion API 可用性');
  console.log('4. 檢查 .env.local 中的資料庫 ID 是否正確');
}

diagnoseDatabases().catch(console.error);