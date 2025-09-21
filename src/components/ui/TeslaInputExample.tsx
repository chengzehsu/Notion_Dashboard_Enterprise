/**
 * Tesla Input Example - 展示 TeslaInput 組件的各種用法
 * 這個文件展示了如何在實際項目中使用 TeslaInput 組件
 */

import React, { useState } from 'react'
import { TeslaInput } from './TeslaInput'

// 模擬搜索數據
const mockSearchResults = [
  { id: '1', label: 'Apple Inc.', value: 'apple@company.com' },
  { id: '2', label: 'Microsoft Corporation', value: 'microsoft@company.com' },
  { id: '3', label: 'Google LLC', value: 'google@company.com' },
  { id: '4', label: 'Tesla Motors', value: 'tesla@company.com' },
  { id: '5', label: 'Amazon.com Inc.', value: 'amazon@company.com' },
]

export function TeslaInputExample() {
  const [searchQuery, setSearchQuery] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [website, setWebsite] = useState('')
  const [searchResults, setSearchResults] = useState<typeof mockSearchResults>([])
  const [isLoading, setIsLoading] = useState(false)

  // 處理搜索
  const handleSearchChange = (query: string) => {
    setSearchQuery(query)
    
    if (query.length > 0) {
      const filtered = mockSearchResults.filter(
        item => 
          item.label.toLowerCase().includes(query.toLowerCase()) ||
          item.value.toLowerCase().includes(query.toLowerCase())
      )
      setSearchResults(filtered)
    } else {
      setSearchResults([])
    }
  }

  // 處理搜索結果選擇
  const handleSelectResult = (result: typeof mockSearchResults[0]) => {
    setSearchQuery(result.label)
    setSearchResults([])
  }

  // 模擬載入狀態
  const handleLoadingDemo = () => {
    setIsLoading(true)
    setTimeout(() => setIsLoading(false), 3000)
  }

  return (
    <div className="p-8 space-y-8 bg-gradient-to-br from-slate-950 to-slate-900 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-2 tesla-gradient-text">
          Tesla Input 組件展示
        </h1>
        <p className="text-center text-muted-foreground mb-12">
          卓越互動體驗的輸入組件 - 完整功能演示
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* 基礎輸入 */}
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-tesla-electric-blue">基礎輸入</h2>
            
            {/* 標準輸入 */}
            <TeslaInput
              label="公司名稱"
              placeholder="請輸入公司名稱"
              helperText="輸入您的公司或組織名稱"
              required
            />

            {/* 電子郵件輸入 */}
            <TeslaInput
              type="email"
              variant="email"
              label="電子郵件"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            {/* 密碼輸入 */}
            <TeslaInput
              type="password"
              variant="password"
              label="密碼"
              placeholder="請輸入密碼"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {/* 電話輸入 */}
            <TeslaInput
              type="tel"
              variant="tel"
              label="聯絡電話"
              placeholder="+886 912 345 678"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              prefix={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              }
            />
          </div>

          {/* 高級功能 */}
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-tesla-electric-blue">高級功能</h2>
            
            {/* 搜索輸入 */}
            <TeslaInput
              variant="search"
              label="公司搜索"
              placeholder="搜索公司..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              searchResults={searchResults}
              onSearchChange={handleSearchChange}
              onSelectResult={handleSelectResult}
              helperText="輸入公司名稱來搜索"
            />

            {/* 網址輸入 */}
            <TeslaInput
              type="url"
              variant="url"
              label="公司網站"
              placeholder="https://www.company.com"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              prefix={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9m0 9c-5 0-9-4-9-9s4-9 9-9" />
                </svg>
              }
            />

            {/* 載入狀態 */}
            <TeslaInput
              label="載入示範"
              placeholder="點擊按鈕啟動載入"
              isLoading={isLoading}
              helperText="展示載入狀態的動畫效果"
              suffix={
                <button
                  onClick={handleLoadingDemo}
                  className="text-tesla-electric-blue hover:text-tesla-electric-blue-300 transition-colors"
                  disabled={isLoading}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
              }
            />

            {/* 成功狀態 */}
            <TeslaInput
              label="成功狀態"
              placeholder="驗證成功"
              success={true}
              value="verified@tesla.com"
              helperText="輸入已通過驗證"
              readOnly
            />
          </div>

          {/* 尺寸變化 */}
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-tesla-electric-blue">尺寸選項</h2>
            
            <TeslaInput
              size="sm"
              label="小尺寸"
              placeholder="小尺寸輸入框"
            />

            <TeslaInput
              size="md"
              label="標準尺寸"
              placeholder="標準尺寸輸入框"
            />

            <TeslaInput
              size="lg"
              label="大尺寸"
              placeholder="大尺寸輸入框"
            />

            <TeslaInput
              size="xl"
              label="超大尺寸"
              placeholder="超大尺寸輸入框"
            />
          </div>

          {/* 錯誤狀態 */}
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-tesla-electric-blue">錯誤處理</h2>
            
            <TeslaInput
              label="必填欄位"
              placeholder="這是必填欄位"
              error="此欄位不能為空"
              required
            />

            <TeslaInput
              type="email"
              label="電子郵件驗證"
              placeholder="輸入無效的電子郵件"
              value="invalid-email"
              error="請輸入有效的電子郵件地址"
            />

            <TeslaInput
              label="禁用狀態"
              placeholder="此輸入框已禁用"
              disabled
              helperText="此欄位目前無法編輯"
            />

            <TeslaInput
              label="性能模式"
              placeholder="減少動畫效果"
              enableAnimations={false}
              enableRipple={false}
              enableGlow={false}
              helperText="適用於低效能設備"
            />
          </div>
        </div>

        {/* 使用說明 */}
        <div className="mt-16 p-8 rounded-xl bg-gradient-to-r from-slate-800/50 to-slate-700/50 border border-tesla-electric-blue/20">
          <h3 className="text-xl font-semibold mb-4 text-tesla-electric-blue">使用說明</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div>
              <h4 className="font-medium mb-2 text-white">基礎功能</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• 流暢的聚焦和失焦動畫</li>
                <li>• 浮動標籤設計</li>
                <li>• 智能驗證機制</li>
                <li>• 完整的錯誤處理</li>
                <li>• 多種輸入類型支援</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2 text-white">高級特性</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• GPU 加速動畫 (60fps)</li>
                <li>• 設備性能自動適配</li>
                <li>• 搜索和自動完成</li>
                <li>• React Hook Form 整合</li>
                <li>• 無障礙設計支援</li>
              </ul>
            </div>
          </div>
        </div>

        {/* API 範例 */}
        <div className="mt-8 p-6 rounded-xl bg-slate-900/50 border border-tesla-electric-blue/20">
          <h3 className="text-lg font-semibold mb-4 text-tesla-electric-blue">React Hook Form 整合範例</h3>
          <pre className="text-sm text-muted-foreground overflow-x-auto">
            <code>{`import { useForm } from 'react-hook-form'
import { TeslaInput } from '@/components/ui/TeslaInput'

function MyForm() {
  const { register, handleSubmit, formState: { errors } } = useForm()

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <TeslaInput
        {...register('email', { 
          required: '電子郵件為必填',
          pattern: {
            value: /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/,
            message: '請輸入有效的電子郵件地址'
          }
        })}
        label="電子郵件"
        error={errors.email?.message}
        type="email"
        variant="email"
      />
    </form>
  )
}`}</code>
          </pre>
        </div>
      </div>
    </div>
  )
}

export default TeslaInputExample