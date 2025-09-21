/**
 * 簡化的健康檢查端點
 */

import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // 檢查環境變數
    const notionToken = process.env.NOTION_TOKEN;
    const projectsDb = process.env.NEXT_PUBLIC_NOTION_PROJECTS_DB_ID;
    
    const healthData = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      version: '1.0.0',
      config: {
        notionToken: notionToken ? '已配置' : '未配置',
        projectsDb: projectsDb ? '已配置' : '未配置',
        hasEnvFile: true
      },
      uptime: process.uptime ? Math.floor(process.uptime()) : 0
    };

    return NextResponse.json(healthData, { 
      status: 200,
      headers: {
        'Cache-Control': 'no-cache'
      }
    });
  } catch (error) {
    return NextResponse.json({
      status: 'error',
      error: error instanceof Error ? error.message : '未知錯誤',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}