/**
 * SSR 水合保護組件
 * 防止 SSR 水合錯誤並過濾外部注入的屬性
 */

'use client';

import { useEffect, useState } from 'react';

interface HydrationGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function HydrationGuard({ children, fallback = null }: HydrationGuardProps) {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    // 清理可能的外部注入屬性
    const cleanupExternalAttributes = () => {
      const body = document.body;
      const html = document.documentElement;
      
      // 移除可疑的外部注入屬性
      const suspiciousAttributes = [
        'inmaintabuse',
        'data-extension',
        'data-plugin',
        'data-inject'
      ];
      
      suspiciousAttributes.forEach(attr => {
        body.removeAttribute(attr);
        html.removeAttribute(attr);
      });
    };

    // 水合完成標記
    setIsHydrated(true);
    
    // 清理外部注入
    cleanupExternalAttributes();
    
    // 定期清理（防止動態注入）
    const cleanupInterval = setInterval(cleanupExternalAttributes, 5000);
    
    return () => clearInterval(cleanupInterval);
  }, []);

  // SSR 階段或水合期間顯示備用內容
  if (!isHydrated) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}