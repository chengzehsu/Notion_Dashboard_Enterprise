'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, XCircle, AlertCircle, RefreshCw } from 'lucide-react'

interface ConnectionStatusProps {
  databases: {
    projects: boolean
    accounts: boolean
    activities: boolean
    contacts: boolean
    payments: boolean
  }
  loading?: boolean
  onRefresh?: () => void
}

export function ConnectionStatus({ databases, loading = false, onRefresh }: ConnectionStatusProps) {
  const databaseNames = {
    projects: '專案總表',
    accounts: '客戶總表', 
    activities: '業務推進',
    contacts: '利害關係人',
    payments: '款項進度'
  }

  const connectedCount = Object.values(databases).filter(Boolean).length
  const totalCount = Object.keys(databases).length
  const allConnected = connectedCount === totalCount

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">
          資料庫連線狀態
        </CardTitle>
        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={loading}
            className="p-1 rounded-md hover:bg-gray-100 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        )}
      </CardHeader>
      <CardContent>
        <div className="flex items-center space-x-2 mb-4">
          {allConnected ? (
            <CheckCircle className="h-5 w-5 text-green-500" />
          ) : connectedCount > 0 ? (
            <AlertCircle className="h-5 w-5 text-yellow-500" />
          ) : (
            <XCircle className="h-5 w-5 text-red-500" />
          )}
          <span className="text-sm">
            {connectedCount}/{totalCount} 資料庫已連線
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {Object.entries(databases).map(([key, connected]) => (
            <div key={key} className="flex items-center justify-between">
              <span className="text-sm text-gray-700">
                {databaseNames[key as keyof typeof databaseNames]}
              </span>
              <Badge variant={connected ? "default" : "destructive"}>
                {connected ? '已連線' : '未連線'}
              </Badge>
            </div>
          ))}
        </div>

        {!allConnected && (
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
            <p className="text-sm text-yellow-800">
              部分資料庫連線失敗。請檢查：
            </p>
            <ul className="text-xs text-yellow-700 mt-1 list-disc list-inside">
              <li>Notion Integration 權限設置</li>
              <li>資料庫 ID 是否正確</li>
              <li>網路連線狀況</li>
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  )
}