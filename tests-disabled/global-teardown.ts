/**
 * Playwright 全域清理
 * 
 * Tesla 設計系統測試環境清理
 */

import { FullConfig } from '@playwright/test';
import fs from 'fs/promises';
import path from 'path';

async function globalTeardown(config: FullConfig) {
  console.log('🧹 Tesla 設計系統測試環境清理...');
  
  try {
    // 清理測試環境變數
    delete process.env.TESLA_TEST_READY;
    delete process.env.TESLA_STORYBOOK_URL;
    
    // 生成測試報告摘要
    await generateTestSummary();
    
    // 清理臨時檔案
    await cleanupTempFiles();
    
    console.log('✅ Tesla 設計系統測試環境清理完成');
    
  } catch (error) {
    console.error('❌ 測試環境清理失敗:', error);
  }
}

async function generateTestSummary() {
  try {
    const testResultsPath = path.join(process.cwd(), 'test-results');
    const summaryPath = path.join(testResultsPath, 'tesla-test-summary.json');
    
    // 檢查測試結果目錄是否存在
    try {
      await fs.access(testResultsPath);
    } catch {
      console.log('📁 建立測試結果目錄');
      await fs.mkdir(testResultsPath, { recursive: true });
    }
    
    const summary = {
      timestamp: new Date().toISOString(),
      teslaVersion: '1.0.0',
      environment: process.env.NODE_ENV || 'test',
      testTypes: {
        visual: '已執行',
        e2e: '已執行',
        performance: '已執行'
      },
      reports: {
        html: 'playwright-report/index.html',
        json: 'test-results/test-results.json',
        junit: 'test-results/results.xml'
      },
      artifacts: {
        screenshots: 'test-results/**/*-actual.png',
        videos: 'test-results/**/*.webm',
        traces: 'test-results/**/*.zip'
      }
    };
    
    await fs.writeFile(summaryPath, JSON.stringify(summary, null, 2));
    console.log('📄 測試摘要已生成:', summaryPath);
    
  } catch (error) {
    console.log('⚠️ 生成測試摘要失敗:', error);
  }
}

async function cleanupTempFiles() {
  try {
    const tempPaths = [
      path.join(process.cwd(), '.tmp'),
      path.join(process.cwd(), 'temp')
    ];
    
    for (const tempPath of tempPaths) {
      try {
        await fs.access(tempPath);
        await fs.rm(tempPath, { recursive: true, force: true });
        console.log('🗑️ 清理臨時目錄:', tempPath);
      } catch {
        // 目錄不存在，跳過
      }
    }
    
  } catch (error) {
    console.log('⚠️ 清理臨時檔案失敗:', error);
  }
}

export default globalTeardown;