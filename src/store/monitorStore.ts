import { create } from 'zustand';
import type { DashboardStats, DailyStats, SaltWedgePosition } from '@/types';

interface MonitorState {
  dashboardStats: DashboardStats;
  dailyStats: DailyStats[];
  saltWedgeData: SaltWedgePosition[];
  depositionRate: number;
  currentMonitoring: boolean;
  fetchDashboardStats: () => Promise<void>;
  fetchDailyStats: () => Promise<void>;
  fetchSaltWedgeData: (taskId: string) => Promise<void>;
  startMonitoring: (taskId: string) => void;
  stopMonitoring: () => void;
  updateRealTimeData: () => void;
}

export const useMonitorStore = create<MonitorState>((set, get) => ({
  dashboardStats: {
    totalTasks: 0,
    runningTasks: 0,
    completedTasks: 0,
    todayWarnings: 0,
    completionRate: 0,
    convergenceCount: 0,
    avgCalculationTime: 0,
    pendingApprovals: 0,
  },
  dailyStats: [],
  saltWedgeData: [],
  depositionRate: 0,
  currentMonitoring: false,

  fetchDashboardStats: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    set({
      dashboardStats: {
        totalTasks: 156,
        runningTasks: 12,
        completedTasks: 98,
        todayWarnings: 5,
        completionRate: 78.5,
        convergenceCount: 23,
        avgCalculationTime: 45.6,
        pendingApprovals: 8,
      },
    });
  },

  fetchDailyStats: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const stats: DailyStats[] = [];
    for (let i = 14; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      stats.push({
        date: date.toISOString().split('T')[0],
        tasksCreated: Math.floor(Math.random() * 10) + 5,
        tasksCompleted: Math.floor(Math.random() * 8) + 3,
        warningsCount: Math.floor(Math.random() * 5),
        convergenceCount: Math.floor(Math.random() * 3) + 1,
        completionRate: Math.floor(Math.random() * 20) + 70,
      });
    }
    set({ dailyStats: stats });
  },

  fetchSaltWedgeData: async (_taskId) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const data: SaltWedgePosition[] = [];
    for (let i = 0; i < 50; i++) {
      data.push({
        timestamp: i * 0.5,
        distance: 8 + Math.sin(i * 0.2) * 3 + Math.random() * 2,
        depth: 5 + Math.cos(i * 0.15) * 2 + Math.random() * 1,
        salinity: 20 + Math.sin(i * 0.1) * 10 + Math.random() * 3,
        velocity: 0.5 + Math.sin(i * 0.25) * 0.3 + Math.random() * 0.2,
      });
    }
    set({ saltWedgeData: data, depositionRate: 1.2 + Math.random() * 0.5 });
  },

  startMonitoring: (_taskId) => {
    set({ currentMonitoring: true });
  },

  stopMonitoring: () => {
    set({ currentMonitoring: false });
  },

  updateRealTimeData: () => {
    const { saltWedgeData, depositionRate } = get();
    const lastData = saltWedgeData[saltWedgeData.length - 1];
    if (!lastData) return;

    const newData: SaltWedgePosition = {
      timestamp: lastData.timestamp + 0.5,
      distance: lastData.distance + (Math.random() - 0.5) * 0.5,
      depth: lastData.depth + (Math.random() - 0.5) * 0.3,
      salinity: lastData.salinity + (Math.random() - 0.5) * 1,
      velocity: lastData.velocity + (Math.random() - 0.5) * 0.1,
    };

    set({
      saltWedgeData: [...saltWedgeData.slice(-100), newData],
      depositionRate: depositionRate + (Math.random() - 0.5) * 0.1,
    });
  },
}));
