/**
 * TeslaErrorPages - Tesla 錯誤頁面組件
 * 
 * 提供各種錯誤情況的專用頁面組件
 * 404、500、網路錯誤、權限錯誤等
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { TeslaButton } from '@/components/ui/TeslaButton';
import { TeslaCard } from '@/components/ui/TeslaCard';
import { TeslaMotion } from '@/components/animations/TeslaAnimationEngine';

// 錯誤頁面基礎屬性
interface TeslaErrorPageProps {
  title?: string;
  message?: string;
  description?: string;
  actionText?: string;
  actionHref?: string;
  onAction?: () => void;
  showHomeButton?: boolean;
  showBackButton?: boolean;
  showReloadButton?: boolean;
  children?: React.ReactNode;
  className?: string;
}

// 基礎錯誤頁面組件
const TeslaErrorPageBase: React.FC<TeslaErrorPageProps & {
  icon: React.ReactNode;
  primaryColor: string;
}> = ({
  icon,
  primaryColor,
  title = '發生錯誤',
  message,
  description,
  actionText,
  actionHref,
  onAction,
  showHomeButton = true,
  showBackButton = true,
  showReloadButton = false,
  children,
  className = '',
}) => {
  const handleBack = () => {
    if (typeof window !== 'undefined') {
      window.history.back();
    }
  };

  const handleReload = () => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  return (
    <div className={`min-h-screen bg-tesla-background flex items-center justify-center p-4 ${className}`}>
      <TeslaMotion variant="teslaEntrance">
        <TeslaCard className="max-w-2xl w-full text-center">
          {/* 錯誤圖示 */}
          <div className="mb-8">
            <div 
              className="w-24 h-24 mx-auto rounded-full flex items-center justify-center"
              style={{ backgroundColor: `${primaryColor}20` }}
            >
              <div className="text-5xl" style={{ color: primaryColor }}>
                {icon}
              </div>
            </div>
          </div>

          {/* 錯誤標題 */}
          <h1 className="text-3xl font-bold text-tesla-foreground mb-4">
            {title}
          </h1>

          {/* 錯誤訊息 */}
          {message && (
            <p className="text-lg text-tesla-foreground/80 mb-2">
              {message}
            </p>
          )}

          {/* 錯誤描述 */}
          {description && (
            <p className="text-tesla-foreground/60 mb-8 max-w-md mx-auto">
              {description}
            </p>
          )}

          {/* 自定義內容 */}
          {children && (
            <div className="mb-8">
              {children}
            </div>
          )}

          {/* 操作按鈕 */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {/* 主要操作按鈕 */}
            {(actionText && (actionHref || onAction)) && (
              <>
                {actionHref ? (
                  <Link href={actionHref}>
                    <TeslaButton variant="primary" className="w-full sm:w-auto">
                      {actionText}
                    </TeslaButton>
                  </Link>
                ) : (
                  <TeslaButton 
                    variant="primary" 
                    onClick={onAction}
                    className="w-full sm:w-auto"
                  >
                    {actionText}
                  </TeslaButton>
                )}
              </>
            )}

            {/* 重新載入按鈕 */}
            {showReloadButton && (
              <TeslaButton 
                variant="secondary" 
                onClick={handleReload}
                className="w-full sm:w-auto"
              >
                重新載入
              </TeslaButton>
            )}

            {/* 返回按鈕 */}
            {showBackButton && (
              <TeslaButton 
                variant="secondary" 
                onClick={handleBack}
                className="w-full sm:w-auto"
              >
                返回上頁
              </TeslaButton>
            )}

            {/* 首頁按鈕 */}
            {showHomeButton && (
              <Link href="/">
                <TeslaButton 
                  variant="secondary" 
                  className="w-full sm:w-auto"
                >
                  回到首頁
                </TeslaButton>
              </Link>
            )}
          </div>
        </TeslaCard>
      </TeslaMotion>
    </div>
  );
};

// 404 頁面未找到
export const Tesla404Page: React.FC<Omit<TeslaErrorPageProps, 'title'>> = (props) => (
  <TeslaErrorPageBase
    {...props}
    icon="🔍"
    primaryColor="hsl(var(--tesla-electric-blue))"
    title="404 - 頁面未找到"
    message={props.message || "抱歉，您要找的頁面不存在"}
    description={props.description || "可能是連結錯誤，或頁面已被移動或刪除"}
    actionText={props.actionText || "探索其他頁面"}
    actionHref={props.actionHref || "/"}
    showBackButton={true}
    showHomeButton={true}
  />
);

// 500 伺服器內部錯誤
export const Tesla500Page: React.FC<Omit<TeslaErrorPageProps, 'title'>> = (props) => (
  <TeslaErrorPageBase
    {...props}
    icon="⚠️"
    primaryColor="hsl(var(--tesla-alert-red))"
    title="500 - 伺服器錯誤"
    message={props.message || "伺服器發生內部錯誤"}
    description={props.description || "我們的技術團隊已收到通知，正在緊急處理此問題"}
    actionText={props.actionText || "重試"}
    onAction={props.onAction || (() => window.location.reload())}
    showReloadButton={true}
    showHomeButton={true}
  />
);

// 網路錯誤頁面
export const TeslaNetworkErrorPage: React.FC<Omit<TeslaErrorPageProps, 'title'>> = (props) => (
  <TeslaErrorPageBase
    {...props}
    icon="📡"
    primaryColor="hsl(var(--tesla-energy-orange))"
    title="網路連線錯誤"
    message={props.message || "無法連接到伺服器"}
    description={props.description || "請檢查您的網路連線，並稍後重試"}
    actionText={props.actionText || "重新連線"}
    onAction={props.onAction || (() => window.location.reload())}
    showReloadButton={true}
    showBackButton={false}
  >
    {/* 網路狀態檢測 */}
    <div className="p-4 bg-tesla-energy-orange-500/10 rounded-lg mb-4">
      <h4 className="font-medium text-tesla-energy-orange-400 mb-2">
        連線狀態檢測
      </h4>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-tesla-foreground/70">線上狀態:</span>
          <span className={navigator.onLine ? "text-tesla-neon-green-400" : "text-tesla-alert-red-400"}>
            {navigator.onLine ? "已連線" : "離線"}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-tesla-foreground/70">連線類型:</span>
          <span className="text-tesla-foreground">
            {(navigator as any).connection?.effectiveType || "未知"}
          </span>
        </div>
      </div>
    </div>
  </TeslaErrorPageBase>
);

// 權限錯誤頁面
export const TeslaPermissionErrorPage: React.FC<Omit<TeslaErrorPageProps, 'title'>> = (props) => (
  <TeslaErrorPageBase
    {...props}
    icon="🔒"
    primaryColor="hsl(var(--tesla-alert-red))"
    title="存取被拒絕"
    message={props.message || "您沒有權限存取此頁面"}
    description={props.description || "請聯絡系統管理員或檢查您的登入狀態"}
    actionText={props.actionText || "重新登入"}
    actionHref={props.actionHref || "/login"}
    showBackButton={true}
    showHomeButton={true}
  >
    {/* 權限說明 */}
    <div className="p-4 bg-tesla-alert-red-500/10 rounded-lg mb-4">
      <h4 className="font-medium text-tesla-alert-red-400 mb-2">
        可能的原因
      </h4>
      <ul className="text-sm text-tesla-foreground/70 space-y-1 text-left">
        <li className="flex items-center">
          <span className="w-1.5 h-1.5 bg-tesla-alert-red-400 rounded-full mr-2" />
          登入狀態已過期
        </li>
        <li className="flex items-center">
          <span className="w-1.5 h-1.5 bg-tesla-alert-red-400 rounded-full mr-2" />
          用戶權限不足
        </li>
        <li className="flex items-center">
          <span className="w-1.5 h-1.5 bg-tesla-alert-red-400 rounded-full mr-2" />
          頁面需要特殊權限
        </li>
      </ul>
    </div>
  </TeslaErrorPageBase>
);

// 維護模式頁面
export const TeslaMaintenancePage: React.FC<Omit<TeslaErrorPageProps, 'title'>> = (props) => (
  <TeslaErrorPageBase
    {...props}
    icon="🔧"
    primaryColor="hsl(var(--tesla-electric-blue))"
    title="系統維護中"
    message={props.message || "我們正在進行系統維護"}
    description={props.description || "為了提供更好的服務，系統將暫時關閉進行維護，預計很快恢復正常"}
    actionText={props.actionText || "重新檢查"}
    onAction={props.onAction || (() => window.location.reload())}
    showBackButton={false}
    showHomeButton={false}
    showReloadButton={true}
  >
    {/* 維護資訊 */}
    <div className="p-4 bg-tesla-electric-blue-500/10 rounded-lg mb-4">
      <h4 className="font-medium text-tesla-electric-blue-400 mb-2">
        維護資訊
      </h4>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-tesla-foreground/70">開始時間:</span>
          <span className="text-tesla-foreground">
            {new Date().toLocaleString()}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-tesla-foreground/70">預計結束:</span>
          <span className="text-tesla-foreground">約 30 分鐘</span>
        </div>
        <div className="flex justify-between">
          <span className="text-tesla-foreground/70">維護類型:</span>
          <span className="text-tesla-foreground">例行系統更新</span>
        </div>
      </div>
    </div>
  </TeslaErrorPageBase>
);

// 載入超時頁面
export const TeslaTimeoutPage: React.FC<Omit<TeslaErrorPageProps, 'title'>> = (props) => (
  <TeslaErrorPageBase
    {...props}
    icon="⏰"
    primaryColor="hsl(var(--tesla-energy-orange))"
    title="載入超時"
    message={props.message || "頁面載入時間過長"}
    description={props.description || "可能是網路狀況不佳或伺服器回應緩慢"}
    actionText={props.actionText || "重新載入"}
    onAction={props.onAction || (() => window.location.reload())}
    showReloadButton={true}
    showBackButton={true}
  >
    {/* 載入建議 */}
    <div className="p-4 bg-tesla-energy-orange-500/10 rounded-lg mb-4">
      <h4 className="font-medium text-tesla-energy-orange-400 mb-2">
        建議解決方案
      </h4>
      <ul className="text-sm text-tesla-foreground/70 space-y-1 text-left">
        <li className="flex items-center">
          <span className="w-1.5 h-1.5 bg-tesla-energy-orange-400 rounded-full mr-2" />
          檢查網路連線速度
        </li>
        <li className="flex items-center">
          <span className="w-1.5 h-1.5 bg-tesla-energy-orange-400 rounded-full mr-2" />
          關閉其他佔用頻寬的應用
        </li>
        <li className="flex items-center">
          <span className="w-1.5 h-1.5 bg-tesla-energy-orange-400 rounded-full mr-2" />
          嘗試重新整理頁面
        </li>
      </ul>
    </div>
  </TeslaErrorPageBase>
);

// 資源未找到頁面
export const TeslaResourceNotFoundPage: React.FC<Omit<TeslaErrorPageProps, 'title'> & {
  resourceType?: string;
}> = ({ resourceType = "資源", ...props }) => (
  <TeslaErrorPageBase
    {...props}
    icon="📂"
    primaryColor="hsl(var(--tesla-foreground))"
    title={`${resourceType}未找到`}
    message={props.message || `您要查找的${resourceType}不存在或已被移除`}
    description={props.description || `可能是連結過期，或${resourceType}已被刪除或移動`}
    actionText={props.actionText || "瀏覽其他內容"}
    actionHref={props.actionHref || "/"}
    showBackButton={true}
    showHomeButton={true}
  />
);

// 開發模式錯誤頁面
export const TeslaDevelopmentErrorPage: React.FC<{
  error: Error;
  stack?: string;
  onReset?: () => void;
}> = ({ error, stack, onReset }) => (
  <div className="min-h-screen bg-tesla-background p-4">
    <TeslaMotion variant="teslaEntrance">
      <TeslaCard className="max-w-4xl mx-auto">
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto bg-tesla-alert-red-500/10 rounded-full flex items-center justify-center mb-4">
            <span className="text-3xl text-tesla-alert-red-400">🐛</span>
          </div>
          <h1 className="text-2xl font-bold text-tesla-foreground mb-2">
            開發模式 - 錯誤詳情
          </h1>
          <p className="text-tesla-foreground/70">
            這是開發模式的詳細錯誤資訊
          </p>
        </div>

        {/* 錯誤摘要 */}
        <div className="mb-6 p-4 bg-tesla-alert-red-500/10 rounded-lg">
          <h3 className="font-medium text-tesla-alert-red-400 mb-2">
            錯誤摘要
          </h3>
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-tesla-foreground/70">錯誤類型: </span>
              <span className="text-tesla-foreground font-mono">{error.name}</span>
            </div>
            <div>
              <span className="text-tesla-foreground/70">錯誤訊息: </span>
              <span className="text-tesla-foreground font-mono">{error.message}</span>
            </div>
            <div>
              <span className="text-tesla-foreground/70">發生時間: </span>
              <span className="text-tesla-foreground">{new Date().toISOString()}</span>
            </div>
          </div>
        </div>

        {/* 堆疊追蹤 */}
        {(stack || error.stack) && (
          <div className="mb-6">
            <h3 className="font-medium text-tesla-foreground mb-2">
              堆疊追蹤
            </h3>
            <pre className="bg-tesla-muted p-4 rounded-lg text-xs font-mono overflow-auto max-h-96 text-tesla-foreground/80">
              {stack || error.stack}
            </pre>
          </div>
        )}

        {/* 操作按鈕 */}
        <div className="flex gap-4 justify-center">
          {onReset && (
            <TeslaButton variant="primary" onClick={onReset}>
              重試
            </TeslaButton>
          )}
          <TeslaButton 
            variant="secondary" 
            onClick={() => window.location.reload()}
          >
            重新載入
          </TeslaButton>
          <TeslaButton 
            variant="secondary" 
            onClick={() => console.error(error)}
          >
            記錄到控制台
          </TeslaButton>
        </div>
      </TeslaCard>
    </TeslaMotion>
  </div>
);

// 錯誤頁面選擇器
export const TeslaErrorPageSelector: React.FC<{
  type: '404' | '500' | 'network' | 'permission' | 'maintenance' | 'timeout' | 'resource' | 'development';
  props?: any;
}> = ({ type, props = {} }) => {
  switch (type) {
    case '404':
      return <Tesla404Page {...props} />;
    case '500':
      return <Tesla500Page {...props} />;
    case 'network':
      return <TeslaNetworkErrorPage {...props} />;
    case 'permission':
      return <TeslaPermissionErrorPage {...props} />;
    case 'maintenance':
      return <TeslaMaintenancePage {...props} />;
    case 'timeout':
      return <TeslaTimeoutPage {...props} />;
    case 'resource':
      return <TeslaResourceNotFoundPage {...props} />;
    case 'development':
      return <TeslaDevelopmentErrorPage {...props} />;
    default:
      return <Tesla500Page {...props} />;
  }
};

export default {
  Tesla404Page,
  Tesla500Page,
  TeslaNetworkErrorPage,
  TeslaPermissionErrorPage,
  TeslaMaintenancePage,
  TeslaTimeoutPage,
  TeslaResourceNotFoundPage,
  TeslaDevelopmentErrorPage,
  TeslaErrorPageSelector,
};