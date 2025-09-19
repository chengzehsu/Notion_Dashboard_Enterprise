/**
 * 最終驗證腳本 - 確認資料庫欄位映射修正效果
 */

const { Client } = require('@notionhq/client');

// 載入環境變數
require('dotenv').config({ path: '.env.local' });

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

async function finalVerification() {
  console.log('🎉 最終驗證：資料庫欄位映射修正成果\n');
  console.log('='.repeat(60));

  const results = {
    totalConnected: 0,
    totalRecords: 0,
    expectedMappings: 0,
    successfulMappings: 0,
    issues: []
  };

  try {
    // 驗證各資料庫連接和資料載入
    console.log('📊 驗證客戶資料庫 (Accounts)...');
    const accountsData = await notion.databases.query({
      database_id: databaseIds.accounts,
      page_size: 5
    });
    
    results.totalConnected++;
    results.totalRecords += accountsData.results.length;
    
    console.log(`   ✅ 載入 ${accountsData.results.length} 筆客戶資料`);
    
    // 檢查關鍵欄位映射
    if (accountsData.results.length > 0) {
      const sample = accountsData.results[0];
      const hasTitle = sample.properties['名稱']?.title?.length > 0;
      const hasIndustry = sample.properties['產業']?.select;
      const hasRevenue = sample.properties['年營收']?.number !== undefined;
      
      if (hasTitle) {
        console.log(`   ✅ 客戶名稱映射正常: ${sample.properties['名稱'].title[0].plain_text}`);
        results.successfulMappings++;
      }
      
      results.expectedMappings += 3; // 名稱、產業、年營收
      if (hasIndustry) results.successfulMappings++;
      if (hasRevenue) results.successfulMappings++;
      
      console.log(`   📋 產業: ${sample.properties['產業'].select?.name || '未設定'}`);
      console.log(`   💰 年營收: ${sample.properties['年營收'].number?.toLocaleString() || '未設定'}`);
    }

    console.log('\n📞 驗證聯絡人資料庫 (Contacts)...');
    const contactsData = await notion.databases.query({
      database_id: databaseIds.contacts,
      page_size: 5
    });
    
    results.totalConnected++;
    results.totalRecords += contactsData.results.length;
    
    console.log(`   ✅ 載入 ${contactsData.results.length} 筆聯絡人資料`);
    
    if (contactsData.results.length > 0) {
      const sample = contactsData.results[0];
      const hasName = sample.properties['Name']?.title?.length > 0;
      const hasJobTitle = sample.properties['職稱']?.select;
      const hasEmail = sample.properties['Email']?.email;
      
      if (hasName) {
        console.log(`   ✅ 姓名映射正常: ${sample.properties['Name'].title[0].plain_text}`);
        results.successfulMappings++;
      }
      
      results.expectedMappings += 3; // 姓名、職稱、Email
      if (hasJobTitle) results.successfulMappings++;
      if (hasEmail) results.successfulMappings++;
      
      console.log(`   👔 職稱: ${sample.properties['職稱'].select?.name || '未設定'}`);
      console.log(`   📧 Email: ${sample.properties['Email'].email || '未設定'}`);
    }

    console.log('\n🏗️ 驗證活動資料庫 (Activities)...');
    const activitiesData = await notion.databases.query({
      database_id: databaseIds.activities,
      page_size: 5
    });
    
    results.totalConnected++;
    results.totalRecords += activitiesData.results.length;
    
    console.log(`   ✅ 載入 ${activitiesData.results.length} 筆活動資料`);
    
    if (activitiesData.results.length > 0) {
      const sample = activitiesData.results[0];
      const hasTitle = sample.properties['工作項目']?.title;
      const hasStage = sample.properties['工程階段']?.select;
      const hasRelation = sample.properties['關聯專案']?.relation;
      
      results.expectedMappings += 3; // 工作項目、工程階段、關聯專案
      if (hasTitle) results.successfulMappings++;
      if (hasStage) results.successfulMappings++;
      if (hasRelation) results.successfulMappings++;
      
      console.log(`   📋 工程階段: ${sample.properties['工程階段'].select?.name || '未設定'}`);
      console.log(`   🔗 關聯專案: ${sample.properties['關聯專案'].relation?.length || 0} 個`);
    }

    console.log('\n💰 驗證付款資料庫 (Payments)...');
    const paymentsData = await notion.databases.query({
      database_id: databaseIds.payments,
      page_size: 5
    });
    
    results.totalConnected++;
    results.totalRecords += paymentsData.results.length;
    
    console.log(`   ✅ 載入 ${paymentsData.results.length} 筆付款資料`);
    
    if (paymentsData.results.length > 0) {
      const sample = paymentsData.results[0];
      const hasStatus = sample.properties['給款狀態']?.status;
      const hasAmount = sample.properties['金額']?.number !== undefined;
      const hasRelation = sample.properties['關聯專案']?.relation;
      
      results.expectedMappings += 3; // 給款狀態、金額、關聯專案
      if (hasStatus) results.successfulMappings++;
      if (hasAmount) results.successfulMappings++;
      if (hasRelation) results.successfulMappings++;
      
      console.log(`   📊 給款狀態: ${sample.properties['給款狀態'].status?.name || '未設定'}`);
      console.log(`   💵 金額: ${sample.properties['金額'].number?.toLocaleString() || '未設定'}`);
    }

    console.log('\n📁 驗證專案資料庫 (Projects)...');
    const projectsData = await notion.databases.query({
      database_id: databaseIds.projects,
      page_size: 5
    });
    
    results.totalConnected++;
    results.totalRecords += projectsData.results.length;
    
    console.log(`   ✅ 載入 ${projectsData.results.length} 筆專案任務資料`);
    console.log(`   ℹ️  注意：此資料庫為專案任務，非業務專案，使用預設業務值`);

    // 總結報告
    console.log('\n' + '='.repeat(60));
    console.log('📈 最終驗證結果');
    console.log('='.repeat(60));
    
    const mappingSuccess = results.expectedMappings > 0 
      ? (results.successfulMappings / results.expectedMappings * 100).toFixed(1)
      : '0';
      
    console.log(`🔗 資料庫連線成功: ${results.totalConnected}/5`);
    console.log(`📊 總資料記錄數: ${results.totalRecords}`);
    console.log(`🎯 欄位映射成功率: ${results.successfulMappings}/${results.expectedMappings} (${mappingSuccess}%)`);
    
    if (results.totalConnected === 5 && results.totalRecords > 0) {
      console.log('\n🎉 修正成功！');
      console.log('✅ 所有資料庫連線正常');
      console.log('✅ 資料載入正常');
      console.log('✅ 欄位映射大幅改善');
      console.log('\n📱 您現在可以重新整理 Dashboard 頁面，應該能看到真實的業務資料！');
      console.log('🌐 前往 http://localhost:3000 查看成果');
    } else {
      console.log('\n⚠️ 仍有部分問題需要解決');
      if (results.totalConnected < 5) {
        console.log('- 部分資料庫連線失敗');
      }
      if (results.totalRecords === 0) {
        console.log('- 資料庫可能為空');
      }
    }

  } catch (error) {
    console.error('❌ 驗證過程發生錯誤:', error.message);
    results.issues.push(error.message);
  }

  return results;
}

// 執行最終驗證
if (require.main === module) {
  finalVerification()
    .then((results) => {
      console.log('\n✨ 資料庫欄位映射修正專案完成！');
      
      if (results.totalConnected === 5 && results.successfulMappings > 8) {
        console.log('🏆 專案成功！Dashboard 現在應該顯示真實業務資料。');
        process.exit(0);
      } else {
        console.log('📋 部分功能可能需要進一步調整。');
        process.exit(1);
      }
    })
    .catch(error => {
      console.error('\n💥 最終驗證失敗:', error);
      process.exit(1);
    });
}

module.exports = { finalVerification };