/**
 * Tesla Dashboard - 業務分析引擎單元測試
 * QA Test Engineer Implementation
 */

import { describe, it, expect, beforeEach } from '@jest/globals';
import { BusinessAnalyticsEngine } from '@/lib/kpi/business-analytics';

describe('BusinessAnalyticsEngine', () => {
  let engine: BusinessAnalyticsEngine;
  let mockProjects: any[];
  let mockAccounts: any[];
  let mockActivities: any[];

  beforeEach(() => {
    engine = new BusinessAnalyticsEngine();
    
    // Mock 測試資料
    mockProjects = [
      {
        id: '1',
        properties: {
          '專案名稱': { title: [{ plain_text: '專案A' }] },
          '營收規模': { select: { name: '大型' } },
          '預期金額': { number: 1000000 },
          '實際收入(未稅)': { number: 800000 },
          '成案率（作廢）': { number: 80 },
          '專案狀態': { select: { name: '進行中' } },
          '業務推進階段': { relation: [{ id: 'stage1' }] }
        }
      },
      {
        id: '2',
        properties: {
          '專案名稱': { title: [{ plain_text: '專案B' }] },
          '營收規模': { select: { name: '中型' } },
          '預期金額': { number: 500000 },
          '實際收入(未稅)': { number: 500000 },
          '成案率（作廢）': { number: 100 },
          '專案狀態': { select: { name: '已完成' } },
          '業務推進階段': { relation: [{ id: 'stage8' }] }
        }
      },
      {
        id: '3',
        properties: {
          '專案名稱': { title: [{ plain_text: '專案C' }] },
          '營收規模': { select: { name: '小型' } },
          '預期金額': { number: 200000 },
          '實際收入(未稅)': { number: 0 },
          '成案率（作廢）': { number: 20 },
          '專案狀態': { select: { name: '已取消' } },
          '業務推進階段': { relation: [{ id: 'stage2' }] }
        }
      }
    ];

    mockAccounts = [
      {
        id: 'acc1',
        properties: {
          '名稱': { title: [{ plain_text: '客戶A' }] },
          '產業': { select: { name: '金融業' } },
          '年營收': { number: 10000000 },
          '決策影響力': { select: { name: '高' } }
        }
      },
      {
        id: 'acc2',
        properties: {
          '名稱': { title: [{ plain_text: '客戶B' }] },
          '產業': { select: { name: '製造業' } },
          '年營收': { number: 5000000 },
          '決策影響力': { select: { name: '中' } }
        }
      }
    ];

    mockActivities = [
      {
        id: 'act1',
        properties: {
          '業務階段': { select: { name: '🔍 BD' } },
          '名稱': { title: [{ plain_text: '初次接觸' }] },
          '開始日期': { date: { start: '2024-01-01' } },
          '實際結束日期': { date: { start: '2024-01-15' } },
          '花費時數': { number: 20 }
        }
      },
      {
        id: 'act2',
        properties: {
          '業務階段': { select: { name: '📊 提供方案' } },
          '名稱': { title: [{ plain_text: '方案提交' }] },
          '開始日期': { date: { start: '2024-01-16' } },
          '實際結束日期': { date: { start: '2024-01-30' } },
          '花費時數': { number: 40 }
        }
      }
    ];
  });

  describe('calculateCoreKPIs', () => {
    it('應該正確計算核心 KPI 指標', () => {
      const result = engine.calculateCoreKPIs(mockProjects, mockAccounts, mockActivities);

      expect(result).toHaveProperty('totalRevenue');
      expect(result).toHaveProperty('activeProjects');
      expect(result).toHaveProperty('conversionRate');
      expect(result).toHaveProperty('averageDealSize');

      // 檢查數值正確性
      expect(result.totalRevenue).toBe(1300000); // 800000 + 500000
      expect(result.activeProjects).toBe(1); // 只有專案A是進行中
      expect(result.conversionRate).toBe(33.33); // 1/3 完成
      expect(result.averageDealSize).toBe(566666.67); // 平均預期金額
    });

    it('應該處理空資料', () => {
      const result = engine.calculateCoreKPIs([], [], []);

      expect(result.totalRevenue).toBe(0);
      expect(result.activeProjects).toBe(0);
      expect(result.conversionRate).toBe(0);
      expect(result.averageDealSize).toBe(0);
    });

    it('應該正確處理 null 和 undefined 值', () => {
      const invalidProjects = [
        {
          id: '1',
          properties: {
            '專案名稱': { title: [{ plain_text: '專案A' }] },
            '預期金額': { number: null },
            '實際收入(未稅)': { number: undefined },
            '專案狀態': { select: null }
          }
        }
      ];

      const result = engine.calculateCoreKPIs(invalidProjects, [], []);
      
      expect(result.totalRevenue).toBe(0);
      expect(result.averageDealSize).toBe(0);
    });
  });

  describe('analyzePipelineHealth', () => {
    it('應該正確分析管道健康度', () => {
      const result = engine.analyzePipelineHealth(mockProjects, mockActivities);

      expect(result).toHaveProperty('healthScore');
      expect(result).toHaveProperty('stageDistribution');
      expect(result).toHaveProperty('bottlenecks');
      expect(result).toHaveProperty('recommendations');

      // 檢查健康分數範圍
      expect(result.healthScore).toBeGreaterThanOrEqual(0);
      expect(result.healthScore).toBeLessThanOrEqual(100);

      // 檢查階段分佈
      expect(Array.isArray(result.stageDistribution)).toBe(true);
      expect(result.stageDistribution.length).toBeGreaterThan(0);
    });

    it('應該識別管道瓶頸', () => {
      // 創建有瓶頸的測試資料
      const projectsWithBottleneck = [
        ...mockProjects,
        // 增加更多停留在初期階段的專案
        {
          id: '4',
          properties: {
            '專案名稱': { title: [{ plain_text: '專案D' }] },
            '專案狀態': { select: { name: '進行中' } },
            '業務推進階段': { relation: [{ id: 'stage1' }] }
          }
        },
        {
          id: '5',
          properties: {
            '專案名稱': { title: [{ plain_text: '專案E' }] },
            '專案狀態': { select: { name: '進行中' } },
            '業務推進階段': { relation: [{ id: 'stage1' }] }
          }
        }
      ];

      const result = engine.analyzePipelineHealth(projectsWithBottleneck, mockActivities);
      
      expect(result.bottlenecks.length).toBeGreaterThan(0);
      expect(result.recommendations.length).toBeGreaterThan(0);
    });
  });

  describe('generateCustomerValueMatrix', () => {
    it('應該正確生成客戶價值矩陣', () => {
      const result = engine.generateCustomerValueMatrix(mockProjects, mockAccounts);

      expect(result).toHaveProperty('segments');
      expect(Array.isArray(result.segments)).toBe(true);
      expect(result.segments.length).toBe(4); // 2x2 矩陣

      // 檢查每個象限
      const segments = result.segments;
      const segmentNames = segments.map(s => s.name);
      
      expect(segmentNames).toContain('高價值高影響');
      expect(segmentNames).toContain('高價值低影響');
      expect(segmentNames).toContain('低價值高影響');
      expect(segmentNames).toContain('低價值低影響');

      // 檢查每個象限都有正確的資料結構
      segments.forEach(segment => {
        expect(segment).toHaveProperty('name');
        expect(segment).toHaveProperty('count');
        expect(segment).toHaveProperty('totalValue');
        expect(segment).toHaveProperty('color');
        expect(typeof segment.count).toBe('number');
        expect(typeof segment.totalValue).toBe('number');
      });
    });

    it('應該正確分類客戶到不同象限', () => {
      // 創建明確的測試資料
      const testProjects = [
        {
          id: '1',
          properties: {
            '預期金額': { number: 1000000 }, // 高價值
            '成案率（作廢）': { number: 80 }
          }
        },
        {
          id: '2',
          properties: {
            '預期金額': { number: 100000 }, // 低價值
            '成案率（作廢）': { number: 20 }
          }
        }
      ];

      const testAccounts = [
        {
          id: 'acc1',
          properties: {
            '年營收': { number: 10000000 }, // 高影響
            '決策影響力': { select: { name: '高' } }
          }
        },
        {
          id: 'acc2',
          properties: {
            '年營收': { number: 1000000 }, // 低影響
            '決策影響力': { select: { name: '低' } }
          }
        }
      ];

      const result = engine.generateCustomerValueMatrix(testProjects, testAccounts);
      
      // 驗證至少有客戶被分配到各象限
      const totalCustomers = result.segments.reduce((sum, segment) => sum + segment.count, 0);
      expect(totalCustomers).toBeGreaterThan(0);
    });
  });

  describe('calculateStageConversions', () => {
    it('應該正確計算階段轉換率', () => {
      const result = engine.calculateStageConversions(mockProjects, mockActivities);

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(8); // 8個銷售階段

      result.forEach((stage, index) => {
        expect(stage).toHaveProperty('stage');
        expect(stage).toHaveProperty('count');
        expect(stage).toHaveProperty('conversionRate');
        expect(stage).toHaveProperty('averageTime');

        expect(typeof stage.count).toBe('number');
        expect(typeof stage.conversionRate).toBe('number');
        expect(typeof stage.averageTime).toBe('number');

        // 轉換率應該在 0-100 之間
        expect(stage.conversionRate).toBeGreaterThanOrEqual(0);
        expect(stage.conversionRate).toBeLessThanOrEqual(100);
      });
    });

    it('應該按階段順序排列', () => {
      const result = engine.calculateStageConversions(mockProjects, mockActivities);
      
      const expectedStages = [
        'BD', '初次拜訪', '場勘', '提案', '報價', '議價', '簽約', '結案'
      ];

      result.forEach((stage, index) => {
        expect(stage.stage).toContain(expectedStages[index]);
      });
    });
  });

  describe('errorHandling', () => {
    it('應該處理格式錯誤的資料', () => {
      const malformedProjects = [
        {
          // 缺少 properties
          id: '1'
        },
        {
          id: '2',
          properties: null
        },
        {
          id: '3',
          properties: {
            // 缺少必要欄位
          }
        }
      ];

      expect(() => {
        engine.calculateCoreKPIs(malformedProjects, [], []);
      }).not.toThrow();

      const result = engine.calculateCoreKPIs(malformedProjects, [], []);
      expect(result.totalRevenue).toBe(0);
    });

    it('應該處理非數字的數值欄位', () => {
      const invalidProjects = [
        {
          id: '1',
          properties: {
            '預期金額': { number: 'not a number' },
            '實際收入(未稅)': { number: 'invalid' }
          }
        }
      ];

      const result = engine.calculateCoreKPIs(invalidProjects, [], []);
      expect(result.totalRevenue).toBe(0);
      expect(result.averageDealSize).toBe(0);
    });
  });

  describe('performance', () => {
    it('應該在合理時間內處理大量資料', () => {
      // 生成 1000 個測試專案
      const largeProjects = Array.from({ length: 1000 }, (_, i) => ({
        id: `project-${i}`,
        properties: {
          '專案名稱': { title: [{ plain_text: `專案${i}` }] },
          '預期金額': { number: Math.random() * 1000000 },
          '實際收入(未稅)': { number: Math.random() * 800000 },
          '成案率（作廢）': { number: Math.random() * 100 },
          '專案狀態': { select: { name: Math.random() > 0.5 ? '進行中' : '已完成' } }
        }
      }));

      const startTime = Date.now();
      const result = engine.calculateCoreKPIs(largeProjects, [], []);
      const endTime = Date.now();

      // 應該在 1 秒內完成
      expect(endTime - startTime).toBeLessThan(1000);
      
      // 結果應該有效
      expect(result.totalRevenue).toBeGreaterThan(0);
      expect(result.averageDealSize).toBeGreaterThan(0);
    });
  });
});