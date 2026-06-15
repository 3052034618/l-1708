import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Approval, TaskStatus } from '@/types';
import { useTaskStore } from './taskStore';

interface ApprovalState {
  approvals: Approval[];
  loading: boolean;
  _initialized: boolean;
  fetchApprovals: () => Promise<void>;
  createApproval: (taskId: string, taskName: string, level: 1 | 2) => Promise<Approval>;
  handleApproval: (approvalId: string, approved: boolean, opinion: string) => Promise<{ nextStatus: TaskStatus | null; pushedToDispatch: boolean }>;
  getApprovalByTaskId: (taskId: string) => Approval | undefined;
}

const generateMockApprovals = (): Approval[] => [
  {
    id: 'app-001',
    taskId: 'task-001',
    taskName: '长江口淤积预测-2024春季',
    approverId: 'user-002',
    approverName: '李审核',
    level: 1,
    status: 'pending',
    opinion: '',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'app-002',
    taskId: 'task-003',
    taskName: '黄河口淤积预测-方案B',
    approverId: 'user-003',
    approverName: '王首席',
    level: 2,
    status: 'pending',
    opinion: '',
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: 'app-003',
    taskId: 'task-005',
    taskName: '钱塘江口淤积预测',
    approverId: 'user-002',
    approverName: '李审核',
    level: 1,
    status: 'pending',
    opinion: '',
    createdAt: new Date(Date.now() - 259200000).toISOString(),
  },
  {
    id: 'app-004',
    taskId: 'task-002',
    taskName: '珠江口航道淤积分析',
    approverId: 'user-003',
    approverName: '王首席',
    level: 2,
    status: 'approved',
    opinion: '计算结果合理，调度方案可行，同意推送至调度系统。',
    createdAt: new Date(Date.now() - 432000000).toISOString(),
    handledAt: new Date(Date.now() - 360000000).toISOString(),
  },
  {
    id: 'app-005',
    taskId: 'task-004',
    taskName: '闽江口冲淤变化研究',
    approverId: 'user-002',
    approverName: '李审核',
    level: 1,
    status: 'rejected',
    opinion: '泥沙参数设置不合理，需重新校核中值粒径和沉降速度。建议参考2023年实测数据调整。',
    createdAt: new Date(Date.now() - 518400000).toISOString(),
    handledAt: new Date(Date.now() - 432000000).toISOString(),
  },
];

export const useApprovalStore = create<ApprovalState>()(
  persist(
    (set, get) => ({
      approvals: [],
      loading: false,
      _initialized: false,

      fetchApprovals: async () => {
        set({ loading: true });
        await new Promise(resolve => setTimeout(resolve, 300));
        
        const state = get();
        if (!state._initialized || state.approvals.length === 0) {
          set({ approvals: generateMockApprovals(), _initialized: true, loading: false });
        } else {
          set({ loading: false });
        }
      },

      createApproval: async (taskId, taskName, level) => {
        await new Promise(resolve => setTimeout(resolve, 300));
        const newApproval: Approval = {
          id: `app-${Date.now()}`,
          taskId,
          taskName,
          approverId: level === 1 ? 'user-002' : 'user-003',
          approverName: level === 1 ? '李审核' : '王首席',
          level,
          status: 'pending',
          opinion: '',
          createdAt: new Date().toISOString(),
        };
        set(state => ({ 
          approvals: [newApproval, ...state.approvals],
          _initialized: true,
        }));
        
        useTaskStore.getState().addOperationLog(
          taskId, 
          `提交${level === 1 ? '一级' : '二级'}审批`, 
          `任务"${taskName}"已提交至${level === 1 ? '李审核' : '王首席'}进行审批`
        );
        
        return newApproval;
      },

      handleApproval: async (approvalId, approved, opinion) => {
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const approval = get().approvals.find(a => a.id === approvalId);
        if (!approval) {
          return { nextStatus: null, pushedToDispatch: false };
        }

        let nextStatus: TaskStatus | null = null;
        let pushedToDispatch = false;

        if (approved) {
          if (approval.level === 1) {
            nextStatus = 'pending_approval_2';
            const newApproval: Approval = {
              id: `app-${Date.now()}`,
              taskId: approval.taskId,
              taskName: approval.taskName,
              approverId: 'user-003',
              approverName: '王首席',
              level: 2,
              status: 'pending',
              opinion: '',
              createdAt: new Date().toISOString(),
            };
            set(state => ({
              approvals: [
                newApproval,
                ...state.approvals.map(a => 
                  a.id === approvalId 
                    ? { ...a, status: 'approved' as const, opinion, handledAt: new Date().toISOString() }
                    : a
                ),
              ],
            }));
            
            useTaskStore.getState().addOperationLog(
              approval.taskId,
              '一级审批通过',
              `审批意见：${opinion || '无'}。已自动提交至二级审批`
            );
            
            setTimeout(() => {
              useTaskStore.getState().updateTask(approval.taskId, { status: 'pending_approval_2' });
            }, 100);
          } else if (approval.level === 2) {
            nextStatus = 'approved';
            pushedToDispatch = true;
            set(state => ({
              approvals: state.approvals.map(a => 
                a.id === approvalId 
                  ? { ...a, status: 'approved', opinion, handledAt: new Date().toISOString() }
                  : a
              ),
            }));
            
            useTaskStore.getState().addOperationLog(
              approval.taskId,
              '二级审批通过',
              `审批意见：${opinion || '无'}。已推送至调度系统`
            );
            
            setTimeout(() => {
              useTaskStore.getState().updateTask(approval.taskId, { status: 'approved' });
            }, 100);
          }
        } else {
          nextStatus = 'rejected';
          set(state => ({
            approvals: state.approvals.map(a => 
              a.id === approvalId 
                ? { ...a, status: 'rejected', opinion, handledAt: new Date().toISOString() }
                : a
            ),
          }));
          
          useTaskStore.getState().addOperationLog(
            approval.taskId,
            `${approval.level === 1 ? '一级' : '二级'}审批驳回`,
            `驳回意见：${opinion || '无'}`
          );
          
          setTimeout(() => {
            useTaskStore.getState().updateTask(approval.taskId, { status: 'rejected' });
          }, 100);
        }

        return { nextStatus, pushedToDispatch };
      },

      getApprovalByTaskId: (taskId) => {
        return get().approvals.find(a => a.taskId === taskId && a.status === 'pending');
      },
    }),
    {
      name: 'approval-storage',
      partialize: (state) => ({
        approvals: state.approvals,
        _initialized: state._initialized,
      }),
    }
  )
);
