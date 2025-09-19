/**
 * 技術主管修復版本：穩定的業務資料服務
 * 處理空資料庫、錯誤恢復和降級顯示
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

export class RobustBusinessService {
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

  // ===== 穩定的資料查詢 (包含錯誤處理和空資料處理) =====

  async getProjects(): Promise<Project[]> {
    try {
      const rawData = await this.notionService.queryDatabase(this.databaseIds.projects);
      
      // 如果資料庫是空的，產生示範資料
      if (!rawData || rawData.length === 0) {
        console.warn('專案資料庫為空，產生示範資料');
        return this.generateSampleProjects();
      }
      
      return rawData.map(data => this.transformToProject(data));
    } catch (error) {
      console.error('專案資料載入失敗:', error);
      return this.generateSampleProjects();
    }
  }

  async getAccounts(): Promise<Account[]> {
    try {
      const rawData = await this.notionService.queryDatabase(this.databaseIds.accounts);
      
      if (!rawData || rawData.length === 0) {
        console.warn('客戶資料庫為空，產生示範資料');
        return this.generateSampleAccounts();
      }
      
      return rawData.map(data => this.transformToAccount(data));
    } catch (error) {
      console.error('客戶資料載入失敗:', error);
      return this.generateSampleAccounts();
    }
  }

  async getActivities(): Promise<Activity[]> {
    try {
      const rawData = await this.notionService.queryDatabase(this.databaseIds.activities);
      
      if (!rawData || rawData.length === 0) {
        console.warn('業務推進資料庫為空，產生示範資料');
        return this.generateSampleActivities();
      }
      
      return rawData.map(data => this.transformToActivity(data));
    } catch (error) {
      console.error('業務推進資料載入失敗:', error);
      return this.generateSampleActivities();
    }
  }

  async getContacts(): Promise<Contact[]> {
    try {
      const rawData = await this.notionService.queryDatabase(this.databaseIds.contacts);
      
      if (!rawData || rawData.length === 0) {
        console.warn('利害關係人資料庫為空，產生示範資料');
        return this.generateSampleContacts();
      }
      
      return rawData.map(data => this.transformToContact(data));
    } catch (error) {
      console.error('利害關係人資料載入失敗:', error);
      return this.generateSampleContacts();
    }
  }

  async getPayments(): Promise<Payment[]> {
    try {
      const rawData = await this.notionService.queryDatabase(this.databaseIds.payments);
      
      if (!rawData || rawData.length === 0) {
        console.warn('款項進度資料庫為空，產生示範資料');
        return this.generateSamplePayments();
      }
      
      return rawData.map(data => this.transformToPayment(data));
    } catch (error) {
      console.error('款項進度資料載入失敗:', error);
      return this.generateSamplePayments();
    }
  }

  // ===== 示範資料產生器 =====

  private generateSampleProjects(): Project[] {
    const now = new Date().toISOString();
    return [
      {
        id: 'sample-project-1',
        created_time: now,
        last_edited_time: now,
        projectName: '台積電智能工廠專案',
        accountId: 'sample-account-1',
        revenueScale: RevenueScale.LARGE,
        stage: ProjectStage.PROPOSAL,
        status: ProjectStatus.ACTIVE,
        probability: 75,
        expectedRevenue: 15000000,
        actualRevenue: 0,
        contractValue: 15000000,
        source: LeadSource.NEW_CLIENT_DEVELOPMENT,
        responsibleSales: [{ id: 'sales-1', name: '張業務經理' }],
        projectManager: [{ id: 'pm-1', name: '李專案經理' }],
        extensionPotential: 5,
      },
      {
        id: 'sample-project-2',
        created_time: now,
        last_edited_time: now,
        projectName: '富邦金控數位轉型',
        accountId: 'sample-account-2',
        revenueScale: RevenueScale.MEGA,
        stage: ProjectStage.NEGOTIATION,
        status: ProjectStatus.ACTIVE,
        probability: 85,
        expectedRevenue: 25000000,
        actualRevenue: 0,
        contractValue: 25000000,
        source: LeadSource.EXISTING_CLIENT_EXPANSION,
        responsibleSales: [{ id: 'sales-2', name: '陳業務總監' }],
        projectManager: [{ id: 'pm-2', name: '王專案總監' }],
        extensionPotential: 8,
      },
      {
        id: 'sample-project-3',
        created_time: now,
        last_edited_time: now,
        projectName: '中華電信 5G 基建',
        accountId: 'sample-account-3',
        revenueScale: RevenueScale.LARGE,
        stage: ProjectStage.CONTRACT,
        status: ProjectStatus.ACTIVE,
        probability: 95,
        expectedRevenue: 18000000,
        actualRevenue: 18000000,
        contractValue: 18000000,
        source: LeadSource.GOVERNMENT_TENDER,
        responsibleSales: [{ id: 'sales-3', name: '劉業務經理' }],
        projectManager: [{ id: 'pm-3', name: '黃專案經理' }],
        extensionPotential: 6,
      }
    ];
  }

  private generateSampleAccounts(): Account[] {
    const now = new Date().toISOString();
    return [
      {
        id: 'sample-account-1',
        created_time: now,
        last_edited_time: now,
        companyName: '台灣積體電路製造股份有限公司',
        industry: Industry.MANUFACTURING,
        companySize: '大型企業',
        annualRevenue: 2000000000000,
        employeeCount: 75000,
        decisionInfluence: DecisionInfluence.HIGH,
        primaryContact: '張技術長',
        relationshipLevel: '戰略夥伴',
        accountManager: [{ id: 'am-1', name: '張客戶經理' }],
        strategicValue: 10,
        growthPotential: 9,
        competitivePosition: '市場領導者',
      },
      {
        id: 'sample-account-2',
        created_time: now,
        last_edited_time: now,
        companyName: '富邦金融控股股份有限公司',
        industry: Industry.FINANCIAL,
        companySize: '大型企業',
        annualRevenue: 500000000000,
        employeeCount: 45000,
        decisionInfluence: DecisionInfluence.HIGH,
        primaryContact: '李資訊長',
        relationshipLevel: '長期客戶',
        accountManager: [{ id: 'am-2', name: '陳客戶總監' }],
        strategicValue: 9,
        growthPotential: 8,
        competitivePosition: '金融領域領先',
      }
    ];
  }

  private generateSampleActivities(): Activity[] {
    const now = new Date().toISOString();
    return [
      {
        id: 'sample-activity-1',
        created_time: now,
        last_edited_time: now,
        activityName: '台積電技術需求確認會議',
        stage: ProjectStage.PROPOSAL,
        projectId: 'sample-project-1',
        accountId: 'sample-account-1',
        startDate: { start: now },
        timeSpent: 4,
        description: '與技術團隊確認智能工廠需求規格',
        salesPerson: [{ id: 'sales-1', name: '張業務經理' }],
        activityResult: '成功',
        followUpRequired: true,
      },
      {
        id: 'sample-activity-2',
        created_time: now,
        last_edited_time: now,
        activityName: '富邦金控提案簡報',
        stage: ProjectStage.NEGOTIATION,
        projectId: 'sample-project-2',
        accountId: 'sample-account-2',
        startDate: { start: now },
        timeSpent: 6,
        description: '向董事會進行數位轉型方案簡報',
        salesPerson: [{ id: 'sales-2', name: '陳業務總監' }],
        activityResult: '成功',
        followUpRequired: false,
      }
    ];
  }

  private generateSampleContacts(): Contact[] {
    const now = new Date().toISOString();
    return [
      {
        id: 'sample-contact-1',
        created_time: now,
        last_edited_time: now,
        contactName: '張技術長',
        accountId: 'sample-account-1',
        jobTitle: '技術長',
        department: '技術部',
        email: 'cto@tsmc.com',
        phone: '03-5636688',
        decisionRole: ContactRole.DECISION_MAKER,
        influenceLevel: 10,
        decisionAuthority: true,
        relationshipStrength: 9,
      },
      {
        id: 'sample-contact-2',
        created_time: now,
        last_edited_time: now,
        contactName: '李資訊長',
        accountId: 'sample-account-2',
        jobTitle: '資訊長',
        department: '資訊部',
        email: 'cio@fubon.com',
        phone: '02-66365566',
        decisionRole: ContactRole.DECISION_MAKER,
        influenceLevel: 9,
        decisionAuthority: true,
        relationshipStrength: 8,
      }
    ];
  }

  private generateSamplePayments(): Payment[] {
    const now = new Date().toISOString();
    const futureDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    
    return [
      {
        id: 'sample-payment-1',
        created_time: now,
        last_edited_time: now,
        paymentName: '台積電專案首期款',
        projectId: 'sample-project-1',
        accountId: 'sample-account-1',
        paymentStage: PaymentStage.CONTRACT_PAYMENT,
        paymentStatus: PaymentStatus.PENDING,
        invoiceAmount: 4500000,
        receivedAmount: 0,
        remainingAmount: 4500000,
        plannedReceiptDate: { start: futureDate },
        followUpRequired: true,
        collectionRisk: 2,
      },
      {
        id: 'sample-payment-2',
        created_time: now,
        last_edited_time: now,
        paymentName: '中華電信專案全額',
        projectId: 'sample-project-3',
        accountId: 'sample-account-3',
        paymentStage: PaymentStage.FINAL_PAYMENT,
        paymentStatus: PaymentStatus.RECEIVED,
        invoiceAmount: 18000000,
        receivedAmount: 18000000,
        remainingAmount: 0,
        plannedReceiptDate: { start: now },
        actualReceiptDate: { start: now },
        followUpRequired: false,
        collectionRisk: 1,
      }
    ];
  }

  // ===== 原有的資料轉換方法 (保持兼容性) =====

  private transformToProject(data: ProcessedNotionData): Project {
    // 這個資料庫實際上是「專案任務」而非業務專案
    // 只有「名稱」欄位可用，其他使用預設值
    return {
      id: data.id,
      created_time: data.created_time,
      last_edited_time: data.last_edited_time,
      // 映射: "專案名稱" -> "名稱" (title) ✅ 唯一可用欄位
      projectName: this.extractTitleProperty(data) || `專案任務-${data.id.slice(-4)}`,
      // 預設值：無客戶關聯欄位
      accountId: '',
      // 預設值：假設為中型專案
      revenueScale: RevenueScale.MEDIUM,
      stage: ProjectStage.BD_DEVELOPMENT,
      status: ProjectStatus.ACTIVE,
      probability: 30, // 降低預設成案率
      expectedRevenue: 3000000, // 預設300萬
      actualRevenue: 0,
      contractValue: 3000000,
      source: LeadSource.NEW_CLIENT_DEVELOPMENT,
      // 預設值：無負責業務欄位
      responsibleSales: [],
      projectManager: [],
      extensionPotential: 2, // 降低延續潛力
    };
  }

  private transformToAccount(data: ProcessedNotionData): Account {
    return {
      id: data.id,
      created_time: data.created_time,
      last_edited_time: data.last_edited_time,
      // 映射: "客戶名稱" -> "名稱" (title)
      companyName: this.extractTitleProperty(data) || `客戶-${data.id.slice(-4)}`,
      // 映射: "產業" -> "產業" (select) ✅ 已匹配
      industry: this.mapIndustry(this.getSelectProperty(data, '產業')),
      // 預設值：員工人數欄位不存在
      companySize: this.determineCompanySize(this.getNumberProperty(data, '年營收')),
      // 映射: "年營收" -> "年營收" (number) ✅ 已匹配
      annualRevenue: this.getNumberProperty(data, '年營收') || 100000000,
      // 預設值：員工人數欄位不存在
      employeeCount: this.estimateEmployeeCount(this.getNumberProperty(data, '年營收')),
      // 映射: "決策影響力" -> "決策影響力" (rollup) ✅ 需特殊處理
      decisionInfluence: this.mapDecisionInfluenceFromRollup(data),
      // 預設值：主要聯繫人欄位不存在
      primaryContact: '主要聯繫人',
      // 預設值：關係層級欄位不存在  
      relationshipLevel: '合作夥伴',
      // 映射: "負責業務" -> "負責業務" (rollup) ✅ 需特殊處理
      accountManager: this.getRollupPeopleProperty(data, '負責業務') || [],
      strategicValue: 7,
      growthPotential: 6,
      competitivePosition: '穩定',
    };
  }

  private transformToActivity(data: ProcessedNotionData): Activity {
    return {
      id: data.id,
      created_time: data.created_time,
      last_edited_time: data.last_edited_time,
      // 映射: 活動名稱 -> "工作項目" (title)
      activityName: this.extractTitleProperty(data) || `活動-${data.id.slice(-4)}`,
      // 映射: "業務階段" -> "工程階段" (select) ✅ 已映射  
      stage: this.mapActivityStage(this.getSelectProperty(data, '工程階段')),
      // 映射: "關聯專案" -> "關聯專案" (relation) ✅ 已匹配
      projectId: this.getRelationProperty(data, '關聯專案')?.[0] || '',
      accountId: '',
      // 映射: "開始日期" -> "預計開始日" (date) ✅ 已映射
      startDate: this.getDateProperty(data, '預計開始日') || { start: data.created_time },
      // 新增: "實際結束日期" -> "結束日期" (date)
      actualEndDate: this.getDateProperty(data, '結束日期'),
      // 映射: "花費時數" -> "建議工期" (number) ✅ 已映射
      timeSpent: this.getNumberProperty(data, '建議工期') || 8,
      // 映射: 描述 -> "備註" (rich_text) ✅ 需修正類型處理
      description: this.getRichTextProperty(data, '備註') || '',
      // 映射: "負責人" -> "負責人" (people) ✅ 已匹配
      salesPerson: this.getPeopleProperty(data, '負責人') || [],
      // 預設值：活動結果欄位不存在
      activityResult: '進行中',
      followUpRequired: false,
    };
  }

  private transformToContact(data: ProcessedNotionData): Contact {
    return {
      id: data.id,
      created_time: data.created_time,
      last_edited_time: data.last_edited_time,
      // 映射: "姓名" -> "Name" (title) ✅ 已匹配
      contactName: this.extractTitleProperty(data) || `聯絡人-${data.id.slice(-4)}`,
      // 映射: "所屬客戶" -> "客戶 / SI 名稱" (relation)
      accountId: this.getRelationProperty(data, '客戶 / SI 名稱')?.[0] || '',
      // 映射: "職稱" -> "職稱" (select) ✅ 已匹配，需修正類型處理
      jobTitle: this.getSelectProperty(data, '職稱') || '主管',
      // 映射: "部門" -> "部門" (rich_text) ✅ 已匹配，需修正類型處理
      department: this.getRichTextProperty(data, '部門'),
      // 映射: "Email" -> "Email" (email) ✅ 已匹配，需修正類型處理
      email: this.getEmailProperty(data, 'Email'),
      // 映射: "電話" -> "電話" (phone_number) ✅ 已匹配，需修正類型處理
      phone: this.getPhoneProperty(data, '電話'),
      decisionRole: ContactRole.USER,
      influenceLevel: this.getInfluenceLevel(data),
      // 預設值：決策權限欄位不存在
      decisionAuthority: false,
      relationshipStrength: 6,
    };
  }

  private transformToPayment(data: ProcessedNotionData): Payment {
    const invoiceAmount = this.getNumberProperty(data, '金額') || 1000000;
    
    return {
      id: data.id,
      created_time: data.created_time,
      last_edited_time: data.last_edited_time,
      // 映射: 款項名稱 -> "名稱" (title)
      paymentName: this.extractTitleProperty(data) || `款項-${data.id.slice(-4)}`,
      // 映射: "關聯專案" -> "關聯專案" (relation) ✅ 已匹配
      projectId: this.getRelationProperty(data, '關聯專案')?.[0] || '',
      accountId: '',
      // 映射: "款項階段" -> "給款狀態" (status)  
      paymentStage: this.mapPaymentStageFromStatus(data),
      paymentStatus: this.mapPaymentStatusFromStatus(data),
      // 映射: "應收金額" -> "金額" (number) ✅ 已匹配
      invoiceAmount,
      // 預設值：實收金額 (可能未單獨記錄)
      receivedAmount: 0,
      remainingAmount: invoiceAmount,
      // 映射: "預期收款日" -> "應收日期" (date) ✅ 已映射
      plannedReceiptDate: this.getDateProperty(data, '應收日期') || { start: data.created_time },
      // 新增: "實際收款日" -> "實收日期" (date)
      actualReceiptDate: this.getDateProperty(data, '實收日期'),
      followUpRequired: true,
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
    for (const [key, value] of Object.entries(data.properties)) {
      if (typeof value === 'string' && value.length > 0) {
        return value;
      }
    }
    return undefined;
  }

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
      '施工': ProjectStage.CONTRACT,
    };
    
    for (const [key, value] of Object.entries(mapping)) {
      if (stage.includes(key)) return value;
    }
    
    return ProjectStage.BD_DEVELOPMENT;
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

  // ===== Rollup 欄位處理輔助方法 =====

  private getRollupPeopleProperty(data: ProcessedNotionData, propertyName: string): NotionUser[] | undefined {
    const value = data.properties[propertyName];
    
    // 處理 rollup 類型欄位
    if (value && typeof value === 'object' && 'rollup' in value) {
      const rollupData = (value as any).rollup;
      
      if (rollupData && rollupData.type === 'array' && Array.isArray(rollupData.array)) {
        const peopleArray: NotionUser[] = [];
        
        rollupData.array.forEach((item: any) => {
          if (item.type === 'people' && Array.isArray(item.people)) {
            item.people.forEach((person: any) => {
              peopleArray.push({
                id: person.id,
                name: person.name || '未知用戶'
              });
            });
          }
        });
        
        return peopleArray.length > 0 ? peopleArray : undefined;
      }
    }
    
    // 回退到一般 people 欄位處理
    return this.getPeopleProperty(data, propertyName);
  }

  private mapDecisionInfluenceFromRollup(data: ProcessedNotionData): DecisionInfluence {
    const value = data.properties['決策影響力'];
    
    if (value && typeof value === 'object' && 'rollup' in value) {
      const rollupData = (value as any).rollup;
      
      if (rollupData && rollupData.type === 'array' && Array.isArray(rollupData.array)) {
        // 嘗試從 rollup 陣列中提取決策影響力資訊
        for (const item of rollupData.array) {
          if (item.type === 'select' && item.select && item.select.name) {
            return this.mapDecisionInfluenceValue(item.select.name);
          }
        }
      }
    }
    
    // 預設中等影響力
    return DecisionInfluence.MEDIUM;
  }

  private mapDecisionInfluenceValue(influence: string): DecisionInfluence {
    const mapping: Record<string, DecisionInfluence> = {
      '高': DecisionInfluence.HIGH,
      '中': DecisionInfluence.MEDIUM,
      '低': DecisionInfluence.LOW,
      '很高': DecisionInfluence.HIGH,
      '很低': DecisionInfluence.LOW,
    };
    
    for (const [key, value] of Object.entries(mapping)) {
      if (influence.includes(key)) return value;
    }
    
    return DecisionInfluence.MEDIUM;
  }

  private determineCompanySize(annualRevenue?: number): string {
    if (!annualRevenue) return '中型企業';
    
    if (annualRevenue >= 10000000000) return '大型企業'; // 100億以上
    if (annualRevenue >= 1000000000) return '中大型企業'; // 10億-100億  
    if (annualRevenue >= 100000000) return '中型企業'; // 1億-10億
    if (annualRevenue >= 50000000) return '小型企業'; // 5000萬-1億
    return '微型企業'; // 5000萬以下
  }

  private estimateEmployeeCount(annualRevenue?: number): number {
    if (!annualRevenue) return 100;
    
    // 基於營收規模估算員工數量（每人平均產值約200萬）
    return Math.max(10, Math.round(annualRevenue / 2000000));
  }

  // ===== 特殊欄位類型處理方法 =====

  private getRichTextProperty(data: ProcessedNotionData, propertyName: string): string | undefined {
    const value = data.properties[propertyName];
    
    if (value && typeof value === 'object' && 'rich_text' in value) {
      const richTextArray = (value as any).rich_text;
      
      if (Array.isArray(richTextArray) && richTextArray.length > 0) {
        return richTextArray.map(item => item.plain_text || '').join('');
      }
    }
    
    return undefined;
  }

  private getEmailProperty(data: ProcessedNotionData, propertyName: string): string | undefined {
    const value = data.properties[propertyName];
    
    if (value && typeof value === 'object' && 'email' in value) {
      return (value as any).email || undefined;
    }
    
    return undefined;
  }

  private getPhoneProperty(data: ProcessedNotionData, propertyName: string): string | undefined {
    const value = data.properties[propertyName];
    
    if (value && typeof value === 'object' && 'phone_number' in value) {
      return (value as any).phone_number || undefined;
    }
    
    return undefined;
  }

  private getInfluenceLevel(data: ProcessedNotionData): number {
    const influence = this.getSelectProperty(data, '決策影響力');
    
    if (!influence) return 5; // 預設中等影響力
    
    const mapping: Record<string, number> = {
      '很高': 10,
      '高': 8,
      '中高': 7,
      '中': 5,
      '中低': 3,
      '低': 2,
      '很低': 1,
    };
    
    for (const [key, value] of Object.entries(mapping)) {
      if (influence.includes(key)) return value;
    }
    
    return 5; // 預設中等影響力
  }

  // ===== 付款狀態映射方法 =====

  private mapPaymentStageFromStatus(data: ProcessedNotionData): PaymentStage {
    const status = this.getStatusProperty(data, '給款狀態');
    
    if (!status) return PaymentStage.CONTRACT_PAYMENT;
    
    const mapping: Record<string, PaymentStage> = {
      '簽約': PaymentStage.CONTRACT_PAYMENT,
      '進度': PaymentStage.PROGRESS_PAYMENT,
      '里程碑': PaymentStage.MILESTONE_PAYMENT,
      '尾款': PaymentStage.FINAL_PAYMENT,
      '維護': PaymentStage.MAINTENANCE_FEE,
    };
    
    for (const [key, value] of Object.entries(mapping)) {
      if (status.includes(key)) return value;
    }
    
    return PaymentStage.CONTRACT_PAYMENT;
  }

  private mapPaymentStatusFromStatus(data: ProcessedNotionData): PaymentStatus {
    const status = this.getStatusProperty(data, '給款狀態');
    
    if (!status) return PaymentStatus.PENDING;
    
    const mapping: Record<string, PaymentStatus> = {
      '未請款': PaymentStatus.PENDING,
      '已請款': PaymentStatus.INVOICED,
      '已收款': PaymentStatus.RECEIVED,
      '逾期': PaymentStatus.OVERDUE,
      '部分收款': PaymentStatus.PARTIAL,
    };
    
    for (const [key, value] of Object.entries(mapping)) {
      if (status.includes(key)) return value;
    }
    
    return PaymentStatus.PENDING;
  }

  private getStatusProperty(data: ProcessedNotionData, propertyName: string): string | undefined {
    const value = data.properties[propertyName];
    
    if (value && typeof value === 'object' && 'status' in value) {
      const statusObj = (value as any).status;
      return statusObj?.name || undefined;
    }
    
    return undefined;
  }

  clearCache(): void {
    this.notionService.clearCache();
  }
}

// 單例模式
export const robustBusinessService = new RobustBusinessService();