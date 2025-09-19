#!/usr/bin/env node

const { spawn } = require('child_process');
const net = require('net');

// 檢查端口是否可用
function checkPort(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(port, () => {
      server.once('close', () => resolve(true));
      server.close();
    });
    server.on('error', () => resolve(false));
  });
}

// 找到可用端口
async function findAvailablePort(startPort = 3000) {
  for (let port = startPort; port < startPort + 100; port++) {
    if (await checkPort(port)) {
      return port;
    }
  }
  throw new Error('無法找到可用端口');
}

// 啟動 Next.js 開發服務器
async function startServer() {
  try {
    console.log('🔍 正在尋找可用端口...');
    const port = await findAvailablePort(3000);
    
    console.log(`🚀 在端口 ${port} 啟動 Next.js 開發服務器...`);
    
    const server = spawn('npm', ['run', 'dev', '--', '--port', port.toString(), '--hostname', '0.0.0.0'], {
      stdio: 'inherit',
      env: { ...process.env, PORT: port.toString() }
    });

    server.on('error', (error) => {
      console.error('❌ 服務器啟動失敗:', error);
      process.exit(1);
    });

    server.on('close', (code) => {
      console.log(`🛑 服務器已停止，退出代碼: ${code}`);
    });

    // 優雅關閉
    process.on('SIGINT', () => {
      console.log('\n🛑 正在關閉服務器...');
      server.kill('SIGINT');
    });

    process.on('SIGTERM', () => {
      console.log('\n🛑 正在關閉服務器...');
      server.kill('SIGTERM');
    });

    // 延遲 3 秒後顯示訪問信息
    setTimeout(() => {
      console.log('\n✅ 服務器已啟動！');
      console.log(`🌐 本地訪問: http://localhost:${port}`);
      console.log(`🌐 網絡訪問: http://0.0.0.0:${port}`);
      console.log('\n🎯 請在瀏覽器中打開上述網址訪問您的業務儀表板');
    }, 3000);

  } catch (error) {
    console.error('❌ 啟動失敗:', error);
    process.exit(1);
  }
}

startServer();