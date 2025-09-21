/**
 * 測試提供者組件
 * 
 * 為測試提供必要的 Context 和 Provider
 */

import React, { ReactNode } from 'react';
import { TeslaThemeProvider } from '@/components/theme/TeslaThemeProvider';
import { TeslaLoadingProvider } from '@/components/loading/TeslaLoadingSystem';
import { TeslaProgressiveLoaderProvider } from '@/components/loading/ProgressiveLoader';
import { TeslaErrorProvider } from '@/components/error/TeslaErrorProvider';

interface TestProvidersProps {
  children: ReactNode;
  theme?: 'light' | 'dark' | 'system';
  enableErrorHandling?: boolean;
  enableLoading?: boolean;
  enableProgressiveLoader?: boolean;
}

export const TestProviders: React.FC<TestProvidersProps> = ({
  children,
  theme = 'light',
  enableErrorHandling = false,
  enableLoading = false,
  enableProgressiveLoader = false,
}) => {
  let content = (
    <TeslaThemeProvider defaultTheme={theme} enableSystem={false}>
      {children}
    </TeslaThemeProvider>
  );

  if (enableLoading) {
    content = (
      <TeslaLoadingProvider>
        {content}
      </TeslaLoadingProvider>
    );
  }

  if (enableProgressiveLoader) {
    content = (
      <TeslaProgressiveLoaderProvider>
        {content}
      </TeslaProgressiveLoaderProvider>
    );
  }

  if (enableErrorHandling) {
    content = (
      <TeslaErrorProvider
        config={{
          enableGlobalHandler: false,
          enableLogging: false,
          enableReporting: false,
          developmentMode: true,
        }}
      >
        {content}
      </TeslaErrorProvider>
    );
  }

  return content;
};

// 簡化的提供者組件
export const MinimalTestProvider: React.FC<{ children: ReactNode }> = ({ children }) => (
  <TeslaThemeProvider defaultTheme="light" enableSystem={false}>
    {children}
  </TeslaThemeProvider>
);

// 完整的提供者組件
export const FullTestProvider: React.FC<{ children: ReactNode }> = ({ children }) => (
  <TeslaErrorProvider
    config={{
      enableGlobalHandler: false,
      enableLogging: false,
      enableReporting: false,
      developmentMode: true,
    }}
  >
    <TeslaLoadingProvider>
      <TeslaProgressiveLoaderProvider>
        <TeslaThemeProvider defaultTheme="light" enableSystem={false}>
          {children}
        </TeslaThemeProvider>
      </TeslaProgressiveLoaderProvider>
    </TeslaLoadingProvider>
  </TeslaErrorProvider>
);