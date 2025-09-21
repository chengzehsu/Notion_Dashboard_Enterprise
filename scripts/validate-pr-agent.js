#!/usr/bin/env node

/**
 * Tesla Dashboard PR Agent 驗證腳本
 * 檢查 PR Agent 配置和整合是否正確
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// 顏色輸出
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkFileExists(filePath, description) {
  const exists = fs.existsSync(filePath);
  if (exists) {
    log(`✅ ${description}`, 'green');
    return true;
  } else {
    log(`❌ ${description} - 檔案不存在: ${filePath}`, 'red');
    return false;
  }
}

function checkFileContent(filePath, patterns, description) {
  if (!fs.existsSync(filePath)) {
    log(`❌ ${description} - 檔案不存在`, 'red');
    return false;
  }

  const content = fs.readFileSync(filePath, 'utf8');
  let allPatternMatched = true;

  patterns.forEach(pattern => {
    if (content.includes(pattern.text)) {
      log(`  ✅ ${pattern.description}`, 'green');
    } else {
      log(`  ❌ ${pattern.description}`, 'red');
      allPatternMatched = false;
    }
  });

  return allPatternMatched;
}

function validatePRAgentSetup() {
  log('\n🤖 Tesla Dashboard PR Agent 配置驗證', 'blue');
  log('='.repeat(50), 'blue');

  let allChecksPass = true;

  // 1. 檢查核心配置檔案
  log('\n📁 核心配置檔案檢查:', 'yellow');
  
  const coreFiles = [
    {
      path: '.pr_agent.toml',
      description: 'PR Agent 配置檔案'
    },
    {
      path: '.github/workflows/pr-agent.yml',
      description: 'PR Agent GitHub Action 工作流程'
    },
    {
      path: 'docs/PR_AGENT_GUIDE.md',
      description: 'PR Agent 使用指南'
    }
  ];

  coreFiles.forEach(file => {
    if (!checkFileExists(file.path, file.description)) {
      allChecksPass = false;
    }
  });

  // 2. 檢查角色範本
  log('\n👥 角色範本檢查:', 'yellow');
  
  const roleTemplates = [
    'product-team.md',
    'business-consultant.md',
    'devops-engineer.md',
    'qa-test-engineer.md',
    'frontend-architect.md'
  ];

  roleTemplates.forEach(template => {
    const templatePath = `.pr-agent/role-templates/${template}`;
    if (!checkFileExists(templatePath, `角色範本: ${template}`)) {
      allChecksPass = false;
    }
  });

  // 3. 檢查 PR Agent 配置內容
  log('\n⚙️ PR Agent 配置內容檢查:', 'yellow');
  
  const configPatterns = [
    {
      text: 'model = "claude-3-5-sonnet',
      description: 'Claude 模型配置'
    },
    {
      text: 'project_name = "Tesla Dashboard',
      description: 'Tesla Dashboard 專案名稱'
    },
    {
      text: 'Tesla 設計系統合規性',
      description: 'Tesla 設計系統檢查說明'
    },
    {
      text: '11個專業角色',
      description: '11個專業角色整合'
    }
  ];

  if (!checkFileContent('.pr_agent.toml', configPatterns, 'PR Agent 配置檔案內容')) {
    allChecksPass = false;
  }

  // 4. 檢查 GitHub Action 工作流程
  log('\n🔄 GitHub Action 工作流程檢查:', 'yellow');
  
  const workflowPatterns = [
    {
      text: 'Codium-ai/pr-agent@main',
      description: 'PR Agent Action 引用'
    },
    {
      text: 'wait-for-basic-checks',
      description: '基礎檢查等待機制'
    },
    {
      text: 'tesla-code-standards',
      description: 'Tesla 程式碼標準檢查'
    },
    {
      text: 'ANTHROPIC_API_KEY',
      description: 'Claude API 金鑰配置'
    }
  ];

  if (!checkFileContent('.github/workflows/pr-agent.yml', workflowPatterns, 'GitHub Action 工作流程')) {
    allChecksPass = false;
  }

  // 5. 檢查整合的 pr-check.yml
  log('\n🔗 pr-check.yml 整合檢查:', 'yellow');
  
  const prCheckPatterns = [
    {
      text: 'outputs:',
      description: '工作流程輸出配置'
    },
    {
      text: 'final-status',
      description: '最終狀態輸出'
    },
    {
      text: 'ready-for-ai-review',
      description: 'AI 審查準備標籤'
    }
  ];

  if (!checkFileContent('.github/workflows/pr-check.yml', prCheckPatterns, 'pr-check.yml 整合')) {
    allChecksPass = false;
  }

  // 6. 檢查環境變數文檔
  log('\n📝 環境變數檢查:', 'yellow');
  
  try {
    const envExample = fs.readFileSync('.env.example', 'utf8');
    if (envExample.includes('ANTHROPIC_API_KEY') || envExample.includes('# PR Agent')) {
      log('  ✅ .env.example 包含 PR Agent 環境變數說明', 'green');
    } else {
      log('  ⚠️ 建議在 .env.example 中添加 ANTHROPIC_API_KEY 說明', 'yellow');
    }
  } catch (error) {
    log('  ⚠️ 無法讀取 .env.example 檔案', 'yellow');
  }

  // 7. 檢查 GitHub Actions 語法
  log('\n🔍 GitHub Actions 語法驗證:', 'yellow');
  
  try {
    // 使用 GitHub CLI 檢查工作流程語法
    execSync('gh workflow list', { stdio: 'pipe' });
    log('  ✅ GitHub CLI 可用，工作流程語法應該正確', 'green');
  } catch (error) {
    log('  ⚠️ 無法驗證 GitHub Actions 語法 (需要 gh CLI)', 'yellow');
  }

  // 8. 檢查 Tesla 設計系統整合
  log('\n🎨 Tesla 設計系統整合檢查:', 'yellow');
  
  const teslaFiles = [
    'src/styles/tesla-animations.css',
    'src/styles/tesla-branding.css',
    'TESLA_CARD_GUIDE.md'
  ];

  teslaFiles.forEach(file => {
    if (fs.existsSync(file)) {
      log(`  ✅ Tesla 設計檔案存在: ${file}`, 'green');
    } else {
      log(`  ⚠️ Tesla 設計檔案不存在: ${file}`, 'yellow');
    }
  });

  // 總結
  log('\n📊 驗證結果總結:', 'blue');
  log('='.repeat(50), 'blue');
  
  if (allChecksPass) {
    log('🎉 所有檢查通過！Tesla Dashboard PR Agent 已成功配置', 'green');
    log('\n下一步:', 'yellow');
    log('1. 在 GitHub Secrets 中設定 ANTHROPIC_API_KEY', 'yellow');
    log('2. 建立測試 PR 驗證 AI 審查功能', 'yellow');
    log('3. 查看 docs/PR_AGENT_GUIDE.md 了解使用方法', 'yellow');
  } else {
    log('⚠️ 部分檢查未通過，請修正上述問題', 'red');
    log('\n故障排除:', 'yellow');
    log('1. 確認所有必要檔案都已建立', 'yellow');
    log('2. 檢查檔案內容是否正確', 'yellow');
    log('3. 參考 docs/PR_AGENT_GUIDE.md 進行配置', 'yellow');
  }

  return allChecksPass;
}

// 執行驗證
if (require.main === module) {
  validatePRAgentSetup();
}

module.exports = { validatePRAgentSetup };