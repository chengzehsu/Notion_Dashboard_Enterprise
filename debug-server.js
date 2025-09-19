const express = require('express');
const next = require('next');
const { createServer } = require('http');

const dev = process.env.NODE_ENV !== 'production';
const hostname = '127.0.0.1';
const port = 3000;

// 創建 Next.js 應用
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

async function startServer() {
  try {
    console.log('🔧 準備 Next.js 應用...');
    await app.prepare();
    
    console.log('🚀 創建 HTTP 服務器...');
    const server = createServer(async (req, res) => {
      try {
        // 處理所有請求
        await handle(req, res);
      } catch (err) {
        console.error('Request error:', err);
        res.statusCode = 500;
        res.end('Internal Server Error');
      }
    });

    // 監聽端口
    server.listen(port, hostname, () => {
      console.log(`✅ 服務器成功啟動！`);
      console.log(`🌐 訪問網址: http://${hostname}:${port}`);
      console.log(`📊 業務儀表板已就緒！`);
    });

    server.on('error', (err) => {
      console.error('❌ 服務器錯誤:', err);
      if (err.code === 'EADDRINUSE') {
        console.error(`端口 ${port} 被佔用，請嘗試其他端口`);
      }
      process.exit(1);
    });

  } catch (error) {
    console.error('❌ 啟動失敗:', error);
    process.exit(1);
  }
}

// 優雅關閉
process.on('SIGINT', () => {
  console.log('\n🛑 正在關閉服務器...');
  process.exit(0);
});

startServer();