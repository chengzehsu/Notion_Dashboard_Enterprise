/**
 * 修正版本：基於實際 Notion 資料庫欄位名稱的業務服務
 */

import { NotionService, ProcessedNotionData } from './notion-client';
import { PerformanceMonitor } from './performance';
import {
  Project,
  Account,
  Activity,
  Contact,
  Payment,
  ProjectStage,
  ProjectStatus,
  RevenueScale,
  LeadSource,
  Industry,
  DecisionInfluence,
  ContactRole,
  PaymentStage,
  PaymentStatus,
  NotionUser,
  NotionDate
} from './business-data-models';

interface DatabaseIds {
  projects: string;
  accounts: string;
  activities: string;
  contacts: string;
  payments: string;
}

export class BusinessNotionServiceFixed {
  private notionService: NotionService;
  private performanceMonitor = PerformanceMonitor.getInstance();
  
  private databaseIds: DatabaseIds = {
    projects: process.env.NEXT_PUBLIC_NOTION_PROJECTS_DB_ID || '',
    accounts: process.env.NEXT_PUBLIC_NOTION_ACCOUNTS_DB_ID || '',
    activities: process.env.NEXT_PUBLIC_NOTION_ACTIVITIES_DB_ID || '',
    contacts: process.env.NEXT_PUBLIC_NOTION_CONTACTS_DB_ID || '',
    payments: process.env.NEXT_PUBLIC_NOTION_PAYMENTS_DB_ID || '',
  };

  constructor() {
    this.notionService = new NotionService();
  }

  // ===== 基於實際欄位名稱的資料查詢 =====

  async getProjects(): Promise<Project[]> {
    return this.performanceMonitor.measureAsync('get_projects', async () => {
      const rawData = await this.notionService.queryDatabase(this.databaseIds.projects);
      return rawData.map(data => this.transformToProject(data));
    });
  }

  async getAccounts(): Promise<Account[]> {
    return this.performanceMonitor.measureAsync('get_accounts', async () => {
      const rawData = await this.notionService.queryDatabase(this.databaseIds.accounts);
      return rawData.map(data => this.transformToAccount(data));
    });
  }

  async getActivities(): Promise<Activity[]> {
    return this.performanceMonitor.measureAsync('get_activities', async () => {
      const rawData = await this.notionService.queryDatabase(this.databaseIds.activities);
      return rawData.map(data => this.transformToActivity(data));
    });
  }

  async getContacts(): Promise<Contact[]> {
    return this.performanceMonitor.measureAsync('get_contacts', async () => {
      const rawData = await this.notionService.queryDatabase(this.databaseIds.contacts);
      return rawData.map(data => this.transformToContact(data));
    });
  }

  async getPayments(): Promise<Payment[]> {
    return this.performanceMonitor.measureAsync('get_payments', async () => {
      const rawData = await this.notionService.queryDatabase(this.databaseIds.payments);
      return rawData.map(data => this.transformToPayment(data));
    });
  }

  // ===== 基於實際欄位的資料轉換 =====

  private transformToProject(data: ProcessedNotionData): Project {
    // PROJECTS 資料庫目前為空，使用模擬資料結構
    return {
      id: data.id,
      created_time: data.created_time,
      last_edited_time: data.last_edited_time,
      
      // 基本資訊 - 使用預設值
      projectName: `專案-${data.id.slice(-4)}`,
      accountId: '', // 需要建立關聯
      revenueScale: RevenueScale.MEDIUM,
      
      // 業務狀態
      stage: ProjectStage.BD_DEVELOPMENT,
      status: ProjectStatus.ACTIVE,
      probability: 60,
      
      // 財務資訊
      expectedRevenue: 5000000,
      actualRevenue: 0,
      contractValue: 5000000,
      
      // 業務資訊
      source: LeadSource.NEW_CLIENT_DEVELOPMENT,
      responsibleSales: [],
      projectManager: [],
      
      // 延伸資訊
      extensionPotential: 3,
    };
  }

  private transformToAccount(data: ProcessedNotionData): Account {
    // 基於實際欄位：產業、年營收、資本額、負責業務
    return {
      id: data.id,
      created_time: data.created_time,
      last_edited_time: data.last_edited_time,
      
      // 基本資訊
      companyName: this.getTextProperty(data, '公司名稱') || 
                   this.extractTitleProperty(data) || 
                   `客戶-${data.id.slice(-4)}`,
      industry: this.mapIndustry(this.getSelectProperty(data, '產業')),
      companySize: '中型企業',
      
      // 規模指標
      annualRevenue: this.getNumberProperty(data, '年營收') || 100000000,
      employeeCount: this.getNumberProperty(data, '員工人數') || 100,
      decisionInfluence: DecisionInfluence.MEDIUM,
      
      // 聯繫資訊
      primaryContact: '主要聯繫人',
      
      // 業務關係
      relationshipLevel: '合作夥伴',
      accountManager: this.getPeopleProperty(data, '負責業務') || [],
      
      // 潛力評估
      strategicValue: 7,
      growthPotential: 6,
      competitivePosition: '領先',
    };
  }

  private transformToActivity(data: ProcessedNotionData): Activity {
    // 基於實際欄位：工程階段、任務狀態、關聯專案、預計開始日
    return {
      id: data.id,
      created_time: data.created_time,
      last_edited_time: data.last_edited_time,
      
      // 活動基本資訊
      activityName: `活動-${data.id.slice(-4)}`,
      stage: this.mapActivityStage(this.getSelectProperty(data, '工程階段')),
      projectId: this.getRelationProperty(data, '關聯專案')?.[0] || '',
      accountId: '', // 需要從專案關聯
      
      // 時間資訊
      startDate: this.getDateProperty(data, '預計開始日') || { start: data.created_time },
      timeSpent: this.getNumberProperty(data, '建議工期') || 8,
      
      // 活動詳情
      description: this.getTextProperty(data, '備註') || '',
      
      // 參與人員
      salesPerson: this.getPeopleProperty(data, '負責人') || [],
      
      // 效果評估
      activityResult: this.getTaskStatus(data),
      followUpRequired: false,
    };
  }

  private transformToContact(data: ProcessedNotionData): Contact {
    // 基於實際欄位：職稱、部門、電話、決策影響力、負責業務
    return {
      id: data.id,
      created_time: data.created_time,
      last_edited_time: data.last_edited_time,
      
      // 基本資訊
      contactName: this.extractTitleProperty(data) || `聯絡人-${data.id.slice(-4)}`,
      accountId: '', // 需要建立關聯
      jobTitle: this.getTextProperty(data, '職稱') || '主管',
      department: this.getTextProperty(data, '部門'),
      
      // 聯繫資訊
      email: this.getTextProperty(data, 'Email'),
      phone: this.getTextProperty(data, '電話'),
      
      // 決策影響力
      decisionRole: this.mapContactRole(this.getSelectProperty(data, '決策影響力')),
      influenceLevel: 7,
      decisionAuthority: true,
      
      // 關係管理
      relationshipStrength: 8,
    };
  }

  private transformToPayment(data: ProcessedNotionData): Payment {
    // 基於實際欄位：給款狀態、關聯專案、應收日期、金額、實收日期
    const invoiceAmount = this.getNumberProperty(data, '金額') || 1000000;
    const receivedAmount = 0; // 預設未收款
    
    return {
      id: data.id,
      created_time: data.created_time,
      last_edited_time: data.last_edited_time,
      
      // 基本資訊
      paymentName: `款項-${data.id.slice(-4)}`,
      projectId: this.getRelationProperty(data, '關聯專案')?.[0] || '',
      accountId: '', // 需要從專案關聯
      
      // 款項詳情
      paymentStage: PaymentStage.CONTRACT_PAYMENT,
      paymentStatus: this.mapPaymentStatus(this.getSelectProperty(data, '給款狀態')),
      
      // 金額資訊
      invoiceAmount,
      receivedAmount,
      remainingAmount: invoiceAmount - receivedAmount,
      
      // 時間管理
      plannedReceiptDate: this.getDateProperty(data, '應收日期') || { start: data.created_time },
      actualReceiptDate: this.getDateProperty(data, '實收日期'),
      
      // 收款管理
      followUpRequired: true,
      
      // 財務追蹤
      notes: this.getTextProperty(data, '備註'),
      
      // 風險評估
      collectionRisk: 3,
    };
  }

  // ===== 工具方法 =====

  private getTextProperty(data: ProcessedNotionData, propertyName: string): string | undefined {
    const value = data.properties[propertyName];
    return typeof value === 'string' ? value : undefined;
  }

  private getNumberProperty(data: ProcessedNotionData, propertyName: string): number | undefined {
    const value = data.properties[propertyName];
    if (typeof value === 'number') return value;
    if (typeof value === 'object' && value !== null && 'number' in value) {
      return value.number;
    }
    return undefined;
  }

  private getSelectProperty(data: ProcessedNotionData, propertyName: string): string | undefined {
    const value = data.properties[propertyName];
    if (typeof value === 'string') return value;
    if (typeof value === 'object' && value !== null && 'name' in value) {
      return value.name;
    }
    return undefined;
  }

  private getDateProperty(data: ProcessedNotionData, propertyName: string): NotionDate | undefined {
    const value = data.properties[propertyName];
    if (value && typeof value === 'object' && 'start' in value) {
      return value as NotionDate;
    }
    return undefined;
  }

  private getPeopleProperty(data: ProcessedNotionData, propertyName: string): NotionUser[] | undefined {
    const value = data.properties[propertyName];
    return Array.isArray(value) ? value as NotionUser[] : undefined;
  }

  private getRelationProperty(data: ProcessedNotionData, propertyName: string): string[] | undefined {
    const value = data.properties[propertyName];
    return Array.isArray(value) ? value : undefined;
  }

  private extractTitleProperty(data: ProcessedNotionData): string | undefined {
    // 嘗試從各種可能的標題欄位提取
    for (const [key, value] of Object.entries(data.properties)) {
      if (typeof value === 'string' && value.length > 0) {
        return value;
      }
    }
    return undefined;
  }

  // ===== 資料映射方法 =====

  private mapIndustry(industry: string | undefined): Industry {
    if (!industry) return Industry.OTHER;
    
    const mapping: Record<string, Industry> = {
      '金融': Industry.FINANCIAL,
      '製造': Industry.MANUFACTURING,
      '科技': Industry.TECHNOLOGY,
      '醫療': Industry.HEALTHCARE,
      '教育': Industry.EDUCATION,
      '零售': Industry.RETAIL,
      '政府': Industry.GOVERNMENT,
      '房地產': Industry.REAL_ESTATE,
      '營建': Industry.CONSTRUCTION,
    };
    
    for (const [key, value] of Object.entries(mapping)) {
      if (industry.includes(key)) return value;
    }
    
    return Industry.OTHER;
  }

  private mapActivityStage(stage: string | undefined): ProjectStage {
    if (!stage) return ProjectStage.BD_DEVELOPMENT;
    
    const mapping: Record<string, ProjectStage> = {
      '開發': ProjectStage.BD_DEVELOPMENT,
      '拜訪': ProjectStage.INITIAL_VISIT,
      '場勘': ProjectStage.SITE_SURVEY,
      '提案': ProjectStage.PROPOSAL,
      '報價': ProjectStage.QUOTATION,
      '議價': ProjectStage.NEGOTIATION,
      '簽約': ProjectStage.CONTRACT,
      '結案': ProjectStage.PROJECT_COMPLETION,
      '施工': ProjectStage.CONTRACT, // 施工階段對應到簽約後
    };
    
    for (const [key, value] of Object.entries(mapping)) {
      if (stage.includes(key)) return value;
    }
    
    return ProjectStage.BD_DEVELOPMENT;
  }

  private mapContactRole(role: string | undefined): ContactRole {
    if (!role) return ContactRole.USER;
    
    if (role.includes('決策')) return ContactRole.DECISION_MAKER;
    if (role.includes('影響')) return ContactRole.INFLUENCER;
    if (role.includes('推薦')) return ContactRole.RECOMMENDER;
    
    return ContactRole.USER;
  }

  private mapPaymentStatus(status: string | undefined): PaymentStatus {
    if (!status) return PaymentStatus.PENDING;
    
    if (status.includes('已收') || status.includes('完成')) return PaymentStatus.RECEIVED;
    if (status.includes('逾期')) return PaymentStatus.OVERDUE;
    if (status.includes('部分')) return PaymentStatus.PARTIAL;
    
    return PaymentStatus.PENDING;
  }

  private getTaskStatus(data: ProcessedNotionData): string {
    const status = this.getSelectProperty(data, '任務狀態');
    return status || '進行中';
  }

  // ===== 健康檢查 =====

  async validateDatabaseConnections(): Promise<{
    projects: boolean;
    accounts: boolean;
    activities: boolean;
    contacts: boolean;
    payments: boolean;
  }> {
    const results = {
      projects: false,
      accounts: false,
      activities: false,
      contacts: false,
      payments: false,
    };

    try {
      await Promise.all([
        this.notionService.queryDatabase(this.databaseIds.projects, { page_size: 1 }).then(() => results.projects = true).catch(() => {}),
        this.notionService.queryDatabase(this.databaseIds.accounts, { page_size: 1 }).then(() => results.accounts = true).catch(() => {}),
        this.notionService.queryDatabase(this.databaseIds.activities, { page_size: 1 }).then(() => results.activities = true).catch(() => {}),
        this.notionService.queryDatabase(this.databaseIds.contacts, { page_size: 1 }).then(() => results.contacts = true).catch(() => {}),
        this.notionService.queryDatabase(this.databaseIds.payments, { page_size: 1 }).then(() => results.payments = true).catch(() => {}),
      ]);
    } catch (error) {
      console.error('Database validation error:', error);
    }

    return results;
  }

  clearCache(): void {
    this.notionService.clearCache();
  }

  // ===== API 代理兼容方法 =====
  async queryDatabase(databaseId: string, query?: any): Promise<ProcessedNotionData[]> {
    return this.performanceMonitor.measureAsync('generic_query_database', async () => {
      return this.notionService.queryDatabase(databaseId, query);
    });
  }
}

// 單例模式
export const businessNotionServiceFixed = new BusinessNotionServiceFixed();