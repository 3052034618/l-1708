import { useState } from 'react';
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
  File
} from 'lucide-react';
import { formatDate } from '@/utils';

interface Report {
  id: string;
  taskName: string;
  estuaryName: string;
  type: string;
  status: 'generating' | 'ready' | 'failed';
  createdAt: string;
  size: string;
  tidalType: string;
  flowRate: number;
}

export default function Reports() {
  const [activeTab, setActiveTab] = useState<'list' | 'generate'>('list');
  const [tidalType, setTidalType] = useState('spring');
  const [flowRate, setFlowRate] = useState(30000);
  const [includeSalinity, setIncludeSalinity] = useState(true);
  const [includeSediment, setIncludeSediment] = useState(true);
  const [includeDeposition, setIncludeDeposition] = useState(true);
  const [generating, setGenerating] = useState(false);

  const reports: Report[] = [
    {
      id: 'report-001',
      taskName: '长江口淤积预测-2024春季',
      estuaryName: '长江口',
      type: '综合报告',
      status: 'ready',
      createdAt: '2024-01-15 16:30:00',
      size: '15.2 MB',
      tidalType: '大潮',
      flowRate: 30000,
    },
    {
      id: 'report-002',
      taskName: '黄河口淤积预测-方案B',
      estuaryName: '黄河口',
      type: '专项报告',
      status: 'ready',
      createdAt: '2024-01-14 10:15:00',
      size: '8.7 MB',
      tidalType: '小潮',
      flowRate: 25000,
    },
    {
      id: 'report-003',
      taskName: '钱塘江口淤积预测',
      estuaryName: '钱塘江口',
      type: '综合报告',
      status: 'generating',
      createdAt: '2024-01-13 14:45:00',
      size: '生成中',
      tidalType: '平均潮',
      flowRate: 28000,
    },
    {
      id: 'report-004',
      taskName: '珠江口航道淤积分析',
      estuaryName: '珠江口',
      type: '专题报告',
      status: 'failed',
      createdAt: '2024-01-12 09:00:00',
      size: '失败',
      tidalType: '大潮',
      flowRate: 35000,
    },
  ];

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
      data: ['0', '2', '4', '6', '8', '10', '12', '14', '16', '18', '20'],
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
        data: [0, 0.3, 0.8, 1.5, 2.0, 2.3, 2.1, 1.8, 1.2, 0.6, 0.2],
        lineStyle: { color: '#F97316', width: 2 },
        itemStyle: { color: '#F97316' }
      },
      {
        name: '小潮',
        type: 'line',
        smooth: true,
        data: [0, 0.2, 0.5, 0.9, 1.2, 1.4, 1.3, 1.1, 0.7, 0.4, 0.1],
        lineStyle: { color: '#06B6D4', width: 2 },
        itemStyle: { color: '#06B6D4' }
      },
      {
        name: '平均潮',
        type: 'line',
        smooth: true,
        data: [0, 0.25, 0.65, 1.2, 1.6, 1.85, 1.7, 1.45, 0.95, 0.5, 0.15],
        lineStyle: { color: '#10B981', width: 2 },
        itemStyle: { color: '#10B981' }
      }
    ]
  };

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      setActiveTab('list');
    }, 2000);
  };

  return (
    <div className="space-y-5">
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
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-slate-400 text-xs">{report.estuaryName}</span>
                        <span className="text-slate-500 text-xs">·</span>
                        <span className="text-slate-400 text-xs">{report.type}</span>
                        <span className="text-slate-500 text-xs">·</span>
                        <span className="text-slate-400 text-xs">{report.tidalType}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-slate-400 text-sm">{report.size}</p>
                      <p className="text-slate-500 text-xs">{formatDate(report.createdAt, 'MM-DD HH:mm')}</p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {report.status === 'ready' && (
                        <>
                          <button className="p-2 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 transition-colors">
                            <Eye className="w-5 h-5" />
                          </button>
                          <button className="p-2 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors">
                            <Download className="w-5 h-5" />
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
                <select className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50 appearance-none">
                  <option value="">请选择计算任务</option>
                  <option value="task-001">长江口淤积预测-2024春季</option>
                  <option value="task-002">黄河口淤积预测-方案B</option>
                  <option value="task-003">钱塘江口淤积预测</option>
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
                        {type === 'spring' ? '大潮' : type === 'neap' ? '小潮' : '平均潮'}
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
                disabled={generating}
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
            <div className="aspect-[3/4] bg-slate-900/50 rounded-xl border border-slate-700/50 flex items-center justify-center">
              <div className="text-center p-6">
                <FileText className="w-16 h-16 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400 text-sm">选择任务后可预览报告</p>
              </div>
            </div>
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
                    <p className="text-slate-500 text-xs">{formatDate(report.createdAt, 'MM-DD HH:mm')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
      )}
    </div>
  );
}
