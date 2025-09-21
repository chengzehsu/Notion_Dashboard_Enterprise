/**
 * Tesla 錯誤處理系統 Storybook 故事
 * 
 * 展示 Tesla 錯誤邊界和錯誤處理組件
 */

import type { Meta, StoryObj } from '@storybook/react';
import { TeslaErrorBoundary } from '@/components/error/TeslaErrorBoundary';
import { TeslaErrorPage } from '@/components/error/TeslaErrorPage';
import { TeslaThemeProvider } from '@/components/theme/TeslaThemeProvider';
import { TeslaButton } from '@/components/ui/TeslaButton';
import { TeslaCard } from '@/components/ui/TeslaCard';
import { useState } from 'react';

const meta: Meta<typeof TeslaErrorBoundary> = {
  title: 'Components/Error/Tesla Error System',
  component: TeslaErrorBoundary,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
Tesla 錯誤處理系統提供完整的錯誤捕獲、分析和恢復機制。

## 組件家族
- **TeslaErrorBoundary**: React 錯誤邊界組件
- **TeslaErrorPage**: 專用錯誤頁面組件
- **TeslaErrorProvider**: 全域錯誤管理

## 特色功能
- 🛡️ **智能錯誤分析**: 自動分類和分析錯誤類型
- 🔄 **自動恢復**: 多種恢復策略和重試機制
- 📊 **錯誤報告**: 詳細的錯誤資訊和上下文
- 🎨 **Tesla 設計**: 符合品牌的錯誤介面
- ♿ **無障礙友好**: 螢幕閱讀器支援
- 🚀 **性能優化**: 錯誤處理不影響正常功能

## 錯誤類型
系統支援多種錯誤類型：JavaScript 錯誤、網路錯誤、授權錯誤、數據錯誤等。
        `,
      },
    },
  },
  decorators: [
    (Story) => (
      <TeslaThemeProvider defaultTheme="dark">
        <div style={{ padding: '20px', minHeight: '400px' }}>
          <Story />
        </div>
      </TeslaThemeProvider>
    ),
  ],
  tags: ['autodocs'],
  argTypes: {
    fallback: {
      control: 'text',
      description: '錯誤後備介面',
    },
    onError: {
      action: 'error occurred',
      description: '錯誤回調函數',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// 錯誤頁面展示
export const ErrorPages: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '24px', gridTemplateColumns: '1fr' }}>
      <div>
        <h3 style={{ margin: '0 0 16px 0', color: 'var(--tesla-foreground)' }}>404 頁面未找到</h3>
        <TeslaErrorPage
          type="404"
          title="頁面未找到"
          message="抱歉，您要找的頁面不存在。"
          suggestion="請檢查網址是否正確，或返回首頁繼續瀏覽。"
        />
      </div>

      <div>
        <h3 style={{ margin: '0 0 16px 0', color: 'var(--tesla-foreground)' }}>500 服務器錯誤</h3>
        <TeslaErrorPage
          type="500"
          title="服務器錯誤"
          message="服務器暫時無法處理您的請求。"
          suggestion="請稍後再試，或聯繫技術支援。"
          showRetry={true}
        />
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '常見錯誤頁面：404 和 500 錯誤的 Tesla 風格頁面。',
      },
    },
  },
};

// 網路錯誤
export const NetworkErrors: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
      <TeslaErrorPage
        type="network"
        title="網路連線錯誤"
        message="無法連接到服務器，請檢查您的網路連線。"
        suggestion="請確認網路連線正常，然後重試。"
        showRetry={true}
      />

      <TeslaErrorPage
        type="timeout"
        title="請求超時"
        message="服務器回應時間過長，請求已超時。"
        suggestion="可能是網路較慢或服務器忙碌，請稍後重試。"
        showRetry={true}
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '網路相關錯誤：連線錯誤和超時錯誤的處理介面。',
      },
    },
  },
};

// 授權錯誤
export const AuthErrors: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
      <TeslaErrorPage
        type="unauthorized"
        title="未授權訪問"
        message="您沒有權限訪問此資源。"
        suggestion="請先登入或聯繫管理員獲取權限。"
        showLogin={true}
      />

      <TeslaErrorPage
        type="forbidden"
        title="禁止訪問"
        message="您的權限不足以執行此操作。"
        suggestion="請聯繫管理員提升權限或使用其他帳戶。"
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '授權錯誤：未授權和禁止訪問的錯誤處理。',
      },
    },
  },
};

// 錯誤邊界演示
export const ErrorBoundaryDemo: Story = {
  render: () => {
    // 故意拋出錯誤的組件
    const ErrorComponent = ({ shouldError }: { shouldError: boolean }) => {
      if (shouldError) {
        throw new Error('這是一個測試錯誤！');
      }
      
      return (
        <TeslaCard title="正常組件">
          <p>這個組件運行正常，沒有錯誤。</p>
          <TeslaButton variant="primary">正常按鈕</TeslaButton>
        </TeslaCard>
      );
    };

    const ErrorBoundaryExample = () => {
      const [hasError, setHasError] = useState(false);
      const [key, setKey] = useState(0);

      const triggerError = () => {
        setHasError(true);
      };

      const resetError = () => {
        setHasError(false);
        setKey(key + 1); // 重新載入組件
      };

      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <TeslaButton 
              variant="secondary" 
              onClick={triggerError}
              disabled={hasError}
            >
              觸發錯誤
            </TeslaButton>
            <TeslaButton 
              variant="primary" 
              onClick={resetError}
              disabled={!hasError}
            >
              重置組件
            </TeslaButton>
          </div>

          <TeslaErrorBoundary
            key={key}
            onError={(error, errorInfo) => {
              console.log('錯誤已捕獲:', error, errorInfo);
            }}
            onRetry={() => {
              setHasError(false);
              setKey(key + 1);
            }}
          >
            <ErrorComponent shouldError={hasError} />
          </TeslaErrorBoundary>
        </div>
      );
    };

    return <ErrorBoundaryExample />;
  },
  parameters: {
    docs: {
      description: {
        story: '錯誤邊界演示：當子組件拋出錯誤時，錯誤邊界會捕獲並顯示友好的錯誤介面。',
      },
    },
  },
};

// 自訂錯誤處理
export const CustomErrorHandling: Story = {
  render: () => {
    const CustomErrorComponent = () => {
      const [errorType, setErrorType] = useState<string | null>(null);

      const showError = (type: string) => {
        setErrorType(type);
      };

      const clearError = () => {
        setErrorType(null);
      };

      if (errorType === 'data') {
        return (
          <TeslaErrorPage
            type="warning"
            title="數據載入失敗"
            message="無法載入所需的數據資料。"
            suggestion="請檢查數據來源或重新整理頁面。"
            showRetry={true}
            onRetry={clearError}
          />
        );
      }

      if (errorType === 'validation') {
        return (
          <TeslaErrorPage
            type="validation"
            title="驗證錯誤"
            message="輸入的資料格式不正確。"
            suggestion="請檢查並修正輸入的內容。"
            onRetry={clearError}
          />
        );
      }

      return (
        <div style={{ textAlign: 'center' }}>
          <h3 style={{ margin: '0 0 20px 0', color: 'var(--tesla-foreground)' }}>
            自訂錯誤處理演示
          </h3>
          
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginBottom: '20px' }}>
            <TeslaButton 
              variant="secondary" 
              onClick={() => showError('data')}
            >
              數據錯誤
            </TeslaButton>
            <TeslaButton 
              variant="secondary" 
              onClick={() => showError('validation')}
            >
              驗證錯誤
            </TeslaButton>
          </div>

          <TeslaCard title="應用程式運行正常">
            <p>點擊上方按鈕模擬不同類型的錯誤。</p>
          </TeslaCard>
        </div>
      );
    };

    return <CustomErrorComponent />;
  },
  parameters: {
    docs: {
      description: {
        story: '自訂錯誤處理：展示不同業務場景下的錯誤處理方式。',
      },
    },
  },
};

// 錯誤恢復機制
export const ErrorRecovery: Story = {
  render: () => {
    const RecoveryExample = () => {
      const [attemptCount, setAttemptCount] = useState(0);
      const [isLoading, setIsLoading] = useState(false);
      const [hasError, setHasError] = useState(false);

      const simulateOperation = async () => {
        setIsLoading(true);
        setHasError(false);
        
        // 模擬 API 呼叫，50% 機率失敗
        setTimeout(() => {
          const success = Math.random() > 0.5;
          setIsLoading(false);
          
          if (success) {
            setAttemptCount(0);
            alert('操作成功！');
          } else {
            setAttemptCount(attemptCount + 1);
            setHasError(true);
          }
        }, 1500);
      };

      if (hasError) {
        return (
          <TeslaErrorPage
            type="retry"
            title="操作失敗"
            message={`操作失敗，這是第 ${attemptCount} 次嘗試。`}
            suggestion={
              attemptCount < 3 
                ? "請重試，或稍後再試。" 
                : "多次嘗試失敗，請聯繫技術支援。"
            }
            showRetry={attemptCount < 3}
            onRetry={simulateOperation}
            retryText={`重試 (${3 - attemptCount} 次機會剩餘)`}
          />
        );
      }

      return (
        <div style={{ textAlign: 'center' }}>
          <TeslaCard title="錯誤恢復機制演示">
            <p style={{ marginBottom: '16px' }}>
              模擬可能失敗的操作，系統會自動提供重試機制。
            </p>
            <TeslaButton 
              variant="primary" 
              onClick={simulateOperation}
              disabled={isLoading}
            >
              {isLoading ? '處理中...' : '執行操作'}
            </TeslaButton>
            {attemptCount > 0 && (
              <p style={{ 
                marginTop: '12px', 
                fontSize: '0.875rem', 
                color: 'var(--tesla-muted-foreground)' 
              }}>
                已嘗試 {attemptCount} 次
              </p>
            )}
          </TeslaCard>
        </div>
      );
    };

    return <RecoveryExample />;
  },
  parameters: {
    docs: {
      description: {
        story: '錯誤恢復機制：展示自動重試和恢復策略的實際應用。',
      },
    },
  },
};

// 多重錯誤處理
export const MultipleErrors: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
      <TeslaErrorBoundary fallbackType="compact">
        <TeslaCard title="服務 A">
          <p>這個服務運行正常。</p>
        </TeslaCard>
      </TeslaErrorBoundary>

      <TeslaErrorBoundary fallbackType="compact">
        <TeslaCard title="服務 B">
          {(() => { throw new Error('服務 B 錯誤'); })()}
        </TeslaCard>
      </TeslaErrorBoundary>

      <TeslaErrorBoundary fallbackType="compact">
        <TeslaCard title="服務 C">
          <p>這個服務也運行正常。</p>
        </TeslaCard>
      </TeslaErrorBoundary>

      <TeslaErrorBoundary fallbackType="compact">
        <TeslaCard title="服務 D">
          {(() => { throw new Error('服務 D 錯誤'); })()}
        </TeslaCard>
      </TeslaErrorBoundary>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: '多重錯誤處理：每個服務獨立處理錯誤，不影響其他服務的正常運行。',
      },
    },
  },
};