import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Task, TaskStatus, TaskParams, Warning, OperationLog, Approval } from '@/types';

interface PausedEstuary {
  estuaryId: string;
  estuaryName: string;
  reason: string;
  deviationCount: number;
  notifiedAt: string;
  notifiedTo: string;
}

interface TaskState {
  tasks: Task[];
  currentTask: Task | null;
  warnings: Warning[];
  approvals: Approval[];
  operationLogs: OperationLog[];
  pausedEstuaries: PausedEstuary[];
  loading: boolean;
  filters: {
    status?: TaskStatus;
    estuaryId?: string;
    keyword?: string;
    page: number;
    pageSize: number;
  };
  total: number;
  _initialized: boolean;
  fetchTasks: () => Promise<void>;
  fetchTaskById: (id: string) => Promise<Task | null>;
  createTask: (task: Partial<Task>) => Promise<Task>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  setCurrentTask: (task: Task | null) => void;
  setFilters: (filters: Partial<TaskState['filters']>) => void;
  fetchWarnings: (taskId?: string) => Promise<void>;
  handleWarning: (warningId: string, data: { note: string; adjustmentType: 'runoff' | 'dredging'; adjustmentDetail: string }) => Promise<void>;
  startTaskSimulation: (taskId: string) => void;
  stopTaskSimulation: (taskId: string) => void;
  addOperationLog: (taskId: string, action: string, detail: string) => void;
  fetchOperationLogs: (taskId: string) => Promise<OperationLog[]>;
  getPausedEstuaries: () => Promise<PausedEstuary[]>;
  isEstuaryPaused: (estuaryId: string) => boolean;
}

const generateMockParams = (taskId: string): TaskParams => ({
  id: `params-${taskId}`,
  taskId,
  boundaryConditions: {
    upstreamFlow: 30000,
    tidalRange: 2.5,
    tidalType: 'spring',
    seaLevel: 0,
    windSpeed: 5,
    windDirection: 135,
  },
  sedimentParams: {
    sedimentConcentration: 0.3,
    medianGrainSize: 0.05,
    settlingVelocity: 0.001,
    erosionCoefficient: 0.0005,
    depositionCoefficient: 0.001,
  },
  gridConfig: {
    gridSize: 'medium',
    resolution: 50,
    boundaryLayers: 3,
  },
  hydroConfig: {
    calculationDuration: 72,
    timeStep: 600,
    turbulenceModel: 'k-epsilon',
  },
});

const generateMockTasks = (): Task[] => {
  const estuaries = [
    { id: 'est-001', name: '长江口' },
    { id: 'est-002', name: '黄河口' },
    { id: 'est-003', name: '珠江口' },
    { id: 'est-004', name: '钱塘江口' },
  ];
  const statuses: TaskStatus[] = [
    'pending_verify',
    'grid_generation',
    'hydro_calculation',
    'salinity_evolution',
    'sediment_transport',
    'deposition_assessment',
    'completed',
    'pending_approval_1',
    'pending_approval_2',
    'exception',
  ];
  const tasks: Task[] = [];
  
  for (let i = 1; i <= 20; i++) {
    const estuary = estuaries[i % estuaries.length];
    const status = statuses[i % statuses.length];
    const progress = status === 'completed' ? 100 : 
                     status === 'pending_verify' ? 5 :
                     status === 'grid_generation' ? 15 :
                     status === 'hydro_calculation' ? 35 :
                     status === 'salinity_evolution' ? 50 :
                     status === 'sediment_transport' ? 70 :
                     status === 'deposition_assessment' ? 90 :
                     status === 'exception' ? 45 :
                     status === 'pending_approval_1' ? 100 :
                     status === 'pending_approval_2' ? 100 : 100;
    
    tasks.push({
      id: `task-${String(i).padStart(3, '0')}`,
      estuaryId: estuary.id,
      estuaryName: estuary.name,
      name: `${estuary.name}淤积预测-${i}`,
      status,
      creatorId: 'user-001',
      creatorName: '张工',
      createdAt: new Date(Date.now() - i * 86400000).toISOString(),
      updatedAt: new Date(Date.now() - i * 3600000).toISOString(),
      progress,
      priority: i % 3 === 0 ? 'high' : i % 2 === 0 ? 'medium' : 'low',
      description: `针对${estuary.name}的水动力-盐度-泥沙耦合模拟任务，分析不同潮型下的淤积分布。`,
      params: generateMockParams(`task-${String(i).padStart(3, '0')}`),
      deviationCount: i === 5 ? 3 : 0,
    });
  }
  return tasks;
};

const generateMockWarnings = (): Warning[] => {
  const warnings: Warning[] = [
    {
      id: 'warn-001',
      taskId: 'task-003',
      taskName: '黄河口淤积预测-3',
      type: 'salinity',
      level: 'warning',
      message: '盐水楔上溯距离超出预警阈值，当前距离15.2km，阈值12km',
      status: 'unhandled',
      createdAt: new Date(Date.now() - 1800000).toISOString(),
    },
    {
      id: 'warn-002',
      taskId: 'task-005',
      taskName: '钱塘江口淤积预测-5',
      type: 'sediment',
      level: 'danger',
      message: '淤积速率超过安全阈值，当前速率2.3cm/d，阈值1.5cm/d',
      status: 'handling',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      handlerId: 'user-001',
      handlerName: '张工',
    },
    {
      id: 'warn-003',
      taskId: 'task-007',
      taskName: '珠江口淤积预测-7',
      type: 'calculation',
      level: 'info',
      message: '水动力计算收敛速度较慢，预计超时30分钟',
      status: 'resolved',
      createdAt: new Date(Date.now() - 7200000).toISOString(),
      handlerId: 'user-001',
      handlerName: '张工',
      handledAt: new Date(Date.now() - 5400000).toISOString(),
      handlingNote: '已调整计算参数，增加收敛条件',
    },
    {
      id: 'warn-004',
      taskId: 'task-009',
      taskName: '长江口淤积预测-9',
      type: 'system',
      level: 'critical',
      message: '连续三次淤积量偏差超过20%，该河口任务已暂停',
      status: 'unhandled',
      createdAt: new Date(Date.now() - 600000).toISOString(),
    },
  ];
  return warnings;
};

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: [],
      currentTask: null,
      warnings: [],
      approvals: [],
      operationLogs: [],
      pausedEstuaries: [
        {
          estuaryId: 'est-004',
          estuaryName: '钱塘江口',
          reason: '连续三次淤积量偏差超过20%',
          deviationCount: 3,
          notifiedAt: new Date(Date.now() - 86400000).toISOString(),
          notifiedTo: '首席科学家 - 王教授',
        },
      ],
      loading: false,
      filters: {
        page: 1,
        pageSize: 10,
      },
      total: 0,
      _initialized: false,

      fetchTasks: async () => {
        set({ loading: true });
        await new Promise(resolve => setTimeout(resolve, 300));
        
        const state = get();
        let allTasks = state.tasks;
        
        if (!state._initialized || allTasks.length === 0) {
          allTasks = generateMockTasks();
          set({ tasks: allTasks, _initialized: true });
        }
        
        const { filters } = state;
        
        let filtered = allTasks;
        if (filters.status) {
          filtered = filtered.filter(t => t.status === filters.status);
        }
        if (filters.estuaryId) {
          filtered = filtered.filter(t => t.estuaryId === filters.estuaryId);
        }
        if (filters.keyword) {
          filtered = filtered.filter(t => 
            t.name.includes(filters.keyword!) || t.estuaryName.includes(filters.keyword!)
          );
        }
        
        const start = (filters.page - 1) * filters.pageSize;
        const paged = filtered.slice(start, start + filters.pageSize);
        
        set({ total: filtered.length, loading: false });
      },

      fetchTaskById: async (id) => {
        set({ loading: true });
        await new Promise(resolve => setTimeout(resolve, 200));
        
        const state = get();
        let task = state.tasks.find(t => t.id === id);
        
        if (!task) {
          const allTasks = generateMockTasks();
          task = allTasks.find(t => t.id === id) || null;
        }
        
        if (task) {
          const taskWithParams = {
            ...task,
            params: task.params || generateMockParams(task.id),
          };
          set({ currentTask: taskWithParams, loading: false });
          return taskWithParams;
        }
        
        set({ loading: false });
        return null;
      },

      createTask: async (taskData) => {
        await new Promise(resolve => setTimeout(resolve, 800));
        const newTask: Task = {
          id: `task-${Date.now()}`,
          estuaryId: taskData.estuaryId || 'est-001',
          estuaryName: taskData.estuaryName || '长江口',
          name: taskData.name || '新建任务',
          status: 'pending_verify',
          creatorId: 'user-001',
          creatorName: '张工',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          progress: 0,
          priority: taskData.priority || 'medium',
          description: taskData.description,
          params: taskData.params,
          deviationCount: 0,
        };
        set(state => ({ 
          tasks: [newTask, ...state.tasks],
          _initialized: true,
        }));
        
        get().addOperationLog(newTask.id, '创建任务', '提交新的淤积预测计算任务');
        get().addOperationLog(newTask.id, '参数校验通过', '边界条件与泥沙参数校验通过');
        
        return newTask;
      },

      updateTask: async (id, updates) => {
        await new Promise(resolve => setTimeout(resolve, 300));
        set(state => ({
          tasks: state.tasks.map(t => t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t),
          currentTask: state.currentTask?.id === id 
            ? { ...state.currentTask, ...updates, updatedAt: new Date().toISOString() } 
            : state.currentTask,
        }));
      },

      deleteTask: async (id) => {
        await new Promise(resolve => setTimeout(resolve, 300));
        set(state => ({
          tasks: state.tasks.filter(t => t.id !== id),
        }));
      },

      setCurrentTask: (task) => set({ currentTask: task }),

      setFilters: (newFilters) => {
        set(state => ({
          filters: { ...state.filters, ...newFilters, page: newFilters.page ?? state.filters.page },
        }));
      },

      fetchWarnings: async (taskId) => {
        await new Promise(resolve => setTimeout(resolve, 200));
        const state = get();
        let warnings = state.warnings;
        
        if (!state._initialized || warnings.length === 0) {
          warnings = generateMockWarnings();
          set({ warnings });
        }
        
        if (taskId) {
          warnings = warnings.filter(w => w.taskId === taskId);
        }
      },

      handleWarning: async (warningId, data) => {
        await new Promise(resolve => setTimeout(resolve, 500));
        set(state => ({
          warnings: state.warnings.map(w => 
            w.id === warningId 
              ? { 
                  ...w, 
                  status: 'resolved' as const, 
                  handlingNote: data.note, 
                  adjustmentType: data.adjustmentType,
                  adjustmentDetail: data.adjustmentDetail,
                  handledAt: new Date().toISOString(), 
                  handlerName: '张工',
                }
              : w
          ),
        }));
        
        const warning = get().warnings.find(w => w.id === warningId);
        if (warning) {
          const adjustmentText = data.adjustmentType === 'runoff' 
            ? `调整径流方案：${data.adjustmentDetail}` 
            : `调整疏浚方案：${data.adjustmentDetail}`;
          get().addOperationLog(warning.taskId, '预警处理·已复核', `复核意见：${data.note}。${adjustmentText}`);
        }
      },

      startTaskSimulation: (taskId) => {
        const statusOrder: TaskStatus[] = [
          'grid_generation',
          'hydro_calculation',
          'salinity_evolution',
          'sediment_transport',
          'deposition_assessment',
          'completed',
        ];
        
        let currentIndex = 0;
        const interval = setInterval(() => {
          const { tasks } = get();
          const task = tasks.find(t => t.id === taskId);
          if (!task || task.status === 'completed' || task.status === 'exception') {
            clearInterval(interval);
            return;
          }
          
          const newStatus = statusOrder[currentIndex];
          const newProgress = ((currentIndex + 1) / statusOrder.length) * 100;
          
          const statusNames: Record<string, string> = {
            'grid_generation': '网格生成',
            'hydro_calculation': '水动力计算',
            'salinity_evolution': '盐度演化',
            'sediment_transport': '泥沙输移',
            'deposition_assessment': '淤积评估',
            'completed': '计算完成',
          };
          
          if (currentIndex === 0) {
            get().addOperationLog(taskId, '开始网格生成', '启动计算网格生成模块');
          } else {
            get().addOperationLog(taskId, `开始${statusNames[newStatus]}`, `进入${statusNames[newStatus]}阶段`);
          }
          
          set(state => ({
            tasks: state.tasks.map(t => 
              t.id === taskId 
                ? { ...t, status: newStatus, progress: Math.round(newProgress), updatedAt: new Date().toISOString() }
                : t
            ),
            currentTask: state.currentTask?.id === taskId
              ? { ...state.currentTask, status: newStatus, progress: Math.round(newProgress), updatedAt: new Date().toISOString() }
              : state.currentTask,
          }));
          
          currentIndex++;
          if (currentIndex >= statusOrder.length) {
            clearInterval(interval);
          }
        }, 3000);
      },

      stopTaskSimulation: (_taskId) => {
      },

      addOperationLog: (taskId, action, detail) => {
        const newLog: OperationLog = {
          id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          taskId,
          userId: 'user-001',
          userName: '张工',
          action,
          detail,
          createdAt: new Date().toISOString(),
        };
        set(state => ({
          operationLogs: [newLog, ...state.operationLogs],
        }));
      },

      fetchOperationLogs: async (taskId) => {
        await new Promise(resolve => setTimeout(resolve, 200));
        const logs = get().operationLogs.filter(l => l.taskId === taskId);
        const defaultLogs: OperationLog[] = [
          { id: 'log-1', taskId, userId: 'user-001', userName: '张工', action: '创建任务', detail: '提交新的淤积预测计算任务', createdAt: new Date(Date.now() - 86400000).toISOString() },
          { id: 'log-2', taskId, userId: 'system', userName: '系统', action: '参数校验通过', detail: '边界条件与泥沙参数校验通过', createdAt: new Date(Date.now() - 86300000).toISOString() },
        ];
        return logs.length > 0 ? logs : defaultLogs;
      },

      getPausedEstuaries: async () => {
        await new Promise(resolve => setTimeout(resolve, 200));
        return get().pausedEstuaries;
      },

      isEstuaryPaused: (estuaryId) => {
        return get().pausedEstuaries.some(e => e.estuaryId === estuaryId);
      },
    }),
    {
      name: 'task-storage',
      partialize: (state) => ({
        tasks: state.tasks,
        warnings: state.warnings,
        operationLogs: state.operationLogs,
        pausedEstuaries: state.pausedEstuaries,
        _initialized: state._initialized,
      }),
    }
  )
);
