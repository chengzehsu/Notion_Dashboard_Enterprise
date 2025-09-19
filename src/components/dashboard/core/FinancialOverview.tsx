/**
 * Phase 2.1: Standalone Financial Overview Component
 * Extracted from DashboardClient for better modularity
 */

'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/dashboard-data'

interface PaymentsSummary {
  total: number
  totalInvoiced: number
  totalReceived: number
  overdue: number
}

interface FinancialOverviewProps {
  paymentsSummary: PaymentsSummary
}

export function FinancialOverview({ paymentsSummary }: FinancialOverviewProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-primary">💰 財務狀況概覽</CardTitle>
        <CardDescription>款項進度和收款狀況統計</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-primary/5 border border-primary/20 rounded-lg">
            <div className="text-2xl font-bold text-primary mb-1">
              {paymentsSummary.total}
            </div>
            <p className="text-sm text-muted-foreground">總款項筆數</p>
          </div>
          
          <div className="text-center p-4 bg-green-500/5 border border-green-500/20 rounded-lg">
            <div className="text-2xl font-bold text-green-600 mb-1">
              {formatCurrency(paymentsSummary.totalInvoiced)}
            </div>
            <p className="text-sm text-muted-foreground">總開票金額</p>
          </div>
          
          <div className="text-center p-4 bg-green-500/5 border border-green-500/20 rounded-lg">
            <div className="text-2xl font-bold text-green-600 mb-1">
              {formatCurrency(paymentsSummary.totalReceived)}
            </div>
            <p className="text-sm text-muted-foreground">已收款金額</p>
          </div>
          
          <div className="text-center p-4 bg-red-500/5 border border-red-500/20 rounded-lg">
            <div className="text-2xl font-bold text-red-400 mb-1">
              {paymentsSummary.overdue}
            </div>
            <p className="text-sm text-muted-foreground">逾期款項</p>
          </div>
        </div>

        <div className="mt-4 text-center">
          <p className="text-sm text-muted-foreground">
            收款率：
            <span className="font-mono text-green-600 ml-1">
              {paymentsSummary.totalInvoiced > 0 
                ? ((paymentsSummary.totalReceived / paymentsSummary.totalInvoiced) * 100).toFixed(1)
                : 0}%
            </span>
          </p>
        </div>
      </CardContent>
    </Card>
  )
}