import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Plus, 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight,
  MoreHorizontal,
  Play,
  Eye,
  Trash2,
  AlertCircle
} from 'lucide-react';
import { useTaskStore } from '@/store/taskStore';
import StatusBadge from '@/components/common/StatusBadge';
import ProgressBar from '@/components/common/ProgressBar';
import { TASK_STATUS_MAP, PRIORITY_OPTIONS } from '@/constants';
import { formatDate } from '@/utils';
import type { TaskStatus } from '@/types';

export default function TaskList() {
  const navigate = useNavigate();
  const { tasks, total, filters, loading, fetchTasks, setFilters, deleteTask, startTaskSimulation } = useTaskStore();
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handlePageChange = (page: number) => {
    setFilters({ page });
    fetchTasks();
  };

  const handleStatusFilter = (status: TaskStatus | undefined) => {
    setFilters({ status, page: 1 });
    fetchTasks();
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters({ keyword: e.target.value, page: 1 });
    setTimeout(() => fetchTasks(), 300);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('确定要删除这个任务吗？')) {
      await deleteTask(id);
    }
  };

  const handleStartSimulation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    startTaskSimulation(id);
  };

  const totalPages = Math.ceil(total / filters.pageSize);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">任务管理</h2>
          <p className="text-slate-400 text-sm mt-1">管理所有河口淤积预测计算任务</p>
        </div>
        <button
          onClick={() => navigate('/tasks/new')}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 hover:shadow-xl transition-all duration-300"
        >
          <Plus className="w-5 h-5" />
          新建任务
        </button>
      </div>

      <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl backdrop-blur-sm overflow-hidden">
        <div className="p-4 border-b border-slate-700/50 flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[200px] max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="搜索任务名称、河口..."
                value={filters.keyword || ''}
                onChange={handleSearch}
                className="w-full h-10 pl-9 pr-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
              />
            </div>
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${
              showFilters 
                ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' 
                : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Filter className="w-4 h-4" />
            筛选
          </button>

          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-400">优先级:</span>
            {PRIORITY_OPTIONS.map((p) => (
              <button
                key={p.value}
                className="px-2.5 py-1 text-xs rounded-md bg-slate-700/30 text-slate-400 hover:text-white hover:bg-slate-700/50 transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="px-4 py-3 bg-slate-900/30 border-b border-slate-700/50"
          >
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleStatusFilter(undefined)}
                className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${
                  !filters.status 
                    ? 'bg-cyan-500/20 text-cyan-400' 
                    : 'bg-slate-700/50 text-slate-400 hover:text-white'
                }`}
              >
                全部
              </button>
              {Object.entries(TASK_STATUS_MAP).map(([key, value]) => (
                <button
                  key={key}
                  onClick={() => handleStatusFilter(key as TaskStatus)}
                  className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${
                    filters.status === key 
                      ? 'bg-cyan-500/20 text-cyan-400' 
                      : 'bg-slate-700/50 text-slate-400 hover:text-white'
                  }`}
                >
                  {value.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-900/30">
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  任务名称
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  河口
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  状态
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  进度
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  优先级
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  创建时间
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-slate-400 uppercase tracking-wider">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto" />
                    <p className="text-slate-400 text-sm mt-3">加载中...</p>
                  </td>
                </tr>
              ) : tasks.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <AlertCircle className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                    <p className="text-slate-400">暂无任务数据</p>
                  </td>
                </tr>
              ) : (
                tasks.map((task, index) => (
                  <motion.tr
                    key={task.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-slate-700/20 cursor-pointer transition-colors group"
                    onClick={() => navigate(`/tasks/${task.id}`)}
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/10 flex items-center justify-center flex-shrink-0">
                          <span className="text-cyan-400 font-bold text-sm">
                            {task.estuaryName.charAt(0)}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="text-white font-medium truncate">{task.name}</p>
                          <p className="text-xs text-slate-500 truncate">ID: {task.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-slate-300 text-sm">{task.estuaryName}</span>
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={task.status} size="sm" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="w-32">
                        <ProgressBar progress={task.progress} height={6} />
                        <span className="text-xs text-slate-400 mt-1 block">{task.progress}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span 
                        className="text-xs font-medium"
                        style={{ 
                          color: PRIORITY_OPTIONS.find(p => p.value === task.priority)?.color 
                        }}
                      >
                        {PRIORITY_OPTIONS.find(p => p.value === task.priority)?.label}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-slate-400 text-sm">
                        {formatDate(task.createdAt, 'YYYY-MM-DD HH:mm')}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => handleStartSimulation(task.id, e)}
                          className="p-2 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                          title="开始计算"
                        >
                          <Play className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); navigate(`/tasks/${task.id}`); }}
                          className="p-2 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 transition-colors"
                          title="查看详情"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => handleDelete(task.id, e)}
                          className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          title="删除"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <button className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/50 transition-colors">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 border-t border-slate-700/50 flex items-center justify-between">
          <span className="text-sm text-slate-400">
            共 {total} 条记录
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handlePageChange(filters.page - 1)}
              disabled={filters.page <= 1}
              className="p-2 rounded-lg bg-slate-700/50 text-slate-300 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (filters.page <= 3) {
                pageNum = i + 1;
              } else if (filters.page >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = filters.page - 2 + i;
              }
              return (
                <button
                  key={pageNum}
                  onClick={() => handlePageChange(pageNum)}
                  className={`w-9 h-9 rounded-lg text-sm transition-colors ${
                    filters.page === pageNum
                      ? 'bg-cyan-500/20 text-cyan-400 font-medium'
                      : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
            <button
              onClick={() => handlePageChange(filters.page + 1)}
              disabled={filters.page >= totalPages}
              className="p-2 rounded-lg bg-slate-700/50 text-slate-300 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
