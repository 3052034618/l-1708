import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import ReactECharts from 'echarts-for-react';
import { 
  ArrowLeft, 
  Play, 
  Pause, 
  RotateCcw,
  FileText,
  Clock,
  MapPin,
  AlertTriangle,
  ChevronRight,
  Eye,
  Download,
  Send
} from 'lucide-react';
import { useTaskStore } from '@/store/taskStore';
import StatusBadge from '@/components/common/StatusBadge';
import ProgressBar from '@/components/common/ProgressBar';
import { TASK_STATUS_ORDER, TASK_STATUS_MAP, WARNING_LEVEL_MAP } from '@/constants';
import { formatDate, formatNumber } from '@/utils';

export default function TaskDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentTask, warnings, fetchTaskById, fetchWarnings, startTaskSimulation, updateTask } = useTaskStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      setLoading(true);
      fetchTaskById(id);
      fetchWarnings(id);
      setTimeout(() => setLoading(false), 500);
    }
  }, [id, fetchTaskById, fetchWarnings]);

  const handleStartSimulation = () => {
    if (id) {
      updateTask(id, { status: 'grid_generation', progress: 10 });
      startTaskSimulation(id);
    }
  };

  const handleSubmitApproval = () => {
    if (id) {
      updateTask(id, { status: 'pending_approval_1' });
    }
  };

  const progressChartOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(15, 23, 42, 0.9)',
      borderColor: 'rgba(148, 163, 184, 0.2)',
      textStyle: { color: '#E2E8F0' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00'],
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
        name: '淤积速率(cm/d)',
        type: 'line',
        smooth: true,
        data: [0.8, 1.2, 1.5, 1.8, 2.1, 1.9, 2.2],
        lineStyle: { color: '#F97316', width: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(249, 115, 22, 0.3)' },
              { offset: 1, color: 'rgba(249, 115, 22, 0)' }
            ]
          }
        },
        itemStyle: { color: '#F97316' }
      },
      {
        name: '盐度(‰)',
        type: 'line',
        smooth: true,
        data: [15, 18, 22, 25, 28, 26, 30],
        lineStyle: { color: '#06B6D4', width: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(6, 182, 212, 0.2)' },
              { offset: 1, color: 'rgba(6, 182, 212, 0)' }
            ]
          }
        },
        itemStyle: { color: '#06B6D4' }
      }
    ]
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-10 h-10 border-3 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!currentTask) {
    return (
      <div className="text-center py-16">
        <p className="text-slate-400">任务不存在</p>
        <button 
          onClick={() => navigate('/tasks')}
          className="mt-4 text-cyan-400 hover:text-cyan-300"
        >
          返回任务列表
        </button>
      </div>
    );
  }

  const currentStageIndex = TASK_STATUS_ORDER.indexOf(currentTask.status);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/tasks')}
            className="p-2 rounded-lg bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700/50 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-white">{currentTask.name}</h1>
              <StatusBadge status={currentTask.status} />
            </div>
            <p className="text-slate-400 text-sm mt-1">
              {currentTask.estuaryName} · ID: {currentTask.id}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {currentTask.status === 'pending_verify' && (
            <button
              onClick={handleStartSimulation}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-600 text-white font-medium shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 transition-all"
            >
              <Play className="w-5 h-5" />
              开始计算
            </button>
          )}
          {currentTask.status === 'completed' && (
            <button
              onClick={handleSubmitApproval}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 transition-all"
            >
              <Send className="w-5 h-5" />
              提交审批
            </button>
          )}
          <button className="p-2.5 rounded-xl bg-slate-700/50 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors">
            <Download className="w-5 h-5" />
          </button>
          <button className="p-2.5 rounded-xl bg-slate-700/50 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors">
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-white">计算进度</h3>
            <p className="text-sm text-slate-400 mt-1">当前状态：{TASK_STATUS_MAP[currentTask.status]?.label}</p>
          </div>
          <div className="text-right">
            <span className="text-3xl font-bold text-cyan-400">{currentTask.progress}%</span>
          </div>
        </div>
        <ProgressBar progress={currentTask.progress} height={10} color="#06B6D4" />
        <div className="mt-6 flex items-center justify-between">
          {TASK_STATUS_ORDER.map((status, index) => {
            const statusInfo = TASK_STATUS_MAP[status];
            const isCompleted = currentStageIndex > index;
            const isCurrent = currentStageIndex === index;
            
            return (
              <div key={status} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div 
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                      isCompleted 
                        ? 'bg-emerald-500/20 text-emerald-400 border-2 border-emerald-500/50' 
                        : isCurrent 
                          ? 'bg-cyan-500/20 text-cyan-400 border-2 border-cyan-500 ring-4 ring-cyan-500/20' 
                          : 'bg-slate-700/50 text-slate-500 border-2 border-slate-700'
                    }`}
                  >
                    {isCompleted ? '✓' : index + 1}
                  </div>
                  <span className={`text-xs mt-2 ${
                    isCompleted || isCurrent ? 'text-slate-300' : 'text-slate-500'
                  }`}>
                    {statusInfo.label}
                  </span>
                </div>
                {index < TASK_STATUS_ORDER.length - 1 && (
                  <div className={`w-12 sm:w-20 h-0.5 mx-1 ${
                    isCompleted ? 'bg-emerald-500/50' : 'bg-slate-700'
                  }`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex gap-1 p-1 bg-slate-800/50 rounded-xl border border-slate-700/50 w-fit">
        {[
          { id: 'overview', label: '概览' },
          { id: 'params', label: '参数配置' },
          { id: 'results', label: '计算结果' },
          { id: 'warnings', label: `预警 (${warnings.length})` },
          { id: 'logs', label: '操作日志' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-cyan-500/20 text-cyan-400'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-5"
        >
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm">
              <h3 className="text-lg font-semibold text-white mb-4">计算趋势</h3>
              <ReactECharts
                option={progressChartOption}
                style={{ height: '300px' }}
                opts={{ renderer: 'svg' }}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { label: '预计计算时长', value: '48 小时', icon: Clock, color: '#3B82F6' },
                { label: '已用时间', value: '12.5 小时', icon: Clock, color: '#10B981' },
                { label: '网格数量', value: '25,600', icon: MapPin, color: '#8B5CF6' },
                { label: '时间步数', value: '1,440', icon: FileText, color: '#F97316' },
              ].map((item, index) => (
                <div
                  key={item.label}
                  className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-4"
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
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm">
              <h3 className="text-lg font-semibold text-white mb-4">任务信息</h3>
              <div className="space-y-3">
                {[
                  { label: '创建人', value: currentTask.creatorName },
                  { label: '创建时间', value: formatDate(currentTask.createdAt) },
                  { label: '更新时间', value: formatDate(currentTask.updatedAt) },
                  { label: '河口', value: currentTask.estuaryName },
                  { label: '优先级', value: currentTask.priority === 'high' ? '高' : currentTask.priority === 'medium' ? '中' : '低' },
                ].map(item => (
                  <div key={item.label} className="flex justify-between">
                    <span className="text-slate-400 text-sm">{item.label}</span>
                    <span className="text-white text-sm font-medium">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">最新预警</h3>
                <span className="text-xs text-amber-400">{warnings.length} 条</span>
              </div>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {warnings.slice(0, 3).map(warning => {
                  const levelInfo = WARNING_LEVEL_MAP[warning.level];
                  return (
                    <div 
                      key={warning.id}
                      className="p-3 rounded-lg bg-slate-900/50 border border-slate-700/30"
                    >
                      <div className="flex items-start gap-2">
                        <div 
                          className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                          style={{ backgroundColor: levelInfo.color }}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-slate-200 line-clamp-2">{warning.message}</p>
                          <p className="text-xs text-slate-500 mt-1">{formatDate(warning.createdAt, 'HH:mm')}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {warnings.length === 0 && (
                  <p className="text-slate-500 text-sm text-center py-4">暂无预警</p>
                )}
              </div>
              {warnings.length > 0 && (
                <button 
                  onClick={() => setActiveTab('warnings')}
                  className="w-full mt-3 text-sm text-cyan-400 hover:text-cyan-300 flex items-center justify-center gap-1"
                >
                  查看全部 <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'params' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm">
            <h3 className="text-lg font-semibold text-white mb-4">边界条件</h3>
            <div className="space-y-3">
              {[
                { label: '上游流量', value: '30,000 m³/s' },
                { label: '潮差', value: '2.5 m' },
                { label: '潮型', value: '大潮' },
                { label: '海平面', value: '0 m' },
                { label: '风速', value: '5 m/s' },
                { label: '风向', value: '135°' },
              ].map(item => (
                <div key={item.label} className="flex justify-between py-2 border-b border-slate-700/30 last:border-0">
                  <span className="text-slate-400 text-sm">{item.label}</span>
                  <span className="text-white text-sm font-medium">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm">
            <h3 className="text-lg font-semibold text-white mb-4">泥沙参数</h3>
            <div className="space-y-3">
              {[
                { label: '含沙量', value: '0.3 kg/m³' },
                { label: '中值粒径', value: '0.05 mm' },
                { label: '沉降速度', value: '0.001 m/s' },
                { label: '侵蚀系数', value: '0.0005' },
                { label: '沉积系数', value: '0.001' },
              ].map(item => (
                <div key={item.label} className="flex justify-between py-2 border-b border-slate-700/30 last:border-0">
                  <span className="text-slate-400 text-sm">{item.label}</span>
                  <span className="text-white text-sm font-medium">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm">
            <h3 className="text-lg font-semibold text-white mb-4">网格配置</h3>
            <div className="space-y-3">
              {[
                { label: '网格尺寸', value: '中等' },
                { label: '分辨率', value: '50 m' },
                { label: '边界层数', value: '3 层' },
                { label: '网格总数', value: '25,600' },
              ].map(item => (
                <div key={item.label} className="flex justify-between py-2 border-b border-slate-700/30 last:border-0">
                  <span className="text-slate-400 text-sm">{item.label}</span>
                  <span className="text-white text-sm font-medium">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm">
            <h3 className="text-lg font-semibold text-white mb-4">水动力配置</h3>
            <div className="space-y-3">
              {[
                { label: '计算时长', value: '72 小时' },
                { label: '时间步长', value: '600 秒' },
                { label: '湍流模型', value: 'k-ε' },
                { label: '总时间步数', value: '432' },
              ].map(item => (
                <div key={item.label} className="flex justify-between py-2 border-b border-slate-700/30 last:border-0">
                  <span className="text-slate-400 text-sm">{item.label}</span>
                  <span className="text-white text-sm font-medium">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'results' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: '最大淤积厚度', value: '1.85 m', color: '#F97316' },
              { label: '平均淤积速率', value: '2.1 cm/d', color: '#10B981' },
              { label: '盐水楔最远距离', value: '15.2 km', color: '#06B6D4' },
            ].map((item, index) => (
              <div
                key={item.label}
                className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-5 text-center"
              >
                <p className="text-3xl font-bold mb-1" style={{ color: item.color }}>
                  {item.value}
                </p>
                <p className="text-slate-400 text-sm">{item.label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm">
              <h3 className="text-lg font-semibold text-white mb-4">淤积厚度分布</h3>
              <div className="aspect-video bg-slate-900/50 rounded-xl flex items-center justify-center">
                <div className="text-center">
                  <Eye className="w-12 h-12 text-slate-600 mx-auto mb-2" />
                  <p className="text-slate-500 text-sm">点击查看详细分布图</p>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm">
              <h3 className="text-lg font-semibold text-white mb-4">盐度分布</h3>
              <div className="aspect-video bg-slate-900/50 rounded-xl flex items-center justify-center">
                <div className="text-center">
                  <Eye className="w-12 h-12 text-slate-600 mx-auto mb-2" />
                  <p className="text-slate-500 text-sm">点击查看详细盐度图</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'warnings' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl overflow-hidden backdrop-blur-sm"
        >
          <div className="divide-y divide-slate-700/50">
            {warnings.map(warning => {
              const levelInfo = WARNING_LEVEL_MAP[warning.level];
              return (
                <div key={warning.id} className="p-5 hover:bg-slate-700/20 transition-colors">
                  <div className="flex items-start gap-4">
                    <div 
                      className="w-3 h-3 rounded-full mt-1.5 flex-shrink-0"
                      style={{ 
                        backgroundColor: levelInfo.color,
                        boxShadow: `0 0 10px ${levelInfo.color}50`
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span 
                          className="px-2 py-0.5 rounded text-xs font-medium"
                          style={{ color: levelInfo.color, backgroundColor: levelInfo.bgColor }}
                        >
                          {levelInfo.label}
                        </span>
                        <span className="text-slate-500 text-xs">{formatDate(warning.createdAt)}</span>
                      </div>
                      <p className="text-white">{warning.message}</p>
                      {warning.handlingNote && (
                        <div className="mt-3 p-3 bg-slate-900/50 rounded-lg">
                          <p className="text-sm text-slate-400">处理说明：{warning.handlingNote}</p>
                          <p className="text-xs text-slate-500 mt-1">处理人：{warning.handlerName} · {warning.handledAt ? formatDate(warning.handledAt) : ''}</p>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded text-xs ${
                        warning.status === 'unhandled' ? 'bg-amber-500/20 text-amber-400' :
                        warning.status === 'handling' ? 'bg-blue-500/20 text-blue-400' :
                        'bg-emerald-500/20 text-emerald-400'
                      }`}>
                        {warning.status === 'unhandled' ? '待处理' :
                         warning.status === 'handling' ? '处理中' : '已解决'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
            {warnings.length === 0 && (
              <div className="p-12 text-center">
                <AlertTriangle className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400">暂无预警信息</p>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {activeTab === 'logs' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm"
        >
          <h3 className="text-lg font-semibold text-white mb-4">操作日志</h3>
          <div className="space-y-4">
            {[
              { action: '创建任务', user: '张工', time: '2024-01-15 10:30:00', detail: '提交新的淤积预测计算任务' },
              { action: '参数校验通过', user: '系统', time: '2024-01-15 10:30:15', detail: '边界条件与泥沙参数校验通过' },
              { action: '开始网格生成', user: '系统', time: '2024-01-15 10:31:00', detail: '启动计算网格生成模块' },
              { action: '网格生成完成', user: '系统', time: '2024-01-15 10:45:23', detail: '生成 25,600 个计算网格' },
              { action: '开始水动力计算', user: '系统', time: '2024-01-15 10:46:00', detail: '启动水动力计算模块' },
              { action: '触发预警', user: '系统', time: '2024-01-15 14:23:45', detail: '盐水楔上溯距离超出预警阈值' },
              { action: '处理预警', user: '张工', time: '2024-01-15 14:30:00', detail: '确认预警，调整径流方案' },
            ].map((log, index) => (
              <div key={index} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full bg-cyan-500 ring-4 ring-cyan-500/20" />
                  {index < 6 && <div className="w-0.5 flex-1 bg-slate-700/50" />}
                </div>
                <div className="pb-6 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-white font-medium">{log.action}</span>
                    <span className="text-slate-500 text-sm">· {log.user}</span>
                  </div>
                  <p className="text-slate-400 text-sm mt-1">{log.detail}</p>
                  <p className="text-slate-500 text-xs mt-1">{log.time}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
