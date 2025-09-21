/**
 * Playwright 全域設定
 * 
 * Tesla 設計系統測試環境初始化
 */

import { chromium, FullConfig } from '@playwright/test';

async function globalSetup(config: FullConfig) {
  console.log('🚀 Tesla 設計系統測試環境初始化...');
  
  // 啟動瀏覽器進行預熱
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  
  try {
    // 等待 Storybook 服務啟動
    console.log('⏳ 等待 Storybook 服務啟動...');
    
    let retries = 0;
    const maxRetries = 30;
    
    while (retries < maxRetries) {
      try {
        await page.goto('http://localhost:6006', { timeout: 5000 });
        
        // 檢查 Storybook 是否完全載入
        await page.waitForSelector('[data-testid="storybook-preview-iframe"]', { timeout: 10000 });
        
        console.log('✅ Storybook 服務已就緒');
        break;
      } catch (error) {
        retries++;
        console.log(`⏳ 等待 Storybook... (${retries}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }
    
    if (retries >= maxRetries) {
      throw new Error('Storybook 服務啟動超時');
    }
    
    // 預載入關鍵故事以改善測試性能
    console.log('🔄 預載入關鍵組件故事...');
    
    const keyStories = [
      '/?path=/story/components-ui-teslabutton--default',
      '/?path=/story/components-ui-teslacard--default',
      '/?path=/story/components-business-teslakpicard--default'
    ];
    
    for (const story of keyStories) {
      try {
        await page.goto(`http://localhost:6006${story}`, { timeout: 10000 });
        await page.waitForTimeout(1000); // 等待動畫穩定
      } catch (error) {
        console.log(`⚠️ 預載入故事失敗: ${story}`);
      }
    }
    
    // 設定 Tesla 測試環境變數
    process.env.TESLA_TEST_READY = 'true';
    process.env.TESLA_STORYBOOK_URL = 'http://localhost:6006';
    
    console.log('✅ Tesla 設計系統測試環境初始化完成');
    
  } catch (error) {
    console.error('❌ 測試環境初始化失敗:', error);
    throw error;
  } finally {
    await context.close();
    await browser.close();
  }
}

export default globalSetup;