/**
 * 除錯資料載入問題的簡單測試腳本
 */

// 載入環境變數
require('dotenv').config({ path: '.env.local' });

// 使用 Notion Client 直接測試
const { Client } = require('@notionhq/client');

const notion = new Client({
  auth: process.env.NOTION_TOKEN,
});

const databaseIds = {
  projects: process.env.NEXT_PUBLIC_NOTION_PROJECTS_DB_ID,
  accounts: process.env.NEXT_PUBLIC_NOTION_ACCOUNTS_DB_ID,
  activities: process.env.NEXT_PUBLIC_NOTION_ACTIVITIES_DB_ID,
  contacts: process.env.NEXT_PUBLIC_NOTION_CONTACTS_DB_ID,
  payments: process.env.NEXT_PUBLIC_NOTION_PAYMENTS_DB_ID,
};

async function debugDataLoading() {
  console.log('🔍 除錯資料載入問題...\n');

  console.log('環境變數檢查:');
  console.log('NOTION_TOKEN:', process.env.NOTION_TOKEN ? '✅ 已設定' : '❌ 未設定');
  
  Object.entries(databaseIds).forEach(([name, id]) => {
    console.log(`${name}:`, id ? '✅ 已設定' : '❌ 未設定');
  });

  console.log('\n測試資料庫連接...');
  
  try {
    // 測試最容易的資料庫 - accounts (匹配度 50%)
    console.log('\n📊 測試 Accounts 資料庫...');
    
    const accountsResponse = await notion.databases.query({
      database_id: databaseIds.accounts,
      page_size: 2
    });
    
    console.log(`✅ 成功載入 ${accountsResponse.results.length} 筆帳戶資料`);
    
    if (accountsResponse.results.length > 0) {
      const firstAccount = accountsResponse.results[0];
      console.log('\n原始資料結構:');
      console.log('- ID:', firstAccount.id);
      console.log('- 建立時間:', firstAccount.created_time);
      
      console.log('\n欄位資料:');
      Object.keys(firstAccount.properties).forEach(propName => {
        const prop = firstAccount.properties[propName];
        let value = '';
        
        switch (prop.type) {
          case 'title':
            value = prop.title[0]?.plain_text || '';
            break;
          case 'select':
            value = prop.select?.name || 'null';
            break;
          case 'number':
            value = prop.number || 'null';
            break;
          case 'rollup':
            value = `[rollup: ${prop.rollup?.type}]`;
            break;
          default:
            value = `[${prop.type}]`;
        }
        
        console.log(`   "${propName}" (${prop.type}): ${value}`);
      });
    }

    // 測試 Contacts 資料庫 (匹配度最高 62.5%)
    console.log('\n📞 測試 Contacts 資料庫...');
    
    const contactsResponse = await notion.databases.query({
      database_id: databaseIds.contacts,
      page_size: 1
    });
    
    console.log(`✅ 成功載入 ${contactsResponse.results.length} 筆聯絡人資料`);
    
    if (contactsResponse.results.length > 0) {
      const firstContact = contactsResponse.results[0];
      console.log('\n聯絡人原始欄位:');
      Object.keys(firstContact.properties).forEach(propName => {
        const prop = firstContact.properties[propName];
        console.log(`   "${propName}" (${prop.type})`);
      });
    }

  } catch (error) {
    console.error('❌ 資料載入失敗:', error.message);
    
    if (error.code === 'unauthorized') {
      console.error('🔑 Notion API Token 無效或權限不足');
    } else if (error.code === 'object_not_found') {
      console.error('🗃️ 資料庫 ID 無效或無權存取');
    } else {
      console.error('詳細錯誤:', error);
    }
  }
  
  console.log('\n🔗 測試 API 端點...');
  
  // 測試 Next.js API 路由
  try {
    const response = await fetch('http://localhost:3000/api/notion-proxy?db=accounts&limit=1', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ API 端點回應正常');
      console.log('回應資料:', JSON.stringify(data, null, 2).substring(0, 200) + '...');
    } else {
      console.log('❌ API 端點回應錯誤:', response.status, response.statusText);
      const text = await response.text();
      console.log('錯誤內容:', text.substring(0, 200));
    }
  } catch (apiError) {
    console.log('❌ API 請求失敗:', apiError.message);
  }
}

// 執行除錯
debugDataLoading()
  .then(() => {
    console.log('\n✅ 除錯完成');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n💥 除錯失敗:', error);
    process.exit(1);
  });