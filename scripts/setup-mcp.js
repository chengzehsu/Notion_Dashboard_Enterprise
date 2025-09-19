#!/usr/bin/env node

/**
 * MCP 設定腳本
 * 自動檢查並安裝 MCP Notion 服務器
 */

const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

console.log('🚀 設定 MCP Notion 整合...\n')

// 檢查 Node.js 版本
const nodeVersion = process.version
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0])

if (majorVersion < 18) {
  console.error('❌ 需要 Node.js 18 或更高版本')
  console.error(`   當前版本: ${nodeVersion}`)
  process.exit(1)
}

console.log(`✅ Node.js 版本檢查通過: ${nodeVersion}`)

// 檢查環境變數
const envPath = path.join(process.cwd(), '.env.local')
const envExamplePath = path.join(process.cwd(), '.env.local.example')

if (!fs.existsSync(envPath)) {
  if (fs.existsSync(envExamplePath)) {
    console.log('📋 複製環境變數範本...')
    fs.copyFileSync(envExamplePath, envPath)
    console.log('✅ 已建立 .env.local 檔案')
    console.log('⚠️  請編輯 .env.local 檔案並填入你的 Notion API Token')
  } else {
    console.error('❌ 找不到 .env.local.example 檔案')
    process.exit(1)
  }
}

// 檢查 MCP Notion 套件
console.log('\n📦 檢查 MCP Notion 套件...')

try {
  // 檢查是否已安裝
  execSync('npm list @notionhq/notion-mcp-server', { stdio: 'pipe' })
  console.log('✅ MCP Notion 服務器已安裝')
} catch (error) {
  console.log('📥 安裝 MCP Notion 服務器...')
  try {
    execSync('npm install -g @notionhq/notion-mcp-server', { stdio: 'inherit' })
    console.log('✅ MCP Notion 服務器安裝完成')
  } catch (installError) {
    console.error('❌ MCP Notion 服務器安裝失敗')
    console.error('   請手動執行: npm install -g @notionhq/notion-mcp-server')
    process.exit(1)
  }
}

// 檢查 MCP 配置檔案
const mcpConfigPath = path.join(process.cwd(), 'mcp-server.json')
if (fs.existsSync(mcpConfigPath)) {
  console.log('✅ MCP 配置檔案已存在')
} else {
  console.log('⚠️  MCP 配置檔案不存在，請確認 mcp-server.json 檔案')
}

// 測試 MCP 連接
console.log('\n🔍 測試 MCP 連接...')

// 讀取環境變數
require('dotenv').config({ path: envPath })

if (!process.env.NOTION_TOKEN) {
  console.log('⚠️  未設定 NOTION_TOKEN 環境變數')
  console.log('   請編輯 .env.local 檔案並設定你的 Notion API Token')
} else {
  console.log('✅ Notion API Token 已設定')
  
  // 簡單測試 token 格式
  const token = process.env.NOTION_TOKEN
  if (token.startsWith('ntn_') || token.startsWith('secret_')) {
    console.log('✅ Token 格式正確')
  } else {
    console.log('⚠️  Token 格式可能不正確，請確認是 ntn_ 或 secret_ 開頭')
  }
}

// 檢查資料庫 ID
const requiredDbIds = [
  'NEXT_PUBLIC_NOTION_SALES_DB_ID',
  'NEXT_PUBLIC_NOTION_TASKS_DB_ID', 
  'NEXT_PUBLIC_NOTION_DEALS_DB_ID'
]

const missingDbIds = requiredDbIds.filter(id => !process.env[id])

if (missingDbIds.length > 0) {
  console.log('⚠️  缺少必要的資料庫 ID:')
  missingDbIds.forEach(id => console.log(`   - ${id}`))
  console.log('   請編輯 .env.local 檔案並設定你的 Notion 資料庫 ID')
} else {
  console.log('✅ 所有資料庫 ID 已設定')
}

console.log('\n🎉 MCP 設定完成！')
console.log('\n下一步:')
console.log('1. 確認 .env.local 檔案中的設定正確')
console.log('2. 啟動開發服務器: npm run dev')
console.log('3. 訪問 /page-mcp 測試 MCP 功能')

console.log('\n📚 有用的指令:')
console.log('- 測試 MCP 健康狀態: curl http://localhost:3000/api/mcp-notion?action=health_check')
console.log('- 列出 MCP 資源: curl http://localhost:3000/api/mcp-notion?action=list_resources')
console.log('- 查看 MCP 狀態: 訪問儀表板右上角的狀態指示器')

console.log('\n如需協助，請參考 README.md 或 DEPLOYMENT_GUIDE.md 📖')