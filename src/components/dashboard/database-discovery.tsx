'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Search, Database, CheckCircle, AlertCircle, Copy } from 'lucide-react'

interface DiscoveredDatabase {
  id: string
  title: string
  confidence: number
}

interface DatabaseDiscoveryProps {
  discoveredDatabases?: {
    sales?: DiscoveredDatabase
    tasks?: DiscoveredDatabase
    deals?: DiscoveredDatabase
    unmatched?: Array<{ id: string, title: string, properties: string[] }>
  } | null
  onDiscover: () => Promise<any>
  onRetry: () => void
}

export function DatabaseDiscovery({ discoveredDatabases, onDiscover, onRetry }: DatabaseDiscoveryProps) {
  const [isDiscovering, setIsDiscovering] = useState(false)
  const [showEnvVars, setShowEnvVars] = useState(false)

  const handleDiscover = async () => {
    setIsDiscovering(true)
    try {
      await onDiscover()
    } catch (error) {
      console.error('Discovery failed:', error)
    } finally {
      setIsDiscovering(false)
    }
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'bg-green-100 text-green-800'
    if (confidence >= 0.6) return 'bg-yellow-100 text-yellow-800'
    return 'bg-red-100 text-red-800'
  }

  const getConfidenceText = (confidence: number) => {
    if (confidence >= 0.8) return '高信心度'
    if (confidence >= 0.6) return '中信心度'
    return '低信心度'
  }

  const generateEnvVars = () => {
    if (!discoveredDatabases) return ''
    
    return [
      `NEXT_PUBLIC_NOTION_SALES_DB_ID=${discoveredDatabases.sales?.id || 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'}`,
      `NEXT_PUBLIC_NOTION_TASKS_DB_ID=${discoveredDatabases.tasks?.id || 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'}`,
      `NEXT_PUBLIC_NOTION_DEALS_DB_ID=${discoveredDatabases.deals?.id || 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'}`
    ].join('\n')
  }

  const copyEnvVars = async () => {
    try {
      await navigator.clipboard.writeText(generateEnvVars())
      // 可以添加一個 toast 通知
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  return (
    <div className="container mx-auto py-10 max-w-4xl">
      <Card>
        <CardHeader className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
            <Database className="w-8 h-8 text-blue-600" />
          </div>
          <CardTitle className="text-2xl">設定 Notion 資料庫</CardTitle>
          <CardDescription>
            需要設定 Notion 資料庫 ID 才能使用儀表板功能
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {!discoveredDatabases && (
            <div className="text-center">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  無法找到有效的 Notion 資料庫 ID。請使用自動發現功能來尋找您的資料庫，或手動設定環境變數。
                </AlertDescription>
              </Alert>
              
              <div className="mt-6 space-y-4">
                <Button 
                  onClick={handleDiscover} 
                  disabled={isDiscovering}
                  size="lg"
                  className="w-full"
                >
                  <Search className="w-4 h-4 mr-2" />
                  {isDiscovering ? '搜尋中...' : '自動搜尋資料庫'}
                </Button>
                
                <p className="text-sm text-muted-foreground">
                  系統將自動搜尋您 Notion 工作區中的資料庫，並嘗試匹配銷售、任務和交易資料庫
                </p>
              </div>
            </div>
          )}

          {discoveredDatabases && (
            <div className="space-y-6">
              <div className="grid gap-4">
                <h3 className="text-lg font-semibold flex items-center">
                  <CheckCircle className="w-5 h-5 mr-2 text-green-600" />
                  發現的資料庫
                </h3>
                
                {/* 匹配的資料庫 */}
                <div className="grid gap-3">
                  {discoveredDatabases.sales && (
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <span className="font-medium">銷售資料庫:</span> {discoveredDatabases.sales.title}
                      </div>
                      <Badge className={getConfidenceColor(discoveredDatabases.sales.confidence)}>
                        {getConfidenceText(discoveredDatabases.sales.confidence)} ({Math.round(discoveredDatabases.sales.confidence * 100)}%)
                      </Badge>
                    </div>
                  )}
                  
                  {discoveredDatabases.tasks && (
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <span className="font-medium">任務資料庫:</span> {discoveredDatabases.tasks.title}
                      </div>
                      <Badge className={getConfidenceColor(discoveredDatabases.tasks.confidence)}>
                        {getConfidenceText(discoveredDatabases.tasks.confidence)} ({Math.round(discoveredDatabases.tasks.confidence * 100)}%)
                      </Badge>
                    </div>
                  )}
                  
                  {discoveredDatabases.deals && (
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <span className="font-medium">交易資料庫:</span> {discoveredDatabases.deals.title}
                      </div>
                      <Badge className={getConfidenceColor(discoveredDatabases.deals.confidence)}>
                        {getConfidenceText(discoveredDatabases.deals.confidence)} ({Math.round(discoveredDatabases.deals.confidence * 100)}%)
                      </Badge>
                    </div>
                  )}
                </div>

                {/* 未匹配的資料庫 */}
                {discoveredDatabases.unmatched && discoveredDatabases.unmatched.length > 0 && (
                  <details className="mt-4">
                    <summary className="cursor-pointer text-sm font-medium text-muted-foreground">
                      其他發現的資料庫 ({discoveredDatabases.unmatched.length})
                    </summary>
                    <div className="mt-2 space-y-2">
                      {discoveredDatabases.unmatched.map((db) => (
                        <div key={db.id} className="p-2 text-sm border rounded text-muted-foreground">
                          <div className="font-medium">{db.title}</div>
                          <div className="text-xs">欄位: {db.properties.join(', ')}</div>
                        </div>
                      ))}
                    </div>
                  </details>
                )}
              </div>

              {/* 環境變數設定 */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">環境變數設定</h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowEnvVars(!showEnvVars)}
                  >
                    {showEnvVars ? '隱藏' : '顯示'} 環境變數
                  </Button>
                </div>

                {showEnvVars && (
                  <div className="space-y-2">
                    <Alert>
                      <AlertDescription>
                        請將以下環境變數複製到您的 <code>.env.local</code> 檔案中：
                      </AlertDescription>
                    </Alert>
                    
                    <div className="relative">
                      <pre className="bg-muted p-3 rounded-lg text-sm overflow-x-auto">
{generateEnvVars()}
                      </pre>
                      <Button
                        size="sm"
                        variant="outline"
                        className="absolute top-2 right-2"
                        onClick={copyEnvVars}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <Button 
                    onClick={onRetry} 
                    className="flex-1"
                  >
                    使用這些設定
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={handleDiscover}
                    disabled={isDiscovering}
                  >
                    重新搜尋
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}