/**
 * 企業級業務資料庫的 TypeScript 資料模型定義
 * 基於用戶的 5 個核心 Notion 資料庫：專案總表、客戶總表、業務推進、利害關係人、款項進度
 */

// ===== 基礎類型定義 =====

export interface BaseEntity {
  id: string;
  created_time: string;
  last_edited_time: string;
}

export interface NotionUser {
  id: string;
  name: string;
  avatar_url?: string;
}

export interface NotionDate {
  start: string;
  end?: string;
}

// ===== 業務領域 Enums =====

export enum ProjectStage {
  BD_DEVELOPMENT = 'BD/開發',
  INITIAL_VISIT = '初次拜訪',
  SITE_SURVEY = '場勘',
  PROPOSAL = '提案',
  QUOTATION = '報價',
  NEGOTIATION = '議價',
  CONTRACT = '簽約',
  PROJECT_COMPLETION = '結案'
}

export enum ProjectStatus {
  ACTIVE = '進行中',
  COMPLETED = '已完成',
  CANCELLED = '已取消',
  ON_HOLD = '暫停'
}

export enum RevenueScale {
  MICRO = '特小型',
  SMALL = '小型',
  MEDIUM = '中型',
  LARGE = '大型', 
  MEGA = '巨型'
}

export enum LeadSource {
  NEW_CLIENT_DEVELOPMENT = '新客戶-主動開發',
  NEW_CLIENT_REFERRAL = '新客戶-轉介',
  EXISTING_CLIENT_REFERRAL = '既有客戶-轉介',
  EXISTING_CLIENT_EXPANSION = '既有客戶-延伸',
  MARKETING_CAMPAIGN = '行銷活動',
  PARTNERSHIP = '合作夥伴',
  GOVERNMENT_TENDER = '政府標案',
  OTHER = '其他'
}

export enum Industry {
  FINANCIAL = '金融業',
  MANUFACTURING = '製造業',
  TECHNOLOGY = '科技業',
  HEALTHCARE = '醫療業',
  EDUCATION = '教育業',
  RETAIL = '零售業',
  GOVERNMENT = '政府機構',
  NON_PROFIT = '非營利組織',
  REAL_ESTATE = '房地產',
  CONSTRUCTION = '營建業',
  OTHER = '其他'
}

export enum DecisionInfluence {
  HIGH = '高',
  MEDIUM = '中',
  LOW = '低'
}

export enum ContactRole {
  DECISION_MAKER = '決策者',
  INFLUENCER = '影響者',
  USER = '使用者',
  RECOMMENDER = '推薦者',
  GATEKEEPER = '把關者'
}

export enum PaymentStage {
  CONTRACT_PAYMENT = '簽約款',
  PROGRESS_PAYMENT = '進度款',
  MILESTONE_PAYMENT = '里程碑款',
  FINAL_PAYMENT = '尾款',
  MAINTENANCE_FEE = '維護費'
}

export enum PaymentStatus {
  PENDING = '待收',
  INVOICED = '已請款',
  RECEIVED = '已收',
  OVERDUE = '逾期',
  PARTIAL = '部分收款'
}

// ===== 核心實體模型 =====

/**
 * 專案總表 (Projects) - 核心 Opportunity 資料庫
 */
export interface Project extends BaseEntity {
  // 基本資訊
  projectName: string; // 專案名稱 (Title)
  accountId: string; // 客戶 (Relation to Account)
  revenueScale: RevenueScale; // 營收規模
  
  // 業務狀態
  stage: ProjectStage; // 目前階段
  status: ProjectStatus; // 專案狀態
  probability: number; // 成案率 (0-100)
  
  // 財務資訊
  expectedRevenue: number; // 預期收入
  actualRevenue: number; // 實際收入
  contractValue: number; // 合約價值
  
  // 業務資訊
  source: LeadSource; // 來源
  responsibleSales: NotionUser[]; // 責任業務
  projectManager: NotionUser[]; // 專案經理
  
  // 時間軸
  startDate?: NotionDate; // 開始日期
  expectedCloseDate?: NotionDate; // 預期結案日期
  actualCloseDate?: NotionDate; // 實際結案日期
  
  // 延伸資訊
  extensionPotential: number; // 有多少場域可以延伸
  competitorInfo?: string; // 競爭對手資訊
  riskAssessment?: string; // 風險評估
  
  // 計算欄位
  daysInPipeline?: number; // 在 Pipeline 中的天數
  conversionProbability?: number; // 轉化機率預測
}

/**
 * 客戶總表 (Accounts)
 */
export interface Account extends BaseEntity {
  // 基本資訊
  companyName: string; // 客戶名稱 (Title)
  industry: Industry; // 產業
  companySize: string; // 公司規模描述
  
  // 規模指標
  annualRevenue: number; // 年營收
  employeeCount: number; // 員工人數
  decisionInfluence: DecisionInfluence; // 決策影響力
  
  // 聯繫資訊
  primaryContact: string; // 主要聯繫人
  address?: string; // 地址
  website?: string; // 網站
  
  // 業務關係
  relationshipLevel: string; // 關係程度
  accountManager: NotionUser[]; // 客戶經理
  lastContactDate?: NotionDate; // 最後聯繫日期
  
  // 潛力評估
  strategicValue: number; // 戰略價值 (1-10)
  growthPotential: number; // 成長潛力 (1-10)
  competitivePosition: string; // 競爭地位
  
  // 統計資訊
  totalProjects?: number; // 總專案數
  totalRevenue?: number; // 總營收貢獻
  avgProjectValue?: number; // 平均專案價值
  customerLifetimeValue?: number; // 客戶終生價值
}

/**
 * 業務推進 (Activities) - 日常業務活動記錄
 */
export interface Activity extends BaseEntity {
  // 活動基本資訊
  activityName?: string; // 活動名稱
  stage: ProjectStage; // 業務階段
  projectId: string; // 關聯專案 (Relation to Project)
  accountId: string; // 關聯客戶 (Relation to Account)
  
  // 時間資訊
  startDate: NotionDate; // 開始日期
  actualEndDate?: NotionDate; // 實際結束日期
  plannedDuration?: number; // 計劃持續時間(天)
  actualDuration?: number; // 實際持續時間(天)
  timeSpent: number; // 花費時數
  
  // 活動詳情
  description?: string; // 活動描述
  outcome?: string; // 活動結果
  nextAction?: string; // 下一步行動
  
  // 參與人員
  salesPerson: NotionUser[]; // 業務人員
  participants?: NotionUser[]; // 參與人員
  
  // 效果評估
  activityResult: string; // 活動結果 (成功/失敗/部分成功)
  customerFeedback?: string; // 客戶回饋
  followUpRequired: boolean; // 需要後續追蹤
  
  // 成本效益
  activityCost?: number; // 活動成本
  potentialValue?: number; // 潛在價值
  efficiency?: number; // 效率評分 (1-10)
}

/**
 * 利害關係人 (Contacts)
 */
export interface Contact extends BaseEntity {
  // 基本資訊
  contactName: string; // 姓名 (Title)
  accountId: string; // 所屬客戶 (Relation to Account)
  jobTitle: string; // 職稱
  department?: string; // 部門
  
  // 聯繫資訊
  email?: string; // 電子郵件
  phone?: string; // 電話
  mobile?: string; // 手機
  
  // 決策影響力
  decisionRole: ContactRole; // 決策影響力
  influenceLevel: number; // 影響力等級 (1-10)
  decisionAuthority: boolean; // 是否有決策權
  budgetAuthority?: number; // 預算權限
  
  // 關係管理
  relationshipStrength: number; // 關係強度 (1-10)
  lastContactDate?: NotionDate; // 最後聯繫日期
  preferredContactMethod?: string; // 偏好聯繫方式
  
  // 個人偏好
  communicationStyle?: string; // 溝通風格
  interests?: string; // 興趣愛好
  concerns?: string; // 主要關切點
  
  // 專案參與
  involvedProjects?: string[]; // 參與的專案 (Relation to Projects)
  keyProjects?: number; // 關鍵專案數量
}

/**
 * 款項進度 (Payments)
 */
export interface Payment extends BaseEntity {
  // 基本資訊
  paymentName?: string; // 款項名稱
  projectId: string; // 關聯專案 (Relation to Project)
  accountId: string; // 關聯客戶 (Relation to Account)
  
  // 款項詳情
  paymentStage: PaymentStage; // 款項階段
  paymentStatus: PaymentStatus; // 款項狀態
  
  // 金額資訊
  invoiceAmount: number; // 應收金額
  receivedAmount: number; // 實收金額
  remainingAmount?: number; // 待收金額
  
  // 時間管理
  plannedReceiptDate: NotionDate; // 預期收款日
  actualReceiptDate?: NotionDate; // 實際收款日
  invoiceDate?: NotionDate; // 發票日期
  
  // 收款管理
  overdueDays?: number; // 逾期天數
  followUpRequired: boolean; // 需要催收
  lastFollowUpDate?: NotionDate; // 最後催收日期
  
  // 財務追蹤
  paymentMethod?: string; // 付款方式
  reference?: string; // 付款參考號
  notes?: string; // 備註
  
  // 風險評估
  collectionRisk: number; // 收款風險 (1-10)
  creditRating?: string; // 信用評級
}

// ===== 分析和報告模型 =====

/**
 * 8階段轉化率分析
 */
export interface StageConversionMetrics {
  stage: ProjectStage;
  stageOrder: number; // 階段順序
  projectCount: number; // 該階段專案數
  totalValue: number; // 該階段總價值
  conversionRate: number; // 轉化率 (到下一階段)
  avgStayDuration: number; // 平均停留時間(天)
  dropoutRate: number; // 流失率
  stageHealth: 'healthy' | 'warning' | 'critical'; // 階段健康度
}

/**
 * 客戶價值矩陣
 */
export interface CustomerValueMatrix {
  accountId: string;
  companyName: string;
  totalValue: number; // 總價值
  opportunityScore: number; // 機會評分
  category: 'strategic' | 'development' | 'maintain' | 'monitor'; // 客戶分類
  recommendedAction: string; // 建議行動
}

/**
 * 業務活動效率分析
 */
export interface ActivityEfficiencyMetrics {
  salesPerson: string;
  totalTimeSpent: number; // 總投入時間
  totalRevenue: number; // 總營收
  revenuePerHour: number; // 每小時營收
  activityCount: number; // 活動次數
  conversionRate: number; // 轉化率
  efficiency: 'high' | 'medium' | 'low'; // 效率評級
}

/**
 * Pipeline 健康度指標
 */
export interface PipelineHealthMetrics {
  totalPipelineValue: number; // Pipeline 總價值
  weightedPipelineValue: number; // 加權 Pipeline 價值
  averageDealSize: number; // 平均交易規模
  velocityMetrics: {
    avgTimePerStage: { [stage in ProjectStage]: number }; // 各階段平均時間
    totalCycleTime: number; // 總週期時間
    fastestDeal: number; // 最快成交時間
    slowestDeal: number; // 最慢成交時間
  };
  healthScore: number; // 健康評分 (0-100)
  riskFactors: string[]; // 風險因素
  recommendations: string[]; // 改善建議
}

// ===== 查詢和過濾器類型 =====

export interface ProjectFilters {
  stages?: ProjectStage[];
  statuses?: ProjectStatus[];
  sources?: LeadSource[];
  revenueScales?: RevenueScale[];
  responsibleSales?: string[];
  dateRange?: {
    startDate: string;
    endDate: string;
  };
  minRevenue?: number;
  maxRevenue?: number;
  minProbability?: number;
}

export interface ActivityFilters {
  stages?: ProjectStage[];
  salesPersons?: string[];
  projectIds?: string[];
  dateRange?: {
    startDate: string;
    endDate: string;
  };
  minTimeSpent?: number;
  activityResults?: string[];
}

export interface PaymentFilters {
  paymentStages?: PaymentStage[];
  paymentStatuses?: PaymentStatus[];
  projectIds?: string[];
  overdue?: boolean;
  amountRange?: {
    min: number;
    max: number;
  };
  dateRange?: {
    startDate: string;
    endDate: string;
  };
}

// ===== 工具類型 =====

export type DatabaseType = 'projects' | 'accounts' | 'activities' | 'contacts' | 'payments';

export interface DatabaseConfig {
  id: string;
  name: string;
  type: DatabaseType;
  description: string;
}

export interface BusinessDataSummary {
  projects: {
    total: number;
    byStage: { [stage in ProjectStage]?: number };
    totalValue: number;
  };
  accounts: {
    total: number;
    byIndustry: { [industry in Industry]?: number };
    avgRevenue: number;
  };
  activities: {
    total: number;
    totalTimeSpent: number;
    byStage: { [stage in ProjectStage]?: number };
  };
  payments: {
    total: number;
    totalInvoiced: number;
    totalReceived: number;
    overdue: number;
  };
}

// ===== 導出所有類型 =====
// NotionUser, NotionDate, BaseEntity 已在文件開頭定義並導出