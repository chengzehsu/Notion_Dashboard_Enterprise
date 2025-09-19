'use client'

import { cn } from '@/lib/utils'
import { Building2, Activity, BarChart3, Settings } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navigation = [
  {
    name: '儀表板',
    href: '/',
    icon: BarChart3,
    description: '核心業務指標總覽'
  },
  {
    name: '業務分析',
    href: '#analytics',
    icon: Activity,
    description: 'Pipeline 和轉化率分析'
  },
  {
    name: '客戶管理',
    href: '#customers', 
    icon: Building2,
    description: '客戶價值和關係管理'
  },
  {
    name: '系統設定',
    href: '#settings',
    icon: Settings,
    description: '資料庫連接和配置'
  }
]

export function MainNav() {
  const pathname = usePathname()

  const scrollToSection = (href: string) => {
    if (href.startsWith('#')) {
      const element = document.querySelector(href.replace('#', '[data-section="') + '"]')
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
  }

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <div className="mr-4 hidden md:flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Building2 className="h-6 w-6 text-primary" />
            <span className="hidden font-bold sm:inline-block">
              業務總監儀表板
            </span>
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          <div className="w-full flex-1 md:w-auto md:flex-none">
            <div className="hidden md:flex items-center space-x-6">
              {navigation.map((item) => {
                const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)
                return (
                  <div key={item.name} className="relative group">
                    {item.href.startsWith('#') ? (
                      <button
                        onClick={() => scrollToSection(item.href)}
                        className={cn(
                          'flex items-center space-x-1 text-sm font-medium transition-colors hover:text-primary',
                          isActive ? 'text-primary' : 'text-muted-foreground'
                        )}
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.name}</span>
                      </button>
                    ) : (
                      <Link
                        href={item.href}
                        className={cn(
                          'flex items-center space-x-1 text-sm font-medium transition-colors hover:text-primary',
                          isActive ? 'text-primary' : 'text-muted-foreground'
                        )}
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.name}</span>
                      </Link>
                    )}
                    {/* Tooltip */}
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded border shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                      {item.description}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}