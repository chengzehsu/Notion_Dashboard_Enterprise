/**
 * Phase 1.3: Minimal Server Component for Dashboard Shell
 * Provides SEO-optimized static structure with clear client boundary
 */

import { Metadata } from 'next'

export const metadata: Metadata = {
  title: '企業級業務總監儀表板 | Tesla Dashboard',
  description: '基於《The Model》方法論的全方位業務分析平台，提供專案管理、客戶分析、業務推進、收款狀況等完整業務洞察',
  keywords: ['業務分析', '專案管理', '客戶管理', 'The Model', 'Tesla Dashboard'],
}

interface DashboardShellProps {
  children: React.ReactNode
}

/**
 * Server Component: Minimal static shell for SEO and structure
 * Phase 1.3: Clear separation between server and client boundaries
 */
export function DashboardShell({ children }: DashboardShellProps) {
  return (
    <main className="min-h-screen bg-background">
      {/* SEO Meta Content - Server Side Rendered */}
      <div className="sr-only">
        <h1>企業級業務總監儀表板</h1>
        <p>基於《The Model》方法論的全方位業務分析平台</p>
        <p>提供專案管理、客戶分析、業務推進、收款狀況等完整業務洞察</p>
        <ul>
          <li>專案總表管理</li>
          <li>客戶價值分析</li>
          <li>業務推進追蹤</li>
          <li>利害關係人管理</li>
          <li>款項進度監控</li>
        </ul>
      </div>
      
      {/* Static Navigation Breadcrumb - Server Side */}
      <nav className="sr-only" aria-label="面包屑导航">
        <ol>
          <li>首頁</li>
          <li>業務總監儀表板</li>
        </ol>
      </nav>
      
      {/* Client Content Boundary */}
      {children}
    </main>
  )
}