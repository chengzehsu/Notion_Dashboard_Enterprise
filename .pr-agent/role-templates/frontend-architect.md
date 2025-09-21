# 🏗️ 前端架構師 - PR 審查範本

## 審查重點

### 架構設計與可擴展性
- [ ] **組件架構**: 組件層次結構是否清晰且可維護
- [ ] **狀態管理**: 狀態管理策略是否合理且一致
- [ ] **模組化設計**: 程式碼模組化程度和重用性
- [ ] **依賴管理**: 依賴關係是否清晰且最小化

### 程式碼品質與維護性
- [ ] **TypeScript 使用**: 型別定義是否完整且正確
- [ ] **設計模式**: 是否使用適當的設計模式
- [ ] **程式碼重複**: 是否存在不必要的程式碼重複
- [ ] **文檔完整性**: 複雜邏輯是否有適當文檔

### 效能最佳化
- [ ] **Bundle 大小**: 新變更對打包大小的影響
- [ ] **動態載入**: 是否適當使用程式碼分割
- [ ] **記憶化**: 昂貴計算是否適當快取
- [ ] **渲染最佳化**: React 渲染是否最佳化

### Tesla 設計系統整合
- [ ] **設計 Token**: 是否使用統一的設計 Token
- [ ] **組件一致性**: 新組件是否符合 Tesla 設計系統
- [ ] **API 設計**: 組件 API 是否一致且直覺
- [ ] **擴展性**: 設計系統是否支援未來擴展

## 具體檢查項目

### 組件架構檢查
```typescript
// ✅ 良好的組件架構範例
interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
  testId?: string;
}

interface TeslaCardProps extends BaseComponentProps {
  variant?: 'default' | 'highlight' | 'minimal';
  loading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
}

export const TeslaCard = memo<TeslaCardProps>(({
  className,
  children,
  testId,
  variant = 'default',
  loading = false,
  error = null,
  onRetry,
}) => {
  const cardStyles = useMemo(() => 
    cn(
      'tesla-card',
      {
        'tesla-card--highlight': variant === 'highlight',
        'tesla-card--minimal': variant === 'minimal',
        'tesla-card--loading': loading,
        'tesla-card--error': error !== null,
      },
      className
    ), [className, variant, loading, error]
  );

  if (error) {
    return <TeslaErrorBoundary error={error} onRetry={onRetry} />;
  }

  if (loading) {
    return <TeslaSkeleton variant="card" className={cardStyles} />;
  }

  return (
    <div className={cardStyles} data-testid={testId}>
      {children}
    </div>
  );
});
```

### 狀態管理架構
```typescript
// ✅ Zustand 狀態管理範例
interface DashboardState {
  // 資料狀態
  data: DashboardData | null;
  loading: boolean;
  error: string | null;
  
  // UI 狀態
  filters: FilterOptions;
  viewMode: 'grid' | 'list';
  
  // 行為
  actions: {
    fetchData: () => Promise<void>;
    updateFilters: (filters: Partial<FilterOptions>) => void;
    setViewMode: (mode: 'grid' | 'list') => void;
    clearError: () => void;
  };
}

const useDashboardStore = create<DashboardState>((set, get) => ({
  data: null,
  loading: false,
  error: null,
  filters: defaultFilters,
  viewMode: 'grid',
  
  actions: {
    fetchData: async () => {
      set({ loading: true, error: null });
      try {
        const data = await dashboardApi.fetchData(get().filters);
        set({ data, loading: false });
      } catch (error) {
        set({ error: error.message, loading: false });
      }
    },
    
    updateFilters: (newFilters) => {
      set((state) => ({ 
        filters: { ...state.filters, ...newFilters } 
      }));
      get().actions.fetchData();
    },
    
    setViewMode: (viewMode) => set({ viewMode }),
    clearError: () => set({ error: null }),
  },
}));
```

### TypeScript 型別設計
```typescript
// ✅ 完整的型別定義範例
namespace BusinessDomain {
  // 基礎實體型別
  export interface BaseEntity {
    id: string;
    createdAt: Date;
    updatedAt: Date;
  }

  // 業務實體
  export interface Project extends BaseEntity {
    name: string;
    accountId: string;
    stage: BusinessStage;
    revenue: number;
    probability: number;
    status: ProjectStatus;
  }

  export interface Account extends BaseEntity {
    name: string;
    industry: Industry;
    annualRevenue: number;
    decisionMakers: Contact[];
  }

  // 列舉型別
  export enum BusinessStage {
    BD = 'BD',
    FIRST_VISIT = 'FIRST_VISIT',
    SITE_SURVEY = 'SITE_SURVEY',
    PROPOSAL = 'PROPOSAL',
    QUOTATION = 'QUOTATION',
    NEGOTIATION = 'NEGOTIATION',
    CONTRACT = 'CONTRACT',
    COMPLETION = 'COMPLETION',
  }

  // 計算型別
  export interface KPIMetrics {
    conversionRate: number;
    averageDealSize: number;
    salesCycleLength: number;
    pipelineValue: number;
  }

  // 工具型別
  export type ProjectSummary = Pick<Project, 'id' | 'name' | 'stage' | 'revenue'>;
  export type CreateProjectData = Omit<Project, 'id' | 'createdAt' | 'updatedAt'>;
}
```

### 效能最佳化檢查
```typescript
// ✅ React 效能最佳化範例
import { memo, useMemo, useCallback, lazy, Suspense } from 'react';

// 動態載入重型組件
const TeslaAnalyticsChart = lazy(() => import('@/components/charts/TeslaAnalyticsChart'));

interface DashboardProps {
  data: DashboardData;
  onFilterChange: (filters: FilterOptions) => void;
}

export const Dashboard = memo<DashboardProps>(({ data, onFilterChange }) => {
  // 記憶化計算
  const processedData = useMemo(() => {
    return processBusinessData(data);
  }, [data]);

  // 記憶化回調
  const handleFilterChange = useCallback((newFilters: FilterOptions) => {
    onFilterChange(newFilters);
  }, [onFilterChange]);

  // 條件渲染優化
  const shouldShowChart = data.projects.length > 0;

  return (
    <div className="tesla-dashboard">
      <DashboardFilters onFilterChange={handleFilterChange} />
      
      {shouldShowChart && (
        <Suspense fallback={<TeslaSkeleton variant="chart" />}>
          <TeslaAnalyticsChart data={processedData} />
        </Suspense>
      )}
    </div>
  );
});
```

## 架構模式檢查

### 組件層次架構
```
src/components/
├── ui/                 # 原子組件 (Atoms)
│   ├── TeslaButton.tsx
│   ├── TeslaInput.tsx
│   └── TeslaCard.tsx
├── forms/             # 分子組件 (Molecules)  
│   ├── SearchBox.tsx
│   └── FilterPanel.tsx
├── charts/            # 有機體組件 (Organisms)
│   ├── KPIChart.tsx
│   └── TrendChart.tsx
├── dashboard/         # 模板組件 (Templates)
│   ├── DashboardLayout.tsx
│   └── DashboardGrid.tsx
└── pages/             # 頁面組件 (Pages)
    ├── HomePage.tsx
    └── AnalyticsPage.tsx
```

### 資料流架構
```typescript
// ✅ 單向資料流範例
interface DataFlowArchitecture {
  // 1. 資料獲取層
  dataServices: {
    notionApi: NotionApiService;
    businessApi: BusinessApiService;
  };
  
  // 2. 狀態管理層
  stores: {
    dashboard: DashboardStore;
    user: UserStore;
    cache: CacheStore;
  };
  
  // 3. 業務邏輯層
  businessLogic: {
    kpiCalculator: KPICalculator;
    analytics: BusinessAnalytics;
  };
  
  // 4. 展示層
  components: {
    charts: ChartComponents;
    dashboard: DashboardComponents;
    ui: UIComponents;
  };
}
```

### 錯誤處理架構
```typescript
// ✅ 階層式錯誤處理
class TeslaErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // 記錄錯誤到監控系統
    errorLogger.log(error, {
      component: 'TeslaErrorBoundary',
      errorInfo,
      timestamp: new Date().toISOString(),
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <TeslaErrorPage 
          error={this.state.error}
          onRetry={() => this.setState({ hasError: false, error: null })}
        />
      );
    }

    return this.props.children;
  }
}
```

## 程式碼品質標準

### 複雜度檢查
```typescript
// ✅ 降低循環複雜度範例
// 原本複雜的條件邏輯
const getProjectStatusBadge = (project: Project) => {
  if (project.status === 'active') {
    if (project.stage === 'NEGOTIATION') {
      return <Badge variant="warning">議價中</Badge>;
    } else if (project.stage === 'CONTRACT') {
      return <Badge variant="success">簽約</Badge>;
    }
  } else if (project.status === 'completed') {
    return <Badge variant="info">完成</Badge>;
  }
  return <Badge variant="default">待定</Badge>;
};

// ✅ 重構後的查找表方式
const PROJECT_STATUS_MAP = {
  'active-NEGOTIATION': { variant: 'warning', text: '議價中' },
  'active-CONTRACT': { variant: 'success', text: '簽約' },
  'completed': { variant: 'info', text: '完成' },
  'default': { variant: 'default', text: '待定' },
} as const;

const getProjectStatusBadge = (project: Project) => {
  const key = `${project.status}-${project.stage}` as keyof typeof PROJECT_STATUS_MAP;
  const config = PROJECT_STATUS_MAP[key] || PROJECT_STATUS_MAP.default;
  return <Badge variant={config.variant}>{config.text}</Badge>;
};
```

### 重用性設計
```typescript
// ✅ 高重用性的 Hook 設計
export function useBusinessData<T>(
  endpoint: string,
  transformer?: (data: any) => T,
  dependencies: any[] = []
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await businessApi.fetch(endpoint);
      const transformedData = transformer ? transformer(response.data) : response.data;
      setData(transformedData);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, [endpoint, transformer, ...dependencies]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}

// 使用範例
const { data: projects } = useBusinessData(
  '/api/projects',
  (data) => data.map(transformProject),
  [filters]
);
```

## 架構改善建議範本

### 架構重構建議
```markdown
🏗️ **架構改善建議**:
- 考慮將複雜的業務邏輯提取到獨立的服務層
- 建議實施更嚴格的層次分離，避免跨層直接調用
- 考慮使用依賴注入容器改善模組間的耦合
```

### 效能最佳化建議
```markdown
⚡ **效能最佳化建議**:
- 建議使用 React.memo 包裝純展示組件
- 考慮實施虛擬滾動處理大量資料列表
- 建議使用 Intersection Observer API 實施懶載入
```

### 維護性改善建議
```markdown
🔧 **維護性改善建議**:
- 建議建立統一的錯誤處理機制
- 考慮實施更完整的 TypeScript 型別覆蓋
- 建議建立程式碼品質守門員 (ESLint 規則)
```

## 審查問題範本

### 架構設計問題
- "這個變更是否符合現有的架構模式？"
- "新功能是否需要調整整體架構設計？"
- "元件間的依賴關係是否清晰且合理？"

### 擴展性問題
- "這個實作是否支援未來的功能擴展？"
- "狀態管理策略是否能夠支援更大規模的應用？"
- "API 設計是否考慮了向後相容性？"

### 技術債務問題
- "這個變更是否引入了新的技術債務？"
- "是否有機會重構現有的重複代碼？"
- "型別定義是否足夠完整且準確？"