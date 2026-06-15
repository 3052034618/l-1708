import { create } from 'zustand';
import type { Task, TaskStatus, TaskParams, Warning } from '@/types';

interface TaskState {
  tasks: Task[];
  currentTask: Task | null;
  warnings: Warning[];
  loading: boolean;
  filters: {
    status?: TaskStatus;
    estuaryId?: string;
    keyword?: string;
    page: number;
    pageSize: number;
  };
  total: number;
  fetchTasks: () => Promise<void>;
  fetchTaskById: (id: string) => Promise<Task | null>;
  createTask: (task: Partial<Task>) => Promise<Task>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  setCurrentTask: (task: Task | null) => void;
  setFilters: (filters: Partial<TaskState['filters']>) => void;
  fetchWarnings: (taskId?: string) => Promise<void>;
  handleWarning: (warningId: string, note: string) => Promise<void>;
  startTaskSimulation: (taskId: string) => void;
  stopTaskSimulation: (taskId: string) => void;
}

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

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  currentTask: null,
  warnings: [],
  loading: false,
  filters: {
    page: 1,
    pageSize: 10,
  },
  total: 0,

  fetchTasks: async () => {
    set({ loading: true });
    await new Promise(resolve => setTimeout(resolve, 500));
    const allTasks = generateMockTasks();
    const { filters } = get();
    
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
    
    set({ tasks: paged, total: filtered.length, loading: false });
  },

  fetchTaskById: async (id) => {
    set({ loading: true });
    await new Promise(resolve => setTimeout(resolve, 300));
    const tasks = generateMockTasks();
    const task = tasks.find(t => t.id === id) || null;
    if (task) {
      set({ currentTask: task, loading: false });
    }
    return task;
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
    };
    set(state => ({ tasks: [newTask, ...state.tasks] }));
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
    await new Promise(resolve => setTimeout(resolve, 300));
    let warnings = generateMockWarnings();
    if (taskId) {
      warnings = warnings.filter(w => w.taskId === taskId);
    }
    set({ warnings });
  },

  handleWarning: async (warningId, note) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    set(state => ({
      warnings: state.warnings.map(w => 
        w.id === warningId 
          ? { ...w, status: 'resolved', handlingNote: note, handledAt: new Date().toISOString(), handlerName: '张工' }
          : w
      ),
    }));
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
}));
