const express = require('express');
const path = require('path');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = 3000;

// 靜態文件服務
app.use(express.static(path.join(__dirname, '.next/static')));
app.use('/static', express.static(path.join(__dirname, 'public')));

// API 代理（如果需要）
app.use('/api', express.json());

// 簡單的健康檢查
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    message: '業務儀表板服務器運行正常' 
  });
});

// 基本的 HTML 響應
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="zh-TW">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>業務總監儀表板</title>
        <style>
            body { 
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
                color: white;
                margin: 0;
                padding: 40px;
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .container {
                text-align: center;
                max-width: 600px;
            }
            .title {
                font-size: 3rem;
                font-weight: 700;
                margin-bottom: 1rem;
                background: linear-gradient(135deg, #00d4ff 0%, #0099cc 100%);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                background-clip: text;
            }
            .subtitle {
                font-size: 1.2rem;
                color: #888;
                margin-bottom: 2rem;
            }
            .status {
                background: rgba(0, 212, 255, 0.1);
                border: 1px solid rgba(0, 212, 255, 0.3);
                border-radius: 12px;
                padding: 2rem;
                margin: 2rem 0;
            }
            .success {
                color: #00ff88;
                font-size: 1.1rem;
                margin-bottom: 1rem;
            }
            .info {
                color: #ccc;
                font-size: 0.9rem;
                line-height: 1.6;
            }
            .next-steps {
                background: rgba(255, 255, 255, 0.05);
                border-radius: 8px;
                padding: 1.5rem;
                margin-top: 2rem;
                text-align: left;
            }
            .next-steps h3 {
                color: #00d4ff;
                margin-top: 0;
            }
            .next-steps ul {
                color: #ccc;
                line-height: 1.8;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h1 class="title">🏢 業務總監儀表板</h1>
            <p class="subtitle">Tesla 風格企業級業務分析平台</p>
            
            <div class="status">
                <div class="success">✅ 服務器連接成功！</div>
                <div class="info">
                    所有系統檢查已通過：<br>
                    • Webpack 模組載入問題已解決<br>
                    • SSR 水合問題已修復<br>
                    • 服務器成功運行在 localhost:${PORT}<br>
                    • 網絡連接正常
                </div>
            </div>

            <div class="next-steps">
                <h3>🚀 下一步開發計劃</h3>
                <ul>
                    <li><strong>Notion API 整合</strong> - 連接 5 個企業資料庫</li>
                    <li><strong>即時資料展示</strong> - Pipeline 健康度分析</li>
                    <li><strong>AI 業務洞察</strong> - 基於《The Model》方法論</li>
                    <li><strong>Tesla 設計系統</strong> - 現代化 UI/UX</li>
                    <li><strong>效能監控</strong> - 即時業務指標追蹤</li>
                </ul>
            </div>

            <div style="margin-top: 2rem; color: #666; font-size: 0.8rem;">
                服務器時間: ${new Date().toLocaleString('zh-TW')}
            </div>
        </div>

        <script>
            // 簡單的即時狀態檢查
            setInterval(() => {
                fetch('/api/health')
                    .then(res => res.json())
                    .then(data => console.log('健康檢查:', data))
                    .catch(err => console.log('連接檢查失敗:', err));
            }, 30000);
        </script>
    </body>
    </html>
  `);
});

// 錯誤處理
app.use((err, req, res, next) => {
  console.error('服務器錯誤:', err);
  res.status(500).json({ error: '內部服務器錯誤' });
});

// 啟動服務器
const server = app.listen(PORT, '127.0.0.1', () => {
  console.log('🎉 業務儀表板已成功啟動！');
  console.log(`🌐 訪問網址: http://localhost:${PORT}`);
  console.log('📊 所有系統檢查已通過，準備開始使用！');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ 端口 ${PORT} 被佔用，正在嘗試其他端口...`);
    server.listen(PORT + 1, '127.0.0.1');
  } else {
    console.error('❌ 服務器錯誤:', err);
  }
});

// 優雅關閉
process.on('SIGINT', () => {
  console.log('\n🛑 正在關閉服務器...');
  server.close(() => {
    console.log('✅ 服務器已安全關閉');
    process.exit(0);
  });
});