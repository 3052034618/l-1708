import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import ReactECharts from 'echarts-for-react';
import { 
  FileBarChart, 
  Download, 
  FileText,
  Calendar,
  Filter,
  Eye,
  FileCheck,
  Clock,
  File,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { formatDate } from '@/utils';
import { useReportStore } from '@/store/reportStore';
import { useTaskStore } from '@/store/taskStore';
import type { Task } from '@/types';

export default function Reports() {
  const [activeTab, setActiveTab] = useState<'list' | 'generate'>('list');
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [tidalType, setTidalType] = useState('spring');
  const [flowRate, setFlowRate] = useState(30000);
  const [includeSalinity, setIncludeSalinity] = useState(true);
  const [includeSediment, setIncludeSediment] = useState(true);
  const [includeDeposition, setIncludeDeposition] = useState(true);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const { reports, loading, fetchReports, createReport, downloadReport } = useReportStore();
  const { tasks, fetchTasks } = useTaskStore();

  const [generating, setGenerating] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    fetchReports();
    fetchTasks();
  }, [fetchReports, fetchTasks]);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3000);
  };

  const completedTasks = tasks.filter((t: Task) => t.status === 'completed');

  const selectedTask = tasks.find((t: Task) => t.id === selectedTaskId);

  const getTidalLabel = (type: string) => {
    return { spring: '大潮', neap: '小潮', mean: '平均潮' }[type] || type;
  };

  const thicknessCurveOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(15, 23, 42, 0.9)',
      borderColor: 'rgba(148, 163, 184, 0.2)',
      textStyle: { color: '#E2E8F0' }
    },
    legend: {
      data: ['大潮', '小潮', '平均潮'],
      textStyle: { color: '#94A3B8' },
      top: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '12%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['0', '5', '10', '15', '20', '25', '30', '35', '40', '45', '50'],
      axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.2)' } },
      axisLabel: { color: '#64748B', fontSize: 10 }
    },
    yAxis: {
      type: 'value',
      name: '淤积厚度(m)',
      nameTextStyle: { color: '#64748B' },
      axisLine: { show: false },
      axisLabel: { color: '#64748B', fontSize: 10 },
      splitLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.1)' } }
    },
    series: [
      {
        name: '大潮',
        type: 'line',
        smooth: true,
        data: [0, 0.12, 0.25, 0.42, 0.65, 0.88, 1.12, 1.35, 1.55, 1.72, 1.85],
        lineStyle: { color: '#F97316', width: 2 },
        itemStyle: { color: '#F97316' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(249, 115, 22, 0.3)' },
              { offset: 1, color: 'rgba(249, 115, 22, 0.02)' }
            ]
          }
        }
      },
      {
        name: '小潮',
        type: 'line',
        smooth: true,
        data: [0, 0.08, 0.15, 0.28, 0.42, 0.55, 0.68, 0.78, 0.85, 0.90, 0.92],
        lineStyle: { color: '#06B6D4', width: 2 },
        itemStyle: { color: '#06B6D4' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(6, 182, 212, 0.3)' },
              { offset: 1, color: 'rgba(6, 182, 212, 0.02)' }
            ]
          }
        }
      },
      {
        name: '平均潮',
        type: 'line',
        smooth: true,
        data: [0, 0.10, 0.20, 0.35, 0.54, 0.72, 0.90, 1.07, 1.20, 1.31, 1.39],
        lineStyle: { color: '#10B981', width: 2 },
        itemStyle: { color: '#10B981' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(16, 185, 129, 0.3)' },
              { offset: 1, color: 'rgba(16, 185, 129, 0.02)' }
            ]
          }
        }
      }
    ]
  };

  const handleGenerate = async () => {
    if (!selectedTaskId) {
      showToast('error', '请先选择计算任务');
      return;
    }

    setGenerating(true);
    try {
      const task = tasks.find((t: Task) => t.id === selectedTaskId);
      await createReport({
        taskId: selectedTaskId,
        taskName: task?.name || '',
        estuaryName: task?.estuaryName || '',
        tidalType,
        flowRate,
        includeSalinity,
        includeSediment,
        includeDeposition,
      });
      showToast('success', '报告生成成功，已添加到列表');
      setActiveTab('list');
    } catch (error) {
      showToast('error', '报告生成失败，请重试');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = async (reportId: string) => {
    setDownloadingId(reportId);
    try {
      await downloadReport(reportId);
      showToast('success', '报告下载已开始');
    } catch (error) {
      showToast('error', '下载失败，请重试');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-5 relative">
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className={`fixed top-20 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-xl ${
            toast.type === 'success' 
              ? 'bg-gradient-to-r from-emerald-600 to-green-600' 
              : 'bg-gradient-to-r from-red-600 to-rose-600'
          } text-white`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5" />
          ) : (
            <AlertCircle className="w-5 h-5" />
          )}
          <span className="font-medium">{toast.message}</span>
        </motion.div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">报告中心</h2>
          <p className="text-slate-400 text-sm mt-1">综合报告PDF生成与数据导出</p>
        </div>
        <button
          onClick={() => setActiveTab(activeTab === 'list' ? 'generate' : 'list')}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 transition-all"
        >
          {activeTab === 'list' ? (
            <>
              <FileText className="w-5 h-5" />
              生成报告
            </>
          ) : (
            <>
              <FileBarChart className="w-5 h-5" />
              报告列表
            </>
          )}
        </button>
      </div>

      {activeTab === 'list' ? (
        <div className="space-y-5">
          <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Filter className="w-5 h-5 text-cyan-400" />
                <h3 className="text-lg font-semibold text-white">报告列表</h3>
              </div>
              <div className="flex items-center gap-2">
                <select className="h-9 px-3 rounded-lg bg-slate-700/50 border border-slate-600/50 text-white text-sm focus:outline-none appearance-none">
                  <option>全部类型</option>
                  <option>综合报告</option>
                  <option>专项报告</option>
                </select>
                <select className="h-9 px-3 rounded-lg bg-slate-700/50 border border-slate-600/50 text-white text-sm focus:outline-none appearance-none">
                  <option>全部河口</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
                <span className="ml-3 text-slate-400">加载中...</span>
              </div>
            ) : reports.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400">暂无报告，点击"生成报告"创建</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {reports.map((report, index) => (
                  <motion.div
                    key={report.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center justify-between p-4 bg-slate-900/30 rounded-xl border border-slate-700/30 hover:border-slate-600/50 transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                        <FileBarChart className="w-6 h-6 text-blue-400" />
                      </div>
                      <div>
                        <h4 className="text-white font-medium">{report.taskName}</h4>
                        <div className="flex items-center gap-3 mt-1 flex-wrap">
                          <span className="text-slate-400 text-xs">{report.estuaryName}</span>
                          <span className="text-slate-500 text-xs">·</span>
                          <span className="text-slate-400 text-xs">{report.type}</span>
                          <span className="text-slate-500 text-xs">·</span>
                          <span className="text-cyan-400 text-xs px-2 py-0.5 bg-cyan-500/10 rounded">
                            {getTidalLabel(report.exportConfig.tidalType)}
                          </span>
                          <span className="text-emerald-400 text-xs px-2 py-0.5 bg-emerald-500/10 rounded">
                            {report.exportConfig.flowRate.toLocaleString()} m³/s
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          {report.exportConfig.includeSalinity && (
                            <span className="text-[10px] text-slate-500 bg-slate-800/50 px-1.5 py-0.5 rounded">盐度</span>
                          )}
                          {report.exportConfig.includeSediment && (
                            <span className="text-[10px] text-slate-500 bg-slate-800/50 px-1.5 py-0.5 rounded">冲淤</span>
                          )}
                          {report.exportConfig.includeDeposition && (
                            <span className="text-[10px] text-slate-500 bg-slate-800/50 px-1.5 py-0.5 rounded">淤积</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-slate-400 text-sm">{report.size || '-'}</p>
                        <p className="text-slate-500 text-xs">{formatDate(report.createdAt, 'MM-DD HH:mm')}</p>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {report.status === 'ready' && (
                          <>
                            <button className="p-2 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 transition-colors">
                              <Eye className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => handleDownload(report.id)}
                              disabled={downloadingId === report.id}
                              className="p-2 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors disabled:opacity-50"
                            >
                              {downloadingId === report.id ? (
                                <div className="w-5 h-5 border-2 border-emerald-400/30 border-t-emerald-400 rounded-full animate-spin" />
                              ) : (
                                <Download className="w-5 h-5" />
                              )}
                            </button>
                          </>
                        )}
                        {report.status === 'generating' && (
                          <span className="flex items-center gap-2 text-amber-400 text-sm">
                            <div className="w-4 h-4 border-2 border-amber-400/30 border-t-amber-400 rounded-full animate-spin" />
                            生成中
                          </span>
                        )}
                        {report.status === 'failed' && (
                          <span className="text-red-400 text-sm">生成失败</span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-orange-400" />
              <h3 className="text-lg font-semibold text-white">淤积厚度曲线预览</h3>
            </div>
            <ReactECharts
              option={thicknessCurveOption}
              style={{ height: '300px' }}
              opts={{ renderer: 'svg' }}
            />
          </div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-5"
        >
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm">
              <h3 className="text-lg font-semibold text-white mb-4">报告配置</h3>
              
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">
                  选择任务
                </label>
                <select 
                  value={selectedTaskId}
                  onChange={(e) => setSelectedTaskId(e.target.value)}
                  className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50 appearance-none"
                >
                  <option value="">请选择计算任务</option>
                  {completedTasks.map((task: Task) => (
                    <option key={task.id} value={task.id}>
                      {task.name} ({task.estuaryName})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    潮型
                  </label>
                  <div className="flex gap-2">
                    {['spring', 'neap', 'mean'].map(type => (
                      <button
                        key={type}
                        onClick={() => setTidalType(type)}
                        className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                          tidalType === type
                            ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                            : 'bg-slate-700/50 text-slate-400 hover:text-white'
                        }`}
                      >
                        {getTidalLabel(type)}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    流量 (m³/s)
                  </label>
                  <input
                    type="number"
                    value={flowRate}
                    onChange={(e) => setFlowRate(Number(e.target.value))}
                    className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">
                  报告内容
                </label>
                <div className="space-y-2">
                  {[
                    { id: 'salinity', label: '盐度分布图', checked: includeSalinity, setter: setIncludeSalinity },
                    { id: 'sediment', label: '冲淤分析图', checked: includeSediment, setter: setIncludeSediment },
                    { id: 'deposition', label: '淤积厚度曲线', checked: includeDeposition, setter: setIncludeDeposition },
                  ].map(item => (
                    <label
                      key={item.id}
                      className="flex items-center gap-3 p-3 rounded-lg bg-slate-900/30 cursor-pointer hover:bg-slate-900/50 transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={(e) => item.setter(e.target.checked)}
                        className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-cyan-500 focus:ring-cyan-500/20"
                      />
                      <span className="text-slate-300 text-sm">{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  报告格式
                </label>
                <div className="flex gap-2">
                  {['PDF', 'Excel', 'Word'].map(format => (
                    <button
                      key={format}
                      className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-colors ${
                        format === 'PDF'
                          ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                          : 'bg-slate-700/50 text-slate-400 hover:text-white'
                      }`}
                    >
                      {format}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-700/50">
              <button
                onClick={handleGenerate}
                disabled={generating || !selectedTaskId}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {generating ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    生成中...
                  </>
                ) : (
                  <>
                    <FileCheck className="w-5 h-5" />
                    生成报告
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm">
            <h3 className="text-lg font-semibold text-white mb-4">报告预览</h3>
            {selectedTask ? (
              <div className="space-y-4">
                <div className="aspect-[3/4] bg-slate-900/50 rounded-xl border border-slate-700/50 p-4 overflow-hidden">
                  <div className="space-y-3">
                    <h4 className="text-white font-bold text-center text-sm">{selectedTask.name}</h4>
                    <p className="text-slate-500 text-xs text-center">报告预览</p>
                    
                    <div className="border-t border-slate-700/50 pt-3">
                      <p className="text-slate-400 text-xs mb-1">配置参数：</p>
                      <div className="space-y-1">
                        <p className="text-slate-500 text-xs">· 潮型：{getTidalLabel(tidalType)}</p>
                        <p className="text-slate-500 text-xs">· 流量：{flowRate.toLocaleString()} m³/s</p>
                      </div>
                    </div>

                    <div className="border-t border-slate-700/50 pt-3">
                      <p className="text-slate-400 text-xs mb-1">包含内容：</p>
                      <div className="flex flex-wrap gap-1">
                        {includeSalinity && <span className="text-[10px] px-1.5 py-0.5 bg-cyan-500/20 text-cyan-400 rounded">盐度分布</span>}
                        {includeSediment && <span className="text-[10px] px-1.5 py-0.5 bg-orange-500/20 text-orange-400 rounded">冲淤图</span>}
                        {includeDeposition && <span className="text-[10px] px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 rounded">淤积曲线</span>}
                      </div>
                    </div>

                    <div className="border-t border-slate-700/50 pt-3">
                      <p className="text-slate-500 text-xs text-center">
                        [预览占位图 - 生成后可查看完整内容]
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="aspect-[3/4] bg-slate-900/50 rounded-xl border border-slate-700/50 flex items-center justify-center">
                <div className="text-center p-6">
                  <FileText className="w-16 h-16 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-400 text-sm">选择任务后可预览报告</p>
                </div>
              </div>
            )}
          </div>

          <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-purple-400" />
              <h3 className="text-lg font-semibold text-white">最近生成</h3>
            </div>
            <div className="space-y-3">
              {reports.slice(0, 3).map((report, i) => (
                <div key={report.id} className="flex items-center gap-3 p-2">
                  <FileBarChart className="w-5 h-5 text-slate-500" />
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-300 text-sm truncate">{report.taskName}</p>
                    <div className="flex items-center gap-1">
                      <span className="text-slate-500 text-xs">{formatDate(report.createdAt, 'MM-DD HH:mm')}</span>
                      <span className="text-cyan-400 text-xs">· {getTidalLabel(report.exportConfig.tidalType)}</span>
                    </div>
                  </div>
                </div>
              ))}
              {reports.length === 0 && (
                <p className="text-slate-500 text-sm text-center py-4">暂无报告</p>
              )}
            </div>
          </div>
        </div>
      </motion.div>
      )}
    </div>
  );
}
