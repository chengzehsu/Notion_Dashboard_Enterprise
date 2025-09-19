/**
 * Data Transformers
 * Convert between different data models for compatibility
 */

import { ProcessedNotionData } from './unified-notion-service';
import { Project, Account, Activity, Contact, Payment } from './business-data-models';

/**
 * Transform business data models to unified ProcessedNotionData format
 */
export function transformBusinessToUnified(data: {
  projects: Project[];
  accounts: Account[];
  activities: Activity[];
  contacts: Contact[];
  payments: Payment[];
}): {
  projects: ProcessedNotionData[];
  accounts: ProcessedNotionData[];
  activities: ProcessedNotionData[];
  contacts: ProcessedNotionData[];
  payments: ProcessedNotionData[];
} {
  return {
    projects: data.projects.map(project => ({
      id: project.id,
      created_time: project.created_time,
      last_edited_time: project.last_edited_time,
      properties: {
        專案名稱: project.projectName || '',
        關聯客戶: project.accountId ? [project.accountId] : [],
        營收規模: project.expectedRevenue || 0,
        成案率: project.probability || 0,
        實際收入: project.actualRevenue || 0,
        來源: project.source || '',
        責任業務: project.responsibleSales || [],
        業務階段: project.stage || '',
      },
    })),
    
    accounts: data.accounts.map(account => ({
      id: account.id,
      created_time: account.created_time,
      last_edited_time: account.last_edited_time,
      properties: {
        客戶名稱: account.companyName || '',
        產業: account.industry || '',
        年營收: account.annualRevenue || 0,
        员工人數: account.employeeCount || 0,
        決策影響力: account.decisionInfluence || '',
      },
    })),
    
    activities: data.activities.map(activity => ({
      id: activity.id,
      created_time: activity.created_time,
      last_edited_time: activity.last_edited_time,
      properties: {
        業務階段: activity.stage || '',
        關聯專案: activity.projectId ? [activity.projectId] : [],
        關聯客戶: activity.accountId ? [activity.accountId] : [],
        開始日期: activity.startDate?.start || '',
        實際結束日期: activity.actualEndDate?.start || '',
        花費時數: activity.timeSpent || 0,
        責任業務: activity.salesPerson || [],
      },
    })),
    
    contacts: data.contacts.map(contact => ({
      id: contact.id,
      created_time: contact.created_time,
      last_edited_time: contact.last_edited_time,
      properties: {
        姓名: contact.contactName || '',
        所屬客戶: contact.accountId ? [contact.accountId] : [],
        職稱: contact.jobTitle || '',
        決策影響力: contact.decisionRole || '',
      },
    })),
    
    payments: data.payments.map(payment => ({
      id: payment.id,
      created_time: payment.created_time,
      last_edited_time: payment.last_edited_time,
      properties: {
        關聯專案: payment.projectId ? [payment.projectId] : [],
        款項階段: payment.paymentStage || '',
        應收金額: payment.invoiceAmount || 0,
        實收金額: payment.receivedAmount || 0,
        預期收款日: payment.plannedReceiptDate?.start || '',
        實際收款日: payment.actualReceiptDate?.start || '',
      },
    })),
  };
}

/**
 * Note: Reverse transformation is complex due to differing data structures.
 * This is a simplified version that may not preserve all data integrity.
 * For production use, consider using the unified format throughout the application.
 */