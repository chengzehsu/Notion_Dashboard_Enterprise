/**
 * Tesla Error System - 統一導出
 * 
 * 完整的 Tesla 錯誤處理和恢復系統
 */

// 錯誤邊界
export {
  TeslaErrorBoundary,
  useTeslaErrorBoundary,
  withTeslaErrorBoundary,
} from './TeslaErrorBoundary';

export type {
  TeslaErrorInfo,
  TeslaErrorLevel,
  TeslaErrorCategory,
  TeslaErrorBoundaryConfig,
} from './TeslaErrorBoundary';

// 錯誤頁面
export {
  Tesla404Page,
  Tesla500Page,
  TeslaNetworkErrorPage,
  TeslaPermissionErrorPage,
  TeslaMaintenancePage,
  TeslaTimeoutPage,
  TeslaResourceNotFoundPage,
  TeslaDevelopmentErrorPage,
  TeslaErrorPageSelector,
} from './TeslaErrorPages';

// 錯誤提供者
export {
  TeslaErrorProvider,
  useTeslaError,
} from './TeslaErrorProvider';

export type {
  TeslaError,
  TeslaErrorStats,
  TeslaErrorProviderConfig,
} from './TeslaErrorProvider';

// 預設導出
export { default } from './TeslaErrorBoundary';