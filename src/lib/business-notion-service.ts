/**
 * 企業級業務資料庫的 Notion 服務
 * 使用 API 代理處理 5 個核心業務資料庫的查詢和轉換，解決 CORS 問題
 */

import { businessApiClient } from './business-api-client';
import { PerformanceMonitor } from './performance';
import { ProcessedNotionData } from './notion-client';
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
  DatabaseType,
  ProjectFilters,
  ActivityFilters,
  PaymentFilters,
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

export class BusinessNotionService {
  private performanceMonitor = PerformanceMonitor.getInstance();
  
  private databaseIds: DatabaseIds = {
    projects: process.env.NEXT_PUBLIC_NOTION_PROJECTS_DB_ID || '',
    accounts: process.env.NEXT_PUBLIC_NOTION_ACCOUNTS_DB_ID || '',
    activities: process.env.NEXT_PUBLIC_NOTION_ACTIVITIES_DB_ID || '',
    contacts: process.env.NEXT_PUBLIC_NOTION_CONTACTS_DB_ID || '',
    payments: process.env.NEXT_PUBLIC_NOTION_PAYMENTS_DB_ID || '',
  };

  constructor() {
    // 驗證必要的環境變數
    const missingIds = Object.entries(this.databaseIds)
      .filter(([_, id]) => !id)
      .map(([key, _]) => key);
    
    if (missingIds.length > 0) {
      throw new Error(`Missing database IDs: ${missingIds.join(', ')}`);
    }
  }

  // ===== 專案資料庫查詢 =====

  async getProjects(filters?: ProjectFilters): Promise<Project[]> {
    return this.performanceMonitor.measureAsync('get_projects', async () => {
      const query = this.buildProjectQuery(filters);
      const rawData = await businessApiClient.queryDatabase(this.databaseIds.projects, query);
      return rawData.map(data => this.transformToProject(data));
    });
  }

  async getProjectById(projectId: string): Promise<Project | null> {
    return this.performanceMonitor.measureAsync('get_project_by_id', async () => {
      const query = {
        filter: {
          property: 'ID',
          rich_text: { equals: projectId }
        }
      };
      const rawData = await businessApiClient.queryDatabase(this.databaseIds.projects, query);
      return rawData.length > 0 ? this.transformToProject(rawData[0]) : null;
    });
  }

  async getProjectsByAccount(accountId: string): Promise<Project[]> {
    return this.performanceMonitor.measureAsync('get_projects_by_account', async () => {
      const query = {
        filter: {
          property: '客戶',
          relation: { contains: accountId }
        }
      };
      const rawData = await businessApiClient.queryDatabase(this.databaseIds.projects, query);
      return rawData.map(data => this.transformToProject(data));
    });
  }

  async getProjectsByStage(stage: ProjectStage): Promise<Project[]> {
    return this.performanceMonitor.measureAsync('get_projects_by_stage', async () => {
      const query = {
        filter: {
          property: '目前階段',
          select: { equals: stage }
        }
      };
      const rawData = await businessApiClient.queryDatabase(this.databaseIds.projects, query);
      return rawData.map(data => this.transformToProject(data));
    });
  }

  // ===== 客戶資料庫查詢 =====

  async getAccounts(): Promise<Account[]> {
    return this.performanceMonitor.measureAsync('get_accounts', async () => {
      const rawData = await businessApiClient.queryDatabase(this.databaseIds.accounts);
      return rawData.map(data => this.transformToAccount(data));
    });
  }

  async getAccountById(accountId: string): Promise<Account | null> {
    return this.performanceMonitor.measureAsync('get_account_by_id', async () => {
      const query = {
        filter: {
          property: 'ID',
          rich_text: { equals: accountId }
        }
      };
      const rawData = await businessApiClient.queryDatabase(this.databaseIds.accounts, query);
      return rawData.length > 0 ? this.transformToAccount(rawData[0]) : null;
    });
  }

  async getAccountsByIndustry(industry: Industry): Promise<Account[]> {
    return this.performanceMonitor.measureAsync('get_accounts_by_industry', async () => {
      const query = {
        filter: {
          property: '產業',
          select: { equals: industry }
        }
      };
      const rawData = await businessApiClient.queryDatabase(this.databaseIds.accounts, query);
      return rawData.map(data => this.transformToAccount(data));
    });
  }

  // ===== 業務推進查詢 =====

  async getActivities(filters?: ActivityFilters): Promise<Activity[]> {
    return this.performanceMonitor.measureAsync('get_activities', async () => {
      const query = this.buildActivityQuery(filters);
      const rawData = await businessApiClient.queryDatabase(this.databaseIds.activities, query);
      return rawData.map(data => this.transformToActivity(data));
    });
  }

  async getActivitiesByProject(projectId: string): Promise<Activity[]> {
    return this.performanceMonitor.measureAsync('get_activities_by_project', async () => {
      const query = {
        filter: {
          property: '關聯專案',
          relation: { contains: projectId }
        },
        sorts: [{
          property: '開始日期',
          direction: 'ascending'
        }]
      };
      const rawData = await businessApiClient.queryDatabase(this.databaseIds.activities, query);
      return rawData.map(data => this.transformToActivity(data));
    });
  }

  async getActivitiesBySalesPerson(salesPersonId: string): Promise<Activity[]> {
    return this.performanceMonitor.measureAsync('get_activities_by_sales_person', async () => {
      const query = {
        filter: {
          property: '業務名稱',
          people: { contains: salesPersonId }
        }
      };
      const rawData = await businessApiClient.queryDatabase(this.databaseIds.activities, query);
      return rawData.map(data => this.transformToActivity(data));
    });
  }

  // ===== 利害關係人查詢 =====

  async getContacts(): Promise<Contact[]> {
    return this.performanceMonitor.measureAsync('get_contacts', async () => {
      const rawData = await businessApiClient.queryDatabase(this.databaseIds.contacts);
      return rawData.map(data => this.transformToContact(data));
    });
  }

  async getContactsByAccount(accountId: string): Promise<Contact[]> {
    return this.performanceMonitor.measureAsync('get_contacts_by_account', async () => {
      const query = {
        filter: {
          property: '所屬客戶',
          relation: { contains: accountId }
        }
      };
      const rawData = await businessApiClient.queryDatabase(this.databaseIds.contacts, query);
      return rawData.map(data => this.transformToContact(data));
    });
  }

  async getContactsByRole(role: ContactRole): Promise<Contact[]> {
    return this.performanceMonitor.measureAsync('get_contacts_by_role', async () => {
      const query = {
        filter: {
          property: '決策影響力',
          select: { equals: role }
        }
      };
      const rawData = await businessApiClient.queryDatabase(this.databaseIds.contacts, query);
      return rawData.map(data => this.transformToContact(data));
    });
  }

  // ===== 款項進度查詢 =====

  async getPayments(filters?: PaymentFilters): Promise<Payment[]> {
    return this.performanceMonitor.measureAsync('get_payments', async () => {
      const query = this.buildPaymentQuery(filters);
      const rawData = await businessApiClient.queryDatabase(this.databaseIds.payments, query);
      return rawData.map(data => this.transformToPayment(data));
    });
  }

  async getPaymentsByProject(projectId: string): Promise<Payment[]> {
    return this.performanceMonitor.measureAsync('get_payments_by_project', async () => {
      const query = {
        filter: {
          property: '關聯專案',
          relation: { contains: projectId }
        },
        sorts: [{
          property: '預期收款日',
          direction: 'ascending'
        }]
      };
      const rawData = await businessApiClient.queryDatabase(this.databaseIds.payments, query);
      return rawData.map(data => this.transformToPayment(data));
    });
  }

  async getOverduePayments(): Promise<Payment[]> {
    return this.performanceMonitor.measureAsync('get_overdue_payments', async () => {
      const today = new Date().toISOString().split('T')[0];
      const query = {
        filter: {
          and: [
            {
              property: '款項狀態',
              select: { does_not_equal: '已收' }
            },
            {
              property: '預期收款日',
              date: { before: today }
            }
          ]
        }
      };
      const rawData = await businessApiClient.queryDatabase(this.databaseIds.payments, query);
      return rawData.map(data => this.transformToPayment(data));
    });
  }

  // ===== 跨資料庫關聯查詢 =====

  /**
   * 獲取完整的專案資訊，包括關聯的客戶、活動、聯繫人和付款資訊
   */
  async getProjectWithDetails(projectId: string): Promise<{
    project: Project | null;
    account: Account | null;
    activities: Activity[];
    contacts: Contact[];
    payments: Payment[];
  }> {
    return this.performanceMonitor.measureAsync('get_project_with_details', async () => {
      const project = await this.getProjectById(projectId);
      if (!project) {
        return {
          project: null,
          account: null,
          activities: [],
          contacts: [],
          payments: []
        };
      }

      const [account, activities, contacts, payments] = await Promise.all([
        this.getAccountById(project.accountId),
        this.getActivitiesByProject(projectId),
        project.accountId ? this.getContactsByAccount(project.accountId) : Promise.resolve([]),
        this.getPaymentsByProject(projectId)
      ]);

      return {
        project,
        account,
        activities,
        contacts,
        payments
      };
    });
  }

  /**
   * 獲取客戶的完整資訊，包括所有相關專案和聯繫人
   */
  async getAccountWithDetails(accountId: string): Promise<{
    account: Account | null;
    projects: Project[];
    contacts: Contact[];
    totalRevenue: number;
    activeProjects: number;
  }> {
    return this.performanceMonitor.measureAsync('get_account_with_details', async () => {
      const [account, projects, contacts] = await Promise.all([
        this.getAccountById(accountId),
        this.getProjectsByAccount(accountId),
        this.getContactsByAccount(accountId)
      ]);

      const totalRevenue = projects.reduce((sum, project) => sum + (project.actualRevenue || 0), 0);
      const activeProjects = projects.filter(project => 
        [ProjectStatus.ACTIVE].includes(project.status)
      ).length;

      return {
        account,
        projects,
        contacts,
        totalRevenue,
        activeProjects
      };
    });
  }

  // ===== 查詢建構器 =====

  private buildProjectQuery(filters?: ProjectFilters) {
    if (!filters) return undefined;

    const conditions: any[] = [];

    if (filters.stages?.length) {
      conditions.push({
        property: '目前階段',
        select: { equals: filters.stages[0] } // 簡化處理，實際應支援多選
      });
    }

    if (filters.statuses?.length) {
      conditions.push({
        property: '專案狀態',
        select: { equals: filters.statuses[0] }
      });
    }

    if (filters.minRevenue) {
      conditions.push({
        property: '預期收入',
        number: { greater_than_or_equal_to: filters.minRevenue }
      });
    }

    if (filters.maxRevenue) {
      conditions.push({
        property: '預期收入',
        number: { less_than_or_equal_to: filters.maxRevenue }
      });
    }

    return conditions.length > 0 ? { filter: { and: conditions } } : undefined;
  }

  private buildActivityQuery(filters?: ActivityFilters) {
    if (!filters) return undefined;

    const conditions: any[] = [];

    if (filters.stages?.length) {
      conditions.push({
        property: '業務階段',
        select: { equals: filters.stages[0] }
      });
    }

    if (filters.dateRange) {
      conditions.push({
        property: '開始日期',
        date: {
          on_or_after: filters.dateRange.startDate,
          on_or_before: filters.dateRange.endDate
        }
      });
    }

    return conditions.length > 0 ? { filter: { and: conditions } } : undefined;
  }

  private buildPaymentQuery(filters?: PaymentFilters) {
    if (!filters) return undefined;

    const conditions: any[] = [];

    if (filters.paymentStatuses?.length) {
      conditions.push({
        property: '款項狀態',
        select: { equals: filters.paymentStatuses[0] }
      });
    }

    if (filters.overdue) {
      const today = new Date().toISOString().split('T')[0];
      conditions.push({
        and: [
          {
            property: '款項狀態',
            select: { does_not_equal: '已收' }
          },
          {
            property: '預期收款日',
            date: { before: today }
          }
        ]
      });
    }

    return conditions.length > 0 ? { filter: { and: conditions } } : undefined;
  }

  // ===== 資料轉換方法 =====

  private transformToProject(data: ProcessedNotionData): Project {
    return {
      id: data.id,
      created_time: data.created_time,
      last_edited_time: data.last_edited_time,
      
      // 基本資訊
      projectName: this.getTextProperty(data, '專案名稱') || '',
      accountId: this.getTextProperty(data, '客戶名稱') || '', // 修正：使用客戶名稱作為暫時的客戶ID
      revenueScale: this.getSelectProperty(data, '營收規模') as RevenueScale || RevenueScale.SMALL,
      
      // 業務狀態
      stage: this.getSelectProperty(data, '業務推進階段') as ProjectStage || ProjectStage.BD_DEVELOPMENT,
      status: this.getSelectProperty(data, '專案狀態') as ProjectStatus || ProjectStatus.ACTIVE,
      probability: this.getNumberProperty(data, '成案率（作廢）') || 0,
      
      // 財務資訊
      expectedRevenue: this.getNumberProperty(data, '預期金額') || 0,
      actualRevenue: this.getNumberProperty(data, '實際收入(未稅)') || 0,
      contractValue: this.getNumberProperty(data, '合約價值') || 0,
      
      // 業務資訊
      source: this.getSelectProperty(data, '來源') as LeadSource || LeadSource.OTHER,
      responsibleSales: this.getPeopleProperty(data, '責任業務') || [],
      projectManager: this.getPeopleProperty(data, '專案經理') || [],
      
      // 時間軸
      startDate: this.getDateProperty(data, '開始日期'),
      expectedCloseDate: this.getDateProperty(data, '預期結案日期'),
      actualCloseDate: this.getDateProperty(data, '實際結案日期'),
      
      // 延伸資訊
      extensionPotential: this.getNumberProperty(data, '有多少場域可以延伸') || 0,
      competitorInfo: this.getTextProperty(data, '競爭對手資訊'),
      riskAssessment: this.getTextProperty(data, '風險評估'),
    };
  }

  private transformToAccount(data: ProcessedNotionData): Account {
    return {
      id: data.id,
      created_time: data.created_time,
      last_edited_time: data.last_edited_time,
      
      // 基本資訊
      companyName: this.getTextProperty(data, '名稱') || '',
      industry: this.getSelectProperty(data, '產業') as Industry || Industry.OTHER,
      companySize: this.getTextProperty(data, '公司規模') || '',
      
      // 規模指標
      annualRevenue: this.getNumberProperty(data, '年營收') || 0,
      employeeCount: this.getNumberProperty(data, '員工人數') || 0,
      decisionInfluence: this.getSelectProperty(data, '決策影響力') as DecisionInfluence || DecisionInfluence.MEDIUM,
      
      // 聯繫資訊
      primaryContact: this.getTextProperty(data, '主要聯繫人') || '',
      address: this.getTextProperty(data, '地址'),
      website: this.getTextProperty(data, '網站'),
      
      // 業務關係
      relationshipLevel: this.getTextProperty(data, '關係程度') || '',
      accountManager: this.getPeopleProperty(data, '客戶經理') || [],
      lastContactDate: this.getDateProperty(data, '最後聯繫日期'),
      
      // 潛力評估
      strategicValue: this.getNumberProperty(data, '戰略價值') || 5,
      growthPotential: this.getNumberProperty(data, '成長潛力') || 5,
      competitivePosition: this.getTextProperty(data, '競爭地位') || '',
    };
  }

  private transformToActivity(data: ProcessedNotionData): Activity {
    return {
      id: data.id,
      created_time: data.created_time,
      last_edited_time: data.last_edited_time,
      
      // 活動基本資訊
      activityName: this.getTextProperty(data, '活動名稱'),
      stage: this.getSelectProperty(data, '業務階段') as ProjectStage || ProjectStage.BD_DEVELOPMENT,
      projectId: this.getRelationProperty(data, '關聯專案')?.[0] || '',
      accountId: this.getRelationProperty(data, '關聯客戶')?.[0] || '',
      
      // 時間資訊
      startDate: this.getDateProperty(data, '開始日期') || { start: data.created_time },
      actualEndDate: this.getDateProperty(data, '實際結束日期'),
      timeSpent: this.getNumberProperty(data, '花費時數') || 0,
      
      // 活動詳情
      description: this.getTextProperty(data, '活動描述'),
      outcome: this.getTextProperty(data, '活動結果'),
      nextAction: this.getTextProperty(data, '下一步行動'),
      
      // 參與人員
      salesPerson: this.getPeopleProperty(data, '業務名稱') || [],
      participants: this.getPeopleProperty(data, '參與人員') || [],
      
      // 效果評估
      activityResult: this.getSelectProperty(data, '活動結果') || '進行中',
      customerFeedback: this.getTextProperty(data, '客戶回饋'),
      followUpRequired: this.getBooleanProperty(data, '需要後續追蹤') || false,
      
      // 成本效益
      activityCost: this.getNumberProperty(data, '活動成本'),
      potentialValue: this.getNumberProperty(data, '潛在價值'),
      efficiency: this.getNumberProperty(data, '效率評分'),
    };
  }

  private transformToContact(data: ProcessedNotionData): Contact {
    return {
      id: data.id,
      created_time: data.created_time,
      last_edited_time: data.last_edited_time,
      
      // 基本資訊
      contactName: this.getTextProperty(data, '姓名') || '',
      accountId: this.getRelationProperty(data, '所屬客戶')?.[0] || '',
      jobTitle: this.getTextProperty(data, '職稱') || '',
      department: this.getTextProperty(data, '部門'),
      
      // 聯繫資訊
      email: this.getTextProperty(data, '電子郵件'),
      phone: this.getTextProperty(data, '電話'),
      mobile: this.getTextProperty(data, '手機'),
      
      // 決策影響力
      decisionRole: this.getSelectProperty(data, '決策影響力') as ContactRole || ContactRole.USER,
      influenceLevel: this.getNumberProperty(data, '影響力等級') || 5,
      decisionAuthority: this.getBooleanProperty(data, '是否有決策權') || false,
      budgetAuthority: this.getNumberProperty(data, '預算權限'),
      
      // 關係管理
      relationshipStrength: this.getNumberProperty(data, '關係強度') || 5,
      lastContactDate: this.getDateProperty(data, '最後聯繫日期'),
      preferredContactMethod: this.getTextProperty(data, '偏好聯繫方式'),
      
      // 個人偏好
      communicationStyle: this.getTextProperty(data, '溝通風格'),
      interests: this.getTextProperty(data, '興趣愛好'),
      concerns: this.getTextProperty(data, '主要關切點'),
      
      // 專案參與
      involvedProjects: this.getRelationProperty(data, '參與的專案') || [],
      keyProjects: this.getNumberProperty(data, '關鍵專案數量') || 0,
    };
  }

  private transformToPayment(data: ProcessedNotionData): Payment {
    const invoiceAmount = this.getNumberProperty(data, '應收金額') || 0;
    const receivedAmount = this.getNumberProperty(data, '實收金額') || 0;
    
    return {
      id: data.id,
      created_time: data.created_time,
      last_edited_time: data.last_edited_time,
      
      // 基本資訊
      paymentName: this.getTextProperty(data, '款項名稱'),
      projectId: this.getRelationProperty(data, '關聯專案')?.[0] || '',
      accountId: this.getRelationProperty(data, '關聯客戶')?.[0] || '',
      
      // 款項詳情
      paymentStage: this.getSelectProperty(data, '款項階段') as PaymentStage || PaymentStage.CONTRACT_PAYMENT,
      paymentStatus: this.getSelectProperty(data, '款項狀態') as PaymentStatus || PaymentStatus.PENDING,
      
      // 金額資訊
      invoiceAmount,
      receivedAmount,
      remainingAmount: invoiceAmount - receivedAmount,
      
      // 時間管理
      plannedReceiptDate: this.getDateProperty(data, '預期收款日') || { start: data.created_time },
      actualReceiptDate: this.getDateProperty(data, '實際收款日'),
      invoiceDate: this.getDateProperty(data, '發票日期'),
      
      // 收款管理
      overdueDays: this.calculateOverdueDays(data),
      followUpRequired: this.getBooleanProperty(data, '需要催收') || false,
      lastFollowUpDate: this.getDateProperty(data, '最後催收日期'),
      
      // 財務追蹤
      paymentMethod: this.getTextProperty(data, '付款方式'),
      reference: this.getTextProperty(data, '付款參考號'),
      notes: this.getTextProperty(data, '備註'),
      
      // 風險評估
      collectionRisk: this.getNumberProperty(data, '收款風險') || 5,
      creditRating: this.getTextProperty(data, '信用評級'),
    };
  }

  // ===== 工具方法 =====

  private getTextProperty(data: ProcessedNotionData, propertyName: string): string | undefined {
    const value = data.properties[propertyName];
    return typeof value === 'string' ? value : undefined;
  }

  private getNumberProperty(data: ProcessedNotionData, propertyName: string): number | undefined {
    const value = data.properties[propertyName];
    return typeof value === 'number' ? value : undefined;
  }

  private getSelectProperty(data: ProcessedNotionData, propertyName: string): string | undefined {
    const value = data.properties[propertyName];
    return typeof value === 'string' ? value : undefined;
  }

  private getBooleanProperty(data: ProcessedNotionData, propertyName: string): boolean | undefined {
    const value = data.properties[propertyName];
    return typeof value === 'boolean' ? value : undefined;
  }

  private getDateProperty(data: ProcessedNotionData, propertyName: string): NotionDate | undefined {
    const value = data.properties[propertyName];
    return value && typeof value === 'object' && value.start ? value as NotionDate : undefined;
  }

  private getPeopleProperty(data: ProcessedNotionData, propertyName: string): NotionUser[] | undefined {
    const value = data.properties[propertyName];
    return Array.isArray(value) ? value as NotionUser[] : undefined;
  }

  private getRelationProperty(data: ProcessedNotionData, propertyName: string): string[] | undefined {
    const value = data.properties[propertyName];
    return Array.isArray(value) ? value : undefined;
  }

  private calculateOverdueDays(data: ProcessedNotionData): number | undefined {
    const plannedDate = this.getDateProperty(data, '預期收款日');
    const status = this.getSelectProperty(data, '款項狀態');
    
    if (!plannedDate || status === '已收') return undefined;
    
    const planned = new Date(plannedDate.start);
    const today = new Date();
    const diffTime = today.getTime() - planned.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays > 0 ? diffDays : undefined;
  }

  // ===== 快取管理 =====

  clearCache(): void {
    // API 客戶端不需要手動清除緩存，由服務器端處理
    console.log('Cache cleared (handled by server-side API proxy)');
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
        businessApiClient.queryDatabase(this.databaseIds.projects, { page_size: 1 }).then(() => results.projects = true).catch(() => {}),
        businessApiClient.queryDatabase(this.databaseIds.accounts, { page_size: 1 }).then(() => results.accounts = true).catch(() => {}),
        businessApiClient.queryDatabase(this.databaseIds.activities, { page_size: 1 }).then(() => results.activities = true).catch(() => {}),
        businessApiClient.queryDatabase(this.databaseIds.contacts, { page_size: 1 }).then(() => results.contacts = true).catch(() => {}),
        businessApiClient.queryDatabase(this.databaseIds.payments, { page_size: 1 }).then(() => results.payments = true).catch(() => {}),
      ]);
    } catch (error) {
      console.error('Database validation error:', error);
    }

    return results;
  }
}

// 單例模式
export const businessNotionService = new BusinessNotionService();