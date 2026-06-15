import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import ReactECharts from 'echarts-for-react';
import { 
  ListTodo, 
  Activity, 
  AlertTriangle, 
  TrendingUp, 
  Clock,
  Zap,
  FileCheck,
  ChevronRight,
  Plus
} from 'lucide-react';
import StatCard from '@/components/common/StatCard';
import StatusBadge from '@/components/common/StatusBadge';
import { useMonitorStore } from '@/store/monitorStore';
import { useTaskStore } from '@/store/taskStore';
import { formatDate } from '@/utils';
import { WARNING_LEVEL_MAP } from '@/constants';

export default function Dashboard() {
  const navigate = useNavigate();
  const { dashboardStats, dailyStats, fetchDashboardStats, fetchDailyStats } = useMonitorStore();
  const { tasks, warnings, fetchTasks, fetchWarnings } = useTaskStore();

  useEffect(() => {
    fetchDashboardStats();
    fetchDailyStats();
    fetchTasks();
    fetchWarnings();
  }, [fetchDashboardStats, fetchDailyStats, fetchTasks, fetchWarnings]);

  const trendChartOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(15, 23, 42, 0.9)',
      borderColor: 'rgba(148, 163, 184, 0.2)',
      textStyle: { color: '#E2E8F0' }
    },
    legend: {
      data: ['创建任务', '完成任务'],
      textStyle: { color: '#94A3B8' },
      top: 0,
      right: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dailyStats.map(d => d.date.slice(5)),
      axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.2)' } },
      axisLabel: { color: '#64748B', fontSize: 11 }
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisLabel: { color: '#64748B', fontSize: 11 },
      splitLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.1)' } }
    },
    series: [
      {
        name: '创建任务',
        type: 'line',
        smooth: true,
        data: dailyStats.map(d => d.tasksCreated),
        lineStyle: { color: '#06B6D4', width: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(6, 182, 212, 0.3)' },
              { offset: 1, color: 'rgba(6, 182, 212, 0)' }
            ]
          }
        },
        itemStyle: { color: '#06B6D4' },
        symbol: 'circle',
        symbolSize: 6
      },
      {
        name: '完成任务',
        type: 'line',
        smooth: true,
        data: dailyStats.map(d => d.tasksCompleted),
        lineStyle: { color: '#10B981', width: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(16, 185, 129, 0.3)' },
              { offset: 1, color: 'rgba(16, 185, 129, 0)' }
            ]
          }
        },
        itemStyle: { color: '#10B981' },
        symbol: 'circle',
        symbolSize: 6
      }
    ]
  };

  const statusChartOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(15, 23, 42, 0.9)',
      borderColor: 'rgba(148, 163, 184, 0.2)',
      textStyle: { color: '#E2E8F0' }
    },
    series: [
      {
        type: 'pie',
        radius: ['55%', '80%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 6,
          borderColor: '#0F172A',
          borderWidth: 2
        },
        label: { show: false },
        emphasis: {
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 'bold',
            color: '#fff'
          }
        },
        data: [
          { value: 12, name: '计算中', itemStyle: { color: '#06B6D4' } },
          { value: 8, name: '待审批', itemStyle: { color: '#8B5CF6' } },
          { value: 98, name: '已完成', itemStyle: { color: '#10B981' } },
          { value: 3, name: '异常', itemStyle: { color: '#EF4444' } },
          { value: 5, name: '队列中', itemStyle: { color: '#F59E0B' } }
        ]
      }
    ]
  };

  const recentTasks = tasks.slice(0, 5);
  const recentWarnings = warnings.slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="任务总数"
          value={dashboardStats.totalTasks}
          icon={ListTodo}
          trend={12.5}
          trendLabel="较上周"
          color="#06B6D4"
          delay={0}
        />
        <StatCard
          title="计算中"
          value={dashboardStats.runningTasks}
          icon={Activity}
          trend={8.3}
          trendLabel="较上周"
          color="#8B5CF6"
          delay={0.1}
        />
        <StatCard
          title="今日预警"
          value={dashboardStats.todayWarnings}
          icon={AlertTriangle}
          trend={-15.2}
          trendLabel="较昨日"
          color="#F59E0B"
          delay={0.2}
        />
        <StatCard
          title="完成率"
          value={`${dashboardStats.completionRate}%`}
          icon={TrendingUp}
          trend={5.8}
          trendLabel="较上月"
          color="#10B981"
          delay={0.3}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="lg:col-span-2 bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-white">任务趋势</h3>
              <p className="text-sm text-slate-400 mt-1">近14天任务创建与完成情况</p>
            </div>
            <div className="flex gap-2">
              {['7天', '14天', '30天'].map((period, i) => (
                <button
                  key={period}
                  className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${
                    i === 1 
                      ? 'bg-cyan-500/20 text-cyan-400' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                  }`}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>
          <ReactECharts
            option={trendChartOption}
            style={{ height: '280px' }}
            opts={{ renderer: 'svg' }}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm"
        >
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-white">任务状态分布</h3>
            <p className="text-sm text-slate-400 mt-1">当前任务状态统计</p>
          </div>
          <ReactECharts
            option={statusChartOption}
            style={{ height: '200px' }}
            opts={{ renderer: 'svg' }}
          />
          <div className="grid grid-cols-2 gap-2 mt-2">
            {[
              { label: '计算中', value: 12, color: '#06B6D4' },
              { label: '待审批', value: 8, color: '#8B5CF6' },
              { label: '已完成', value: 98, color: '#10B981' },
              { label: '异常', value: 3, color: '#EF4444' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-xs text-slate-400">{item.label}</span>
                <span className="text-xs font-medium text-white ml-auto">{item.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="lg:col-span-2 bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl backdrop-blur-sm overflow-hidden"
        >
          <div className="flex items-center justify-between p-6 border-b border-slate-700/50">
            <div>
              <h3 className="text-lg font-semibold text-white">最新任务</h3>
              <p className="text-sm text-slate-400 mt-1">最近创建的计算任务</p>
            </div>
            <button 
              onClick={() => navigate('/tasks')}
              className="flex items-center gap-1 text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              查看全部
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="divide-y divide-slate-700/50">
            {recentTasks.map((task, index) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                className="p-4 hover:bg-slate-700/30 cursor-pointer transition-colors"
                onClick={() => navigate(`/tasks/${task.id}`)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/10 flex items-center justify-center">
                      <Clock className="w-5 h-5 text-cyan-400" />
                    </div>
                    <div>
                      <h4 className="text-white font-medium">{task.name}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">{task.estuaryName} · 创建于 {formatDate(task.createdAt, 'MM-DD HH:mm')}</p>
                    </div>
                  </div>
                  <StatusBadge status={task.status} size="sm" />
                </div>
              </motion.div>
            ))}
          </div>
          <div className="p-4 border-t border-slate-700/50">
            <button
              onClick={() => navigate('/tasks/new')}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-dashed border-slate-600 text-slate-400 hover:border-cyan-500/50 hover:text-cyan-400 hover:bg-cyan-500/5 transition-all"
            >
              <Plus className="w-5 h-5" />
              <span>新建任务</span>
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.8 }}
          className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl backdrop-blur-sm overflow-hidden"
        >
          <div className="flex items-center justify-between p-6 border-b border-slate-700/50">
            <div>
              <h3 className="text-lg font-semibold text-white">预警提醒</h3>
              <p className="text-sm text-slate-400 mt-1">需关注的预警信息</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-400 text-xs font-medium">
              {recentWarnings.length}条
            </span>
          </div>
          <div className="divide-y divide-slate-700/50 max-h-[380px] overflow-y-auto">
            {recentWarnings.map((warning, index) => {
              const levelInfo = WARNING_LEVEL_MAP[warning.level];
              return (
                <motion.div
                  key={warning.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 + index * 0.1 }}
                  className="p-4 hover:bg-slate-700/30 cursor-pointer transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div 
                      className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                      style={{ backgroundColor: levelInfo.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-200 line-clamp-2">{warning.message}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs" style={{ color: levelInfo.color }}>{levelInfo.label}</span>
                        <span className="text-xs text-slate-500">·</span>
                        <span className="text-xs text-slate-500">{formatDate(warning.createdAt, 'HH:mm')}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: '平均计算时长', value: '45.6 分钟', icon: Clock, color: '#3B82F6' },
          { label: '优化收敛次数', value: '23 次', icon: Zap, color: '#10B981' },
          { label: '待审批任务', value: '8 个', icon: FileCheck, color: '#8B5CF6' },
          { label: '活跃河口', value: '5 个', icon: Activity, color: '#F97316' },
        ].map((item, index) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 + index * 0.1 }}
            className="bg-gradient-to-br from-slate-800/60 to-slate-900/60 border border-slate-700/50 rounded-xl p-4 hover:border-slate-600/50 transition-all"
          >
            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${item.color}20` }}
              >
                <item.icon className="w-5 h-5" style={{ color: item.color }} />
              </div>
              <div>
                <p className="text-white font-semibold text-lg">{item.value}</p>
                <p className="text-slate-400 text-xs">{item.label}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
