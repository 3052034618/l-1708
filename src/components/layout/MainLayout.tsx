import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useEffect } from 'react';
import { useTaskStore } from '@/store/taskStore';
import { useMonitorStore } from '@/store/monitorStore';

const pageTitleMap: Record<string, string> = {
  '/dashboard': '仪表盘',
  '/tasks': '任务管理',
  '/tasks/new': '新建任务',
  '/monitor': '实时监控',
  '/visualization/salinity': '盐度分布',
  '/visualization/sediment': '冲淤分析',
  '/recommendation': '推荐引擎',
  '/approval': '审批中心',
  '/reports': '报告中心',
  '/settings': '系统设置',
};

export default function MainLayout() {
  const location = useLocation();
  const { fetchWarnings } = useTaskStore();
  const { fetchDashboardStats } = useMonitorStore();

  useEffect(() => {
    fetchWarnings();
    fetchDashboardStats();
  }, [fetchWarnings, fetchDashboardStats]);

  const getPageTitle = () => {
    const path = location.pathname;
    for (const [key, title] of Object.entries(pageTitleMap)) {
      if (path.startsWith(key) && key !== '/tasks') {
        return title;
      }
    }
    if (path.startsWith('/tasks')) {
      return path.includes('/new') ? '新建任务' : '任务管理';
    }
    return '';
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title={getPageTitle()} />
        <main className="flex-1 overflow-auto">
          <div className="p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
