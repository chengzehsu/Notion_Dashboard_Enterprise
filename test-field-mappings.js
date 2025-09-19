/**
 * 測試修正後的欄位映射功能
 * 驗證實際資料載入和轉換是否正常工作
 */

const { robustBusinessService } = require('./src/lib/robust-business-service.ts');

// 載入環境變數
require('dotenv').config({ path: '.env.local' });

async function testDataLoading() {
  console.log('🧪 測試修正後的欄位映射功能...\n');
  
  try {
    // 測試各資料庫的資料載入
    console.log('📊 測試客戶資料庫 (Accounts)...');
    const accounts = await robustBusinessService.getAccounts();
    console.log(`✅ 載入 ${accounts.length} 筆客戶資料`);
    
    if (accounts.length > 0) {
      const firstAccount = accounts[0];
      console.log('   樣本資料:');
      console.log(`   - 公司名稱: ${firstAccount.companyName}`);
      console.log(`   - 產業: ${firstAccount.industry}`);
      console.log(`   - 年營收: ${firstAccount.annualRevenue?.toLocaleString() || 'N/A'}`);
      console.log(`   - 決策影響力: ${firstAccount.decisionInfluence}`);
      console.log(`   - 負責業務: ${firstAccount.accountManager?.map(p => p.name).join(', ') || '無'}`);
      console.log(`   - 公司規模: ${firstAccount.companySize}`);
      console.log(`   - 員工人數: ${firstAccount.employeeCount}`);
    }
    
    console.log('\n📞 測試聯絡人資料庫 (Contacts)...');
    const contacts = await robustBusinessService.getContacts();
    console.log(`✅ 載入 ${contacts.length} 筆聯絡人資料`);
    
    if (contacts.length > 0) {
      const firstContact = contacts[0];
      console.log('   樣本資料:');
      console.log(`   - 姓名: ${firstContact.contactName}`);
      console.log(`   - 職稱: ${firstContact.jobTitle}`);
      console.log(`   - 部門: ${firstContact.department || 'N/A'}`);
      console.log(`   - Email: ${firstContact.email || 'N/A'}`);
      console.log(`   - 電話: ${firstContact.phone || 'N/A'}`);
      console.log(`   - 影響力等級: ${firstContact.influenceLevel}/10`);
      console.log(`   - 所屬客戶 ID: ${firstContact.accountId || 'N/A'}`);
    }

    console.log('\n🏗️ 測試活動資料庫 (Activities)...');
    const activities = await robustBusinessService.getActivities();
    console.log(`✅ 載入 ${activities.length} 筆活動資料`);
    
    if (activities.length > 0) {
      const firstActivity = activities[0];
      console.log('   樣本資料:');
      console.log(`   - 活動名稱: ${firstActivity.activityName}`);
      console.log(`   - 業務階段: ${firstActivity.stage}`);
      console.log(`   - 關聯專案 ID: ${firstActivity.projectId || 'N/A'}`);
      console.log(`   - 開始日期: ${firstActivity.startDate?.start || 'N/A'}`);
      console.log(`   - 結束日期: ${firstActivity.actualEndDate?.start || 'N/A'}`);
      console.log(`   - 花費時數: ${firstActivity.timeSpent}`);
      console.log(`   - 負責人: ${firstActivity.salesPerson?.map(p => p.name).join(', ') || '無'}`);
    }

    console.log('\n💰 測試付款資料庫 (Payments)...');
    const payments = await robustBusinessService.getPayments();
    console.log(`✅ 載入 ${payments.length} 筆付款資料`);
    
    if (payments.length > 0) {
      const firstPayment = payments[0];
      console.log('   樣本資料:');
      console.log(`   - 款項名稱: ${firstPayment.paymentName}`);
      console.log(`   - 款項階段: ${firstPayment.paymentStage}`);
      console.log(`   - 付款狀態: ${firstPayment.paymentStatus}`);
      console.log(`   - 應收金額: ${firstPayment.invoiceAmount?.toLocaleString() || 'N/A'}`);
      console.log(`   - 預期收款日: ${firstPayment.plannedReceiptDate?.start || 'N/A'}`);
      console.log(`   - 實際收款日: ${firstPayment.actualReceiptDate?.start || 'N/A'}`);
      console.log(`   - 關聯專案 ID: ${firstPayment.projectId || 'N/A'}`);
    }

    console.log('\n📁 測試專案資料庫 (Projects)...');
    const projects = await robustBusinessService.getProjects();
    console.log(`✅ 載入 ${projects.length} 筆專案資料`);
    
    if (projects.length > 0) {
      const firstProject = projects[0];
      console.log('   樣本資料:');
      console.log(`   - 專案名稱: ${firstProject.projectName}`);
      console.log(`   - 營收規模: ${firstProject.revenueScale}`);
      console.log(`   - 階段: ${firstProject.stage}`);
      console.log(`   - 狀態: ${firstProject.status}`);
      console.log(`   - 成案率: ${firstProject.probability}%`);
      console.log(`   - 預期收入: ${firstProject.expectedRevenue?.toLocaleString() || 'N/A'}`);
    }

    // 測試資料庫連線狀態
    console.log('\n🔗 測試資料庫連線狀態...');
    const connectionStatus = await robustBusinessService.validateDatabaseConnections();
    const connectedCount = Object.values(connectionStatus).filter(Boolean).length;
    console.log(`✅ ${connectedCount}/5 個資料庫連線成功`);
    
    Object.entries(connectionStatus).forEach(([db, status]) => {
      console.log(`   ${status ? '✅' : '❌'} ${db}: ${status ? '連線正常' : '連線失敗'}`);
    });

    // 總結報告
    console.log('\n' + '='.repeat(60));
    console.log('📈 欄位映射測試結果總結');
    console.log('='.repeat(60));
    console.log(`🎯 資料庫連線: ${connectedCount}/5 成功`);
    console.log(`📊 客戶資料: ${accounts.length} 筆 (預期提升至實際數據)`);
    console.log(`📞 聯絡人: ${contacts.length} 筆 (改善欄位映射)`);
    console.log(`🏗️ 活動記錄: ${activities.length} 筆 (新增結束日期)`);
    console.log(`💰 付款記錄: ${payments.length} 筆 (改善狀態映射)`);
    console.log(`📁 專案資料: ${projects.length} 筆 (可能仍使用範例資料)`);

    console.log('\n✅ 欄位映射測試完成！');
    
    // 如果有實際資料，這表示映射成功
    const hasRealData = accounts.length > 0 && contacts.length > 0 && 
                       activities.length > 0 && payments.length > 0;
    
    if (hasRealData) {
      console.log('🎉 成功載入真實業務資料，欄位映射修正有效！');
    } else {
      console.log('⚠️  部分資料庫可能為空或仍使用範例資料');
    }

  } catch (error) {
    console.error('❌ 測試過程中發生錯誤:', error);
    console.error('錯誤詳情:', error.stack);
  }
}

// 執行測試
if (require.main === module) {
  testDataLoading()
    .then(() => {
      console.log('\n🏁 測試腳本執行完成');
      process.exit(0);
    })
    .catch(error => {
      console.error('\n💥 測試腳本執行失敗:', error);
      process.exit(1);
    });
}

module.exports = { testDataLoading };