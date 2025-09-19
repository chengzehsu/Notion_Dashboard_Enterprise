/**
 * Phase 1.3: 清晰分离的服务器/客户端边界架构
 * 使用最小化服务器组件和明确的客户端边界
 */

import { Suspense } from 'react'
import dynamic from 'next/dynamic'
import { DashboardShell } from '@/components/server/DashboardShell'

// Phase 2.1: 模块化客户端组件，更小的依赖图
const DashboardClient = dynamic(
  () => import('@/components/dashboard/DashboardClientSimplified'),
  {
    ssr: false,
    loading: () => (
      <div className="container mx-auto py-10 space-y-8">
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="h-8 w-96 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 w-64 bg-gray-200 rounded animate-pulse" />
          </div>
          <div className="h-6 w-48 bg-gray-200 rounded animate-pulse" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 bg-gray-200 rounded animate-pulse" />
          ))}
        </div>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-80 bg-gray-200 rounded animate-pulse" />
          ))}
        </div>
      </div>
    )
  }
)

/**
 * Phase 1.3: 主页面 - 服务器组件
 * 清晰的架构边界和SEO优化
 */
export default function Dashboard() {
  return (
    <DashboardShell>
      <Suspense fallback={
        <div className="container mx-auto py-10 text-center">
          <div className="text-4xl mb-4">🏢</div>
          <h2 className="text-xl font-semibold mb-2">企業級業務總監儀表板</h2>
          <p className="text-gray-600">正在載入業務資料...</p>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded animate-pulse" />
            ))}
          </div>
        </div>
      }>
        <DashboardClient />
      </Suspense>
    </DashboardShell>
  )
}