import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { MainNav } from '@/components/navigation/main-nav'
import { TeslaAccessibilityProvider } from '@/components/accessibility/TeslaAccessibilityProvider'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: '企業級業務總監儀表板',
  description: '基於《The Model》方法論的全方位業務分析平台',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-TW" className="dark" suppressHydrationWarning>
      <body className={`${inter.className} dark`} suppressHydrationWarning>
        <TeslaAccessibilityProvider>
          <div className="min-h-screen bg-background">
            <MainNav />
            <main>
              {children}
            </main>
          </div>
        </TeslaAccessibilityProvider>
      </body>
    </html>
  )
}