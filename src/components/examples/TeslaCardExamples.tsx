/**
 * Tesla Card Examples - 使用示例集合
 * 展示 TeslaCard 組件的各種使用場景和最佳實踐
 */

import React from 'react'
import {
  TeslaCard,
  TeslaCardHeader,
  TeslaCardTitle,
  TeslaCardDescription,
  TeslaCardContent,
  TeslaCardFooter,
  TeslaKPICard,
  TeslaChartCard,
} from '@/components/ui/TeslaCard'

// 🎯 基礎使用示例
export function BasicTeslaCardExample() {
  return (
    <div className="tesla-space-container-md">
      <h2 className="text-2xl font-bold text-tesla-fg-primary mb-6">
        基礎 Tesla Card 示例
      </h2>
      
      <div className="tesla-grid tesla-grid-cols-1 md:tesla-grid-cols-2 lg:tesla-grid-cols-3">
        {/* 預設卡片 */}
        <TeslaCard>
          <TeslaCardHeader>
            <TeslaCardTitle>預設卡片</TeslaCardTitle>
            <TeslaCardDescription>
              這是一個標準的 Tesla 風格卡片，適合大多數使用場景。
            </TeslaCardDescription>
          </TeslaCardHeader>
          <TeslaCardContent>
            <p className="text-tesla-fg-secondary">
              卡片內容區域可以包含任何 React 組件或 HTML 元素。
            </p>
          </TeslaCardContent>
          <TeslaCardFooter>
            <button className="tesla-button tesla-button-primary">
              查看更多
            </button>
          </TeslaCardFooter>
        </TeslaCard>

        {/* 發光卡片 */}
        <TeslaCard variant="glow" animation="glow">
          <TeslaCardHeader>
            <TeslaCardTitle variant="electric">發光卡片</TeslaCardTitle>
            <TeslaCardDescription>
              重要內容使用發光效果來吸引注意力。
            </TeslaCardDescription>
          </TeslaCardHeader>
          <TeslaCardContent>
            <p className="text-tesla-electric">
              ⚡ 這張卡片具有 Tesla 特色的電流發光效果
            </p>
          </TeslaCardContent>
        </TeslaCard>

        {/* 互動卡片 */}
        <TeslaCard
          variant="interactive"
          interactive
          onCardClick={() => alert('卡片被點擊了！')}
          aria-label="點擊查看詳細資訊"
        >
          <TeslaCardHeader>
            <TeslaCardTitle>互動卡片</TeslaCardTitle>
            <TeslaCardDescription>
              點擊我來體驗互動效果
            </TeslaCardDescription>
          </TeslaCardHeader>
          <TeslaCardContent>
            <p className="text-tesla-fg-secondary">
              🖱️ 支援滑鼠點擊和鍵盤操作 (Enter/Space)
            </p>
          </TeslaCardContent>
        </TeslaCard>
      </div>
    </div>
  )
}

// 🎨 狀態變體示例
export function StateVariantsExample() {
  return (
    <div className="tesla-space-container-md">
      <h2 className="text-2xl font-bold text-tesla-fg-primary mb-6">
        狀態變體示例
      </h2>
      
      <div className="tesla-grid tesla-grid-cols-1 md:tesla-grid-cols-2 lg:tesla-grid-cols-4">
        <TeslaCard variant="success">
          <TeslaCardHeader spacing="sm">
            <TeslaCardTitle variant="success">成功狀態</TeslaCardTitle>
          </TeslaCardHeader>
          <TeslaCardContent spacing="sm">
            <p className="text-tesla-success">✅ 操作成功完成</p>
          </TeslaCardContent>
        </TeslaCard>

        <TeslaCard variant="warning">
          <TeslaCardHeader spacing="sm">
            <TeslaCardTitle variant="warning">警告狀態</TeslaCardTitle>
          </TeslaCardHeader>
          <TeslaCardContent spacing="sm">
            <p className="text-tesla-warning">⚠️ 需要注意的事項</p>
          </TeslaCardContent>
        </TeslaCard>

        <TeslaCard variant="error">
          <TeslaCardHeader spacing="sm">
            <TeslaCardTitle variant="error">錯誤狀態</TeslaCardTitle>
          </TeslaCardHeader>
          <TeslaCardContent spacing="sm">
            <p className="text-tesla-error">❌ 發生錯誤</p>
          </TeslaCardContent>
        </TeslaCard>

        <TeslaCard variant="glass">
          <TeslaCardHeader spacing="sm">
            <TeslaCardTitle>玻璃效果</TeslaCardTitle>
          </TeslaCardHeader>
          <TeslaCardContent spacing="sm">
            <p className="text-tesla-fg-tertiary">🪟 現代毛玻璃效果</p>
          </TeslaCardContent>
        </TeslaCard>
      </div>
    </div>
  )
}

// 📊 KPI 卡片示例
export function KPICardsExample() {
  const kpiData = [
    {
      label: '月度營收',
      value: 2500000,
      trend: 'up' as const,
      changePercent: 15.3,
      formatter: (value: number) => `NT$ ${value.toLocaleString()}`,
      icon: '💰',
    },
    {
      label: '活躍用戶',
      value: 125430,
      trend: 'up' as const,
      changePercent: 8.7,
      formatter: (value: number) => value.toLocaleString(),
      icon: '👥',
    },
    {
      label: '轉換率',
      value: 3.42,
      trend: 'down' as const,
      changePercent: -2.1,
      formatter: (value: number) => `${value}%`,
      icon: '📈',
    },
    {
      label: '客戶滿意度',
      value: 4.8,
      trend: 'neutral' as const,
      changePercent: 0.0,
      formatter: (value: number) => `${value}/5.0`,
      icon: '⭐',
    },
  ]

  return (
    <div className="tesla-space-container-md">
      <h2 className="text-2xl font-bold text-tesla-fg-primary mb-6">
        KPI 儀表板示例
      </h2>
      
      <div className="tesla-grid tesla-grid-cols-1 sm:tesla-grid-cols-2 lg:tesla-grid-cols-4">
        {kpiData.map((kpi, index) => (
          <TeslaKPICard
            key={kpi.label}
            label={kpi.label}
            value={kpi.value}
            trend={kpi.trend}
            changePercent={kpi.changePercent}
            formatter={kpi.formatter as any}
            icon={<span className="text-2xl">{kpi.icon}</span>}
            animation="entrance"
            animationDelay={index * 100}
          />
        ))}
      </div>
    </div>
  )
}

// 📈 圖表卡片示例
export function ChartCardExample() {
  const MockChart = () => (
    <div className="h-64 bg-gradient-to-br from-tesla-electric/10 to-tesla-success/10 tesla-rounded-lg flex items-center justify-center">
      <div className="text-center text-tesla-fg-muted">
        <div className="text-4xl mb-2">📊</div>
        <p>圖表組件放置在這裡</p>
        <p className="text-sm">(Recharts, Chart.js, D3.js 等)</p>
      </div>
    </div>
  )

  const RefreshButton = () => (
    <button 
      className="tesla-button tesla-button-ghost"
      onClick={() => console.log('刷新圖表')}
    >
      🔄 刷新
    </button>
  )

  return (
    <div className="tesla-space-container-md">
      <h2 className="text-2xl font-bold text-tesla-fg-primary mb-6">
        圖表卡片示例
      </h2>
      
      <div className="tesla-grid tesla-grid-cols-1 lg:tesla-grid-cols-2">
        <TeslaChartCard
          title="銷售趨勢分析"
          description="過去 12 個月的銷售數據趨勢"
          chartHeight="300px"
          toolbar={<RefreshButton />}
        >
          <MockChart />
        </TeslaChartCard>

        <TeslaChartCard
          title="地區分佈"
          description="各地區業務分佈情況"
          chartLoading={false}
        >
          <MockChart />
        </TeslaChartCard>
      </div>
    </div>
  )
}

// 🎭 動畫和效果示例
export function AnimationExample() {
  const [selectedCard, setSelectedCard] = React.useState<number | null>(null)

  const animations = [
    { name: 'entrance', label: '入場動畫' },
    { name: 'pulse', label: '脈動效果' },
    { name: 'bounce', label: '彈跳效果' },
    { name: 'magnetic', label: '磁性效果' },
  ]

  return (
    <div className="tesla-space-container-md">
      <h2 className="text-2xl font-bold text-tesla-fg-primary mb-6">
        動畫效果示例
      </h2>
      
      <div className="tesla-grid tesla-grid-cols-1 md:tesla-grid-cols-2 lg:tesla-grid-cols-4">
        {animations.map((anim, index) => (
          <TeslaCard
            key={anim.name}
            variant="business"
            animation={anim.name as any}
            interactive
            selected={selectedCard === index}
            onCardClick={() => setSelectedCard(selectedCard === index ? null : index)}
            animationDelay={index * 150}
          >
            <TeslaCardHeader spacing="sm">
              <TeslaCardTitle size="sm">{anim.label}</TeslaCardTitle>
            </TeslaCardHeader>
            <TeslaCardContent spacing="sm">
              <p className="text-sm text-tesla-fg-muted">
                點擊體驗 {anim.label}
              </p>
            </TeslaCardContent>
          </TeslaCard>
        ))}
      </div>
    </div>
  )
}

// ♿ 無障礙示例
export function AccessibilityExample() {
  const [announcementText, setAnnouncementText] = React.useState('')

  const handleCardAction = (cardName: string) => {
    setAnnouncementText(`${cardName} 已被啟動`)
    // 清除公告文字
    setTimeout(() => setAnnouncementText(''), 3000)
  }

  return (
    <div className="tesla-space-container-md">
      <h2 className="text-2xl font-bold text-tesla-fg-primary mb-6">
        無障礙支援示例
      </h2>
      
      {/* ARIA Live Region for announcements */}
      <div 
        aria-live="polite" 
        aria-atomic="true"
        className="sr-only"
      >
        {announcementText}
      </div>
      
      <div className="tesla-grid tesla-grid-cols-1 md:tesla-grid-cols-2">
        <TeslaCard
          interactive
          role="button"
          aria-label="開啟設定面板"
          aria-describedby="settings-help"
          onCardClick={() => handleCardAction('設定面板')}
        >
          <TeslaCardHeader>
            <TeslaCardTitle>系統設定</TeslaCardTitle>
            <TeslaCardDescription id="settings-help">
              點擊此卡片開啟系統設定面板，支援鍵盤導航 (Tab、Enter、空白鍵)
            </TeslaCardDescription>
          </TeslaCardHeader>
          <TeslaCardContent>
            <p className="text-tesla-fg-secondary">
              ⌨️ 使用 Tab 鍵聚焦，Enter 或空白鍵啟動
            </p>
          </TeslaCardContent>
        </TeslaCard>

        <TeslaCard
          variant="elevated"
          role="region"
          aria-labelledby="status-title"
        >
          <TeslaCardHeader>
            <TeslaCardTitle id="status-title" level={3}>
              系統狀態
            </TeslaCardTitle>
            <TeslaCardDescription>
              即時系統運行狀態監控
            </TeslaCardDescription>
          </TeslaCardHeader>
          <TeslaCardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span>CPU 使用率</span>
                <span className="text-tesla-success">正常</span>
              </div>
              <div className="flex items-center justify-between">
                <span>記憶體使用率</span>
                <span className="text-tesla-warning">中等</span>
              </div>
              <div className="flex items-center justify-between">
                <span>網路連線</span>
                <span className="text-tesla-success">穩定</span>
              </div>
            </div>
          </TeslaCardContent>
        </TeslaCard>
      </div>
    </div>
  )
}

// 🔧 完整示例組合
export function CompleteTeslaCardShowcase() {
  return (
    <div className="min-h-screen bg-tesla-bg-primary tesla-py-8">
      <div className="tesla-container tesla-container-7xl">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gradient-electric mb-4">
            🚗⚡ Tesla Card Component Showcase
          </h1>
          <p className="text-xl text-tesla-fg-secondary">
            企業級 Tesla 風格卡片組件完整展示
          </p>
        </header>

        <div className="space-y-16">
          <BasicTeslaCardExample />
          <StateVariantsExample />
          <KPICardsExample />
          <ChartCardExample />
          <AnimationExample />
          <AccessibilityExample />
        </div>

        <footer className="text-center mt-16 tesla-py-8 border-t border-tesla-border-secondary">
          <p className="text-tesla-fg-muted">
            基於 Tesla 設計語言的企業級業務儀表板組件系統
          </p>
        </footer>
      </div>
    </div>
  )
}

export default CompleteTeslaCardShowcase