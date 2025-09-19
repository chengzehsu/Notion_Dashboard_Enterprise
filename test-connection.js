const http = require('http');

function testConnection(port = 3000) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: 'localhost',
      port: port,
      path: '/',
      method: 'GET',
      timeout: 5000
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          bodyLength: data.length,
          title: data.match(/<title>(.*?)<\/title>/)?.[1] || 'No title found'
        });
      });
    });

    req.on('error', reject);
    req.on('timeout', () => reject(new Error('Request timeout')));
    req.end();
  });
}

async function runTests() {
  console.log('🔍 開始連接測試...\n');
  
  try {
    // 測試主頁
    console.log('1️⃣ 測試主頁連接...');
    const homeResult = await testConnection(3000);
    console.log(`✅ 主頁連接成功！`);
    console.log(`   狀態碼: ${homeResult.statusCode}`);
    console.log(`   頁面標題: ${homeResult.title}`);
    console.log(`   響應大小: ${homeResult.bodyLength} bytes\n`);

    // 測試 API
    console.log('2️⃣ 測試 API 端點...');
    const apiReq = http.request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/health',
      method: 'GET'
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const result = JSON.parse(data);
        console.log(`✅ API 連接成功！`);
        console.log(`   狀態: ${result.status}`);
        console.log(`   訊息: ${result.message}`);
        console.log(`   時間戳: ${result.timestamp}\n`);
        
        console.log('🎉 所有測試通過！伺服器完全正常運行！');
        console.log('🌐 請在瀏覽器中打開: http://localhost:3000');
        process.exit(0);
      });
    });
    
    apiReq.on('error', (err) => {
      console.log(`❌ API 測試失敗: ${err.message}`);
      process.exit(1);
    });
    
    apiReq.end();

  } catch (error) {
    console.error(`❌ 連接測試失敗: ${error.message}`);
    console.log('請確認服務器是否正在運行...');
    process.exit(1);
  }
}

runTests();