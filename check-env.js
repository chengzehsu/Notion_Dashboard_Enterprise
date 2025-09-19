require('dotenv').config({ path: '.env.local' });

console.log('=== 環境變數檢查 ===\n');

// 檢查 Notion Token
console.log('🔐 Notion API Token:');
if (process.env.NOTION_TOKEN) {
  console.log(`   ✅ 已設定 (${process.env.NOTION_TOKEN.substring(0, 10)}...)`);
} else {
  console.log('   ❌ 未設定');
}
console.log('');

// 檢查企業級資料庫
console.log('🏢 企業級資料庫 IDs:');
const enterpriseDBs = {
  'PROJECTS (專案總表)': process.env.NEXT_PUBLIC_NOTION_PROJECTS_DB_ID,
  'ACCOUNTS (客戶總表)': process.env.NEXT_PUBLIC_NOTION_ACCOUNTS_DB_ID,
  'ACTIVITIES (業務推進)': process.env.NEXT_PUBLIC_NOTION_ACTIVITIES_DB_ID,
  'CONTACTS (利害關係人)': process.env.NEXT_PUBLIC_NOTION_CONTACTS_DB_ID,
  'PAYMENTS (款項進度)': process.env.NEXT_PUBLIC_NOTION_PAYMENTS_DB_ID
};

for (const [name, id] of Object.entries(enterpriseDBs)) {
  if (id && !id.includes('#')) {
    console.log(`   ✅ ${name}: ${id}`);
  } else {
    console.log(`   ❌ ${name}: 未設定或被註解`);
  }
}
console.log('');

// 檢查原有資料庫
console.log('📊 原有資料庫 IDs:');
const legacyDBs = {
  'SALES (銷售)': process.env.NEXT_PUBLIC_NOTION_SALES_DB_ID,
  'TASKS (任務)': process.env.NEXT_PUBLIC_NOTION_TASKS_DB_ID,
  'DEALS (交易)': process.env.NEXT_PUBLIC_NOTION_DEALS_DB_ID
};

for (const [name, id] of Object.entries(legacyDBs)) {
  if (id && !id.includes('#')) {
    console.log(`   ✅ ${name}: ${id}`);
  } else {
    console.log(`   ❌ ${name}: 未設定或被註解`);
  }
}
console.log('');

// 總結
console.log('=== 總結 ===');
const enterpriseCount = Object.values(enterpriseDBs).filter(id => id && !id.includes('#')).length;
const legacyCount = Object.values(legacyDBs).filter(id => id && !id.includes('#')).length;

console.log(`企業級資料庫: ${enterpriseCount}/5 個已配置`);
console.log(`原有資料庫: ${legacyCount}/3 個已配置`);

if (enterpriseCount === 5) {
  console.log('✅ 企業級資料庫配置完整，可以使用新架構');
} else {
  console.log('⚠️ 企業級資料庫配置不完整');
}

if (legacyCount > 0) {
  console.log('✅ 有原有資料庫可以作為備用');
} else {
  console.log('⚠️ 原有資料庫未配置，需要尋找或設定');
}