import { NotionService } from '../../src/lib/notion-client';

describe('NotionService Integration', () => {
  let notionService: NotionService;
  
  beforeEach(() => {
    notionService = NotionService.getInstance();
    // Clear cache before each test
    notionService.clearCache();
  });

  describe('Database Connectivity', () => {
    it('should validate all 8 database connections', async () => {
      const databases = [
        'projects', 'accounts', 'activities', 'contacts', 'payments',
        'sales', 'tasks', 'deals'
      ];
      
      for (const db of databases) {
        const result = await notionService.testDatabaseConnection(db);
        expect(result).toEqual({
          database: db,
          connected: true,
          responseTime: expect.any(Number),
          recordCount: expect.any(Number),
        });
      }
    }, 30000); // 30 second timeout for API calls

    it('should handle rate limiting gracefully', async () => {
      const promises = Array(10).fill(null).map(() => 
        notionService.fetchProjects()
      );
      
      const results = await Promise.allSettled(promises);
      const successful = results.filter(r => r.status === 'fulfilled').length;
      
      // Should complete most requests even with rate limiting
      expect(successful).toBeGreaterThanOrEqual(5);
    }, 45000);
  });

  describe('Data Validation', () => {
    it('should return properly structured project data', async () => {
      const projects = await notionService.fetchProjects();
      
      expect(projects).toHaveProperty('results');
      expect(Array.isArray(projects.results)).toBe(true);
      
      if (projects.results.length > 0) {
        const project = projects.results[0];
        expect(project).toHaveProperty('id');
        expect(project).toHaveProperty('properties');
      }
    });

    it('should handle database schema variations', async () => {
      const [projects, sales] = await Promise.all([
        notionService.fetchProjects(),
        notionService.fetchSales()
      ]);
      
      // Both should be valid even with different schemas
      expect(projects.results).toBeDefined();
      expect(sales.results).toBeDefined();
    });
  });

  describe('Caching Behavior', () => {
    it('should cache data for 5 minutes', async () => {
      const startTime = Date.now();
      
      // First call - should hit API
      const data1 = await notionService.fetchProjects();
      const firstCallTime = Date.now() - startTime;
      
      // Second call - should hit cache
      const startTime2 = Date.now();
      const data2 = await notionService.fetchProjects();
      const secondCallTime = Date.now() - startTime2;
      
      expect(data1).toEqual(data2);
      expect(secondCallTime).toBeLessThan(firstCallTime / 2); // Cache should be much faster
    });

    it('should respect cache expiry', async () => {
      // Mock shorter cache time for testing
      notionService.setCacheTimeout(100); // 100ms
      
      const data1 = await notionService.fetchProjects();
      
      // Wait for cache to expire
      await new Promise(resolve => setTimeout(resolve, 150));
      
      const data2 = await notionService.fetchProjects();
      
      // Should be fresh data (though content might be same)
      expect(data2).toBeDefined();
      
      // Reset cache timeout
      notionService.setCacheTimeout(5 * 60 * 1000);
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid database IDs gracefully', async () => {
      const originalDbId = process.env.NEXT_PUBLIC_NOTION_PROJECTS_DB_ID;
      process.env.NEXT_PUBLIC_NOTION_PROJECTS_DB_ID = 'invalid-id';
      
      await expect(notionService.fetchProjects()).rejects.toThrow();
      
      // Restore original ID
      process.env.NEXT_PUBLIC_NOTION_PROJECTS_DB_ID = originalDbId;
    });

    it('should retry on network failures', async () => {
      // Mock network failure
      const originalFetch = global.fetch;
      let callCount = 0;
      
      global.fetch = jest.fn(() => {
        callCount++;
        if (callCount < 3) {
          return Promise.reject(new Error('Network error'));
        }
        return originalFetch.apply(global, arguments);
      });
      
      try {
        const result = await notionService.fetchProjects();
        expect(callCount).toBe(3); // Should retry twice before success
        expect(result).toBeDefined();
      } finally {
        global.fetch = originalFetch;
      }
    }, 15000);
  });
});