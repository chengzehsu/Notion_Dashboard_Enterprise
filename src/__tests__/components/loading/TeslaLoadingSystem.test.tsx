/**
 * TeslaLoadingSystem 載入系統測試
 * 
 * 測試載入系統的任務管理和狀態控制
 */

import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  TeslaLoadingProvider,
  useTeslaLoadingSystem,
  TeslaGlobalLoading,
  TeslaTaskStatus,
} from '@/components/loading/TeslaLoadingSystem';
import { 
  assertions, 
  eventHelpers, 
  loadingHelpers 
} from '@/__tests__/utils/test-helpers';

// 測試組件
const LoadingTestComponent: React.FC = () => {
  const {
    state,
    addTask,
    startTask,
    completeTask,
    failTask,
    updateProgress,
    clearAll,
    isLoading,
    getProgress,
  } = useTeslaLoadingSystem();

  const handleAddTask = () => {
    addTask({
      id: 'test-task-1',
      name: '測試任務',
      priority: 'normal',
      timeout: 5000,
    });
  };

  const handleStartTask = () => {
    startTask('test-task-1');
  };

  const handleCompleteTask = () => {
    completeTask('test-task-1');
  };

  const handleFailTask = () => {
    failTask('test-task-1', '任務失敗');
  };

  const handleUpdateProgress = () => {
    updateProgress('test-task-1', 50, '進行中...');
  };

  return (
    <div data-testid="loading-test-component">
      <div data-testid="global-loading">
        載入中: {isLoading() ? '是' : '否'}
      </div>
      <div data-testid="global-progress">
        進度: {getProgress()}%
      </div>
      <div data-testid="task-count">
        任務數量: {Object.keys(state.tasks).length}
      </div>
      <button data-testid="add-task" onClick={handleAddTask}>
        新增任務
      </button>
      <button data-testid="start-task" onClick={handleStartTask}>
        開始任務
      </button>
      <button data-testid="complete-task" onClick={handleCompleteTask}>
        完成任務
      </button>
      <button data-testid="fail-task" onClick={handleFailTask}>
        失敗任務
      </button>
      <button data-testid="update-progress" onClick={handleUpdateProgress}>
        更新進度
      </button>
      <button data-testid="clear-all" onClick={clearAll}>
        清除全部
      </button>
    </div>
  );
};

const renderWithProvider = (component: React.ReactElement) => {
  return render(
    <TeslaLoadingProvider>
      {component}
    </TeslaLoadingProvider>
  );
};

describe('TeslaLoadingProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('基本功能', () => {
    it('應該正確提供載入 context', () => {
      renderWithProvider(<LoadingTestComponent />);

      const component = screen.getByTestId('loading-test-component');
      assertions.isVisible(component);
      
      expect(screen.getByTestId('global-loading')).toHaveTextContent('載入中: 否');
      expect(screen.getByTestId('global-progress')).toHaveTextContent('進度: 0%');
      expect(screen.getByTestId('task-count')).toHaveTextContent('任務數量: 0');
    });

    it('沒有 Provider 時應該拋出錯誤', () => {
      // 捕獲錯誤，避免測試失敗
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      expect(() => {
        render(<LoadingTestComponent />);
      }).toThrow('useTeslaLoadingSystem must be used within a TeslaLoadingProvider');
      
      consoleSpy.mockRestore();
    });
  });

  describe('任務管理', () => {
    it('應該能夠新增任務', async () => {
      renderWithProvider(<LoadingTestComponent />);

      const addButton = screen.getByTestId('add-task');
      await eventHelpers.click(addButton);

      expect(screen.getByTestId('task-count')).toHaveTextContent('任務數量: 1');
    });

    it('應該能夠開始任務', async () => {
      renderWithProvider(<LoadingTestComponent />);

      // 先新增任務
      const addButton = screen.getByTestId('add-task');
      await eventHelpers.click(addButton);

      // 然後開始任務
      const startButton = screen.getByTestId('start-task');
      await eventHelpers.click(startButton);

      expect(screen.getByTestId('global-loading')).toHaveTextContent('載入中: 是');
    });

    it('應該能夠完成任務', async () => {
      renderWithProvider(<LoadingTestComponent />);

      // 新增和開始任務
      const addButton = screen.getByTestId('add-task');
      await eventHelpers.click(addButton);

      const startButton = screen.getByTestId('start-task');
      await eventHelpers.click(startButton);

      // 完成任務
      const completeButton = screen.getByTestId('complete-task');
      await eventHelpers.click(completeButton);

      await waitFor(() => {
        expect(screen.getByTestId('global-loading')).toHaveTextContent('載入中: 否');
      });
    });

    it('應該能夠標記任務失敗', async () => {
      renderWithProvider(<LoadingTestComponent />);

      // 新增和開始任務
      const addButton = screen.getByTestId('add-task');
      await eventHelpers.click(addButton);

      const startButton = screen.getByTestId('start-task');
      await eventHelpers.click(startButton);

      // 標記失敗
      const failButton = screen.getByTestId('fail-task');
      await eventHelpers.click(failButton);

      await waitFor(() => {
        expect(screen.getByTestId('global-loading')).toHaveTextContent('載入中: 否');
      });
    });

    it('應該能夠更新任務進度', async () => {
      renderWithProvider(<LoadingTestComponent />);

      // 新增和開始任務
      const addButton = screen.getByTestId('add-task');
      await eventHelpers.click(addButton);

      const startButton = screen.getByTestId('start-task');
      await eventHelpers.click(startButton);

      // 更新進度
      const updateButton = screen.getByTestId('update-progress');
      await eventHelpers.click(updateButton);

      expect(screen.getByTestId('global-progress')).toHaveTextContent('進度: 50%');
    });

    it('應該能夠清除所有任務', async () => {
      renderWithProvider(<LoadingTestComponent />);

      // 新增任務
      const addButton = screen.getByTestId('add-task');
      await eventHelpers.click(addButton);

      // 清除全部
      const clearButton = screen.getByTestId('clear-all');
      await eventHelpers.click(clearButton);

      expect(screen.getByTestId('task-count')).toHaveTextContent('任務數量: 0');
      expect(screen.getByTestId('global-loading')).toHaveTextContent('載入中: 否');
    });
  });

  describe('優先級管理', () => {
    it('應該按優先級排序任務', async () => {
      const PriorityTestComponent = () => {
        const { addTask, state } = useTeslaLoadingSystem();

        const addHighPriorityTask = () => {
          addTask({
            id: 'high-priority',
            name: '高優先級任務',
            priority: 'critical',
          });
        };

        const addLowPriorityTask = () => {
          addTask({
            id: 'low-priority',
            name: '低優先級任務',
            priority: 'normal',
          });
        };

        return (
          <div>
            <button data-testid="add-high" onClick={addHighPriorityTask}>
              新增高優先級
            </button>
            <button data-testid="add-low" onClick={addLowPriorityTask}>
              新增低優先級
            </button>
            <div data-testid="queue-order">
              {state.queue.join(',')}
            </div>
          </div>
        );
      };

      renderWithProvider(<PriorityTestComponent />);

      // 先新增低優先級，再新增高優先級
      await eventHelpers.click(screen.getByTestId('add-low'));
      await eventHelpers.click(screen.getByTestId('add-high'));

      // 高優先級任務應該排在前面
      const queueOrder = screen.getByTestId('queue-order');
      expect(queueOrder.textContent).toBe('high-priority,low-priority');
    });
  });

  describe('自動清理', () => {
    it('應該自動清理完成的任務', async () => {
      vi.useFakeTimers();

      const CleanupTestComponent = () => {
        const { addTask, completeTask, state } = useTeslaLoadingSystem();

        const handleAddAndComplete = () => {
          addTask({
            id: 'cleanup-test',
            name: '清理測試',
            priority: 'normal',
          });
          
          setTimeout(() => {
            completeTask('cleanup-test');
          }, 100);
        };

        return (
          <div>
            <button data-testid="add-complete" onClick={handleAddAndComplete}>
              新增並完成
            </button>
            <div data-testid="task-exists">
              {state.tasks['cleanup-test'] ? '存在' : '不存在'}
            </div>
          </div>
        );
      };

      renderWithProvider(<CleanupTestComponent />);

      await eventHelpers.click(screen.getByTestId('add-complete'));

      // 快進時間到任務完成
      act(() => {
        vi.advanceTimersByTime(200);
      });

      // 快進到清理時間（預設 5 秒後清理）
      act(() => {
        vi.advanceTimersByTime(6000);
      });

      await waitFor(() => {
        expect(screen.getByTestId('task-exists')).toHaveTextContent('不存在');
      });

      vi.useRealTimers();
    });
  });
});

describe('TeslaGlobalLoading', () => {
  it('沒有載入任務時不應該顯示', () => {
    renderWithProvider(<TeslaGlobalLoading />);

    const globalLoading = screen.queryByTestId('global-loading-indicator');
    expect(globalLoading).not.toBeInTheDocument();
  });

  it('有載入任務時應該顯示', async () => {
    const GlobalLoadingTestComponent = () => {
      const { addTask, startTask } = useTeslaLoadingSystem();

      const handleStartLoading = () => {
        addTask({
          id: 'global-test',
          name: '全域載入測試',
          priority: 'normal',
        });
        startTask('global-test');
      };

      return (
        <div>
          <button data-testid="start-loading" onClick={handleStartLoading}>
            開始載入
          </button>
          <TeslaGlobalLoading />
        </div>
      );
    };

    renderWithProvider(<GlobalLoadingTestComponent />);

    await eventHelpers.click(screen.getByTestId('start-loading'));

    const globalLoading = screen.getByTestId('global-loading-indicator');
    assertions.isVisible(globalLoading);
  });

  it('應該顯示當前任務名稱', async () => {
    const GlobalLoadingTestComponent = () => {
      const { addTask, startTask } = useTeslaLoadingSystem();

      const handleStartLoading = () => {
        addTask({
          id: 'named-test',
          name: '具名載入測試',
          priority: 'normal',
        });
        startTask('named-test');
      };

      return (
        <div>
          <button data-testid="start-named-loading" onClick={handleStartLoading}>
            開始具名載入
          </button>
          <TeslaGlobalLoading showTasks />
        </div>
      );
    };

    renderWithProvider(<GlobalLoadingTestComponent />);

    await eventHelpers.click(screen.getByTestId('start-named-loading'));

    expect(screen.getByText('具名載入測試')).toBeInTheDocument();
  });

  it('應該支援不同位置', () => {
    const positions = ['top', 'bottom', 'center'] as const;

    positions.forEach(position => {
      const { unmount } = renderWithProvider(
        <TeslaGlobalLoading position={position} />
      );

      // 這裡我們無法直接測試 CSS 類別，但可以確保組件正常渲染
      unmount();
    });
  });
});

describe('TeslaTaskStatus', () => {
  it('應該顯示任務狀態', async () => {
    const TaskStatusTestComponent = () => {
      const { addTask } = useTeslaLoadingSystem();

      React.useEffect(() => {
        addTask({
          id: 'status-test',
          name: '狀態測試任務',
          priority: 'normal',
        });
      }, [addTask]);

      return <TeslaTaskStatus taskId="status-test" />;
    };

    renderWithProvider(<TaskStatusTestComponent />);

    const taskStatus = screen.getByText('狀態測試任務');
    assertions.isVisible(taskStatus);
  });

  it('任務不存在時不應該顯示', () => {
    renderWithProvider(<TeslaTaskStatus taskId="non-existent" />);

    const taskStatus = screen.queryByText(/任務/);
    expect(taskStatus).not.toBeInTheDocument();
  });

  it('應該支援緊湊和詳細變體', async () => {
    const TaskVariantTestComponent = () => {
      const { addTask } = useTeslaLoadingSystem();

      React.useEffect(() => {
        addTask({
          id: 'variant-test',
          name: '變體測試',
          priority: 'normal',
          progress: 75,
        });
      }, [addTask]);

      return (
        <div>
          <TeslaTaskStatus taskId="variant-test" variant="compact" />
          <TeslaTaskStatus taskId="variant-test" variant="detailed" />
        </div>
      );
    };

    renderWithProvider(<TaskVariantTestComponent />);

    // 兩種變體都應該顯示任務名稱
    const taskNames = screen.getAllByText('變體測試');
    expect(taskNames).toHaveLength(2);
  });
});

describe('載入系統效能', () => {
  it('大量任務處理效能', async () => {
    const PerformanceTestComponent = () => {
      const { addTask, state } = useTeslaLoadingSystem();

      const addManyTasks = () => {
        const startTime = performance.now();
        
        for (let i = 0; i < 100; i++) {
          addTask({
            id: `task-${i}`,
            name: `任務 ${i}`,
            priority: 'normal',
          });
        }
        
        const endTime = performance.now();
        const duration = endTime - startTime;
        
        // 100 個任務應該在 50ms 內添加完成
        expect(duration).toBeLessThan(50);
      };

      return (
        <div>
          <button data-testid="add-many" onClick={addManyTasks}>
            新增大量任務
          </button>
          <div data-testid="task-count">{Object.keys(state.tasks).length}</div>
        </div>
      );
    };

    renderWithProvider(<PerformanceTestComponent />);

    await eventHelpers.click(screen.getByTestId('add-many'));

    expect(screen.getByTestId('task-count')).toHaveTextContent('100');
  });

  it('進度計算效能', async () => {
    const ProgressPerformanceComponent = () => {
      const { addTask, updateProgress, getProgress } = useTeslaLoadingSystem();

      const testProgressCalculation = () => {
        // 新增多個任務
        for (let i = 0; i < 50; i++) {
          addTask({
            id: `progress-task-${i}`,
            name: `進度任務 ${i}`,
            priority: 'normal',
          });
        }

        const startTime = performance.now();
        
        // 更新所有任務進度
        for (let i = 0; i < 50; i++) {
          updateProgress(`progress-task-${i}`, Math.random() * 100);
        }
        
        // 計算全域進度
        const progress = getProgress();
        
        const endTime = performance.now();
        const duration = endTime - startTime;
        
        // 進度計算應該很快
        expect(duration).toBeLessThan(10);
        expect(progress).toBeGreaterThanOrEqual(0);
        expect(progress).toBeLessThanOrEqual(100);
      };

      return (
        <button data-testid="test-progress" onClick={testProgressCalculation}>
          測試進度計算
        </button>
      );
    };

    renderWithProvider(<ProgressPerformanceComponent />);

    await eventHelpers.click(screen.getByTestId('test-progress'));
  });
});