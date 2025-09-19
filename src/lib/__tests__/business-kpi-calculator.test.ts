import { BusinessKPICalculator } from '../business-kpi-calculator';

describe('BusinessKPICalculator', () => {
  let calculator: BusinessKPICalculator;
  
  beforeEach(() => {
    calculator = new BusinessKPICalculator();
  });

  describe('calculateStageConversion', () => {
    it('should calculate 8-stage conversion rates correctly', () => {
      const mockActivities = [
        { 業務階段: 'BD/開發', 關聯專案: '1' },
        { 業務階段: 'BD/開發', 關聯專案: '2' },
        { 業務階段: '初次拜訪', 關聯專案: '1' },
        { 業務階段: '提案', 關聯專案: '1' },
        { 業務階段: '簽約', 關聯專案: '1' },
      ];

      const result = calculator.calculateStageConversion(mockActivities);
      
      expect(result).toHaveLength(8);
      expect(result[0]).toEqual({
        stage: 'BD/開發',
        count: 2,
        conversionRate: 50, // 1 out of 2 BD activities converted to next stage
      });
    });

    it('should handle empty activities array', () => {
      const result = calculator.calculateStageConversion([]);
      expect(result).toHaveLength(8);
      expect(result[0].count).toBe(0);
      expect(result[0].conversionRate).toBe(0);
    });
  });

  describe('calculateCustomerValue', () => {
    it('should categorize customers into value matrix correctly', () => {
      const mockAccounts = [
        { id: '1', 客戶名稱: 'Tesla Inc', 年營收: 100000000 },
        { id: '2', 客戶名稱: 'Small Corp', 年營收: 1000000 },
      ];
      
      const mockProjects = [
        { 關聯客戶: '1', 營收規模: '巨型', 成案率: 80, 實際收入: 5000000 },
        { 關聯客戶: '2', 營收規模: '小型', 成案率: 20, 實際收入: 100000 },
      ];

      const result = calculator.calculateCustomerValue(mockAccounts, mockProjects);
      
      expect(result[0]).toEqual({
        ...mockAccounts[0],
        totalValue: 5000000,
        opportunity: 80,
        category: 'strategic', // High value + High opportunity
      });
    });
  });

  describe('calculateActivityEfficiency', () => {
    it('should calculate revenue per hour correctly', () => {
      const mockActivities = [
        { 關聯專案: '1', 花費時數: 10, 業務階段: '簽約' },
        { 關聯專案: '2', 花費時數: 5, 業務階段: '提案' },
      ];
      
      const mockProjects = [
        { id: '1', 實際收入: 1000000 },
        { id: '2', 實際收入: 500000 },
      ];

      const result = calculator.calculateActivityEfficiency(mockActivities, mockProjects);
      
      expect(result.revenuePerHour).toBe(100000); // 1.5M revenue / 15 hours
      expect(result.totalHours).toBe(15);
      expect(result.totalRevenue).toBe(1500000);
    });
  });

  describe('calculatePipelineHealth', () => {
    it('should assess pipeline health with stage distribution', () => {
      const mockProjects = [
        { 營收規模: '大型', 成案率: 80, 實際收入: 2000000, 業務階段: '議價' },
        { 營收規模: '中型', 成案率: 60, 實際收入: 1000000, 業務階段: '提案' },
        { 營收規模: '小型', 成案率: 40, 實際收入: 500000, 業務階段: 'BD/開發' },
      ];

      const result = calculator.calculatePipelineHealth(mockProjects);
      
      expect(result.totalValue).toBe(3500000);
      expect(result.weightedValue).toBeGreaterThan(0);
      expect(result.healthScore).toBeGreaterThan(0);
      expect(result.healthScore).toBeLessThanOrEqual(100);
      expect(result.stageDistribution).toHaveProperty('議價');
      expect(result.stageDistribution).toHaveProperty('提案');
    });
  });
});