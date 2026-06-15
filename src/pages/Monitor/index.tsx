import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import ReactECharts from 'echarts-for-react';
import { 
  Activity, 
  Play, 
  Pause, 
  AlertTriangle,
  Droplets,
  Layers,
  TrendingUp,
  MapPin,
  Clock,
  Zap
} from 'lucide-react';
import { useMonitorStore } from '@/store/monitorStore';
import { useTaskStore } from '@/store/taskStore';
import { formatNumber } from '@/utils';
import { WARNING_LEVEL_MAP } from '@/constants';

export default function Monitor() {
  const { saltWedgeData, depositionRate, currentMonitoring, fetchSaltWedgeData, startMonitoring, stopMonitoring, updateRealTimeData } = useMonitorStore();
  const { warnings, fetchWarnings } = useTaskStore();
  const [selectedTask, setSelectedTask] = useState('task-003');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    fetchSaltWedgeData(selectedTask);
    fetchWarnings();
  }, [selectedTask, fetchSaltWedgeData, fetchWarnings]);

  useEffect(() => {
    if (currentMonitoring) {
      intervalRef.current = setInterval(() => {
        updateRealTimeData();
      }, 2000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [currentMonitoring, updateRealTimeData]);

  const toggleMonitoring = () => {
    if (currentMonitoring) {
      stopMonitoring();
    } else {
      startMonitoring(selectedTask);
    }
  };

  const saltWedgeChartOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(15, 23, 42, 0.9)',
      borderColor: 'rgba(148, 163, 184, 0.2)',
      textStyle: { color: '#E2E8F0' },
      formatter: (params: unknown[]) => {
        const param = params[0] as { axisValue: number; value: number };
        return `时间: ${param.axisValue}h<br/>距离: ${param.value.toFixed(2)} km`;
      }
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
      data: saltWedgeData.map(d => d.timestamp.toFixed(1)),
      axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.2)' } },
      axisLabel: { color: '#64748B', fontSize: 10 }
    },
    yAxis: {
      type: 'value',
      name: '距离(km)',
      nameTextStyle: { color: '#64748B' },
      axisLine: { show: false },
      axisLabel: { color: '#64748B', fontSize: 10 },
      splitLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.1)' } }
    },
    series: [
      {
        type: 'line',
        smooth: true,
        data: saltWedgeData.map(d => d.distance),
        lineStyle: { color: '#06B6D4', width: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(6, 182, 212, 0.4)' },
              { offset: 1, color: 'rgba(6, 182, 212, 0)' }
            ]
          }
        },
        itemStyle: { color: '#06B6D4' },
        showSymbol: false,
        markLine: {
          silent: true,
          lineStyle: { color: '#EF4444', type: 'dashed' },
          data: [{ yAxis: 12, label: { formatter: '阈值', color: '#EF4444' } }]
        }
      }
    ]
  };

  const salinityDepthChartOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(15, 23, 42, 0.9)',
      borderColor: 'rgba(148, 163, 184, 0.2)',
      textStyle: { color: '#E2E8F0' },
      axisPointer: { type: 'cross' }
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
      data: saltWedgeData.slice(-30).map(d => d.timestamp.toFixed(1)),
      axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.2)' } },
      axisLabel: { color: '#64748B', fontSize: 10 }
    },
    yAxis: {
      type: 'value',
      name: '盐度(‰)',
      nameTextStyle: { color: '#64748B' },
      axisLine: { show: false },
      axisLabel: { color: '#64748B', fontSize: 10 },
      splitLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.1)' } }
    },
    series: [
      {
        name: '盐度',
        type: 'bar',
        data: saltWedgeData.slice(-30).map(d => d.salinity),
        itemStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: '#10B981' },
              { offset: 0.5, color: '#06B6D4' },
              { offset: 1, color: '#3B82F6' }
            ]
          }
        },
        barWidth: '60%'
      }
    ]
  };

  const depositionChartOption = {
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
      data: saltWedgeData.slice(-20).map(d => d.timestamp.toFixed(1)),
      axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.2)' } },
      axisLabel: { color: '#64748B', fontSize: 10 }
    },
    yAxis: {
      type: 'value',
      name: '速率(cm/d)',
      nameTextStyle: { color: '#64748B' },
      axisLine: { show: false },
      axisLabel: { color: '#64748B', fontSize: 10 },
      splitLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.1)' } }
    },
    series: [
      {
        name: '淤积速率',
        type: 'line',
        smooth: true,
        data: saltWedgeData.slice(-20).map((_, i) => 1.5 + Math.sin(i * 0.3) * 0.5 + Math.random() * 0.3),
        lineStyle: { color: '#F97316', width: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(249, 115, 22, 0.4)' },
              { offset: 1, color: 'rgba(249, 115, 22, 0)' }
            ]
          }
        },
        itemStyle: { color: '#F97316' },
        showSymbol: false,
        markLine: {
          silent: true,
          lineStyle: { color: '#EF4444', type: 'dashed' },
          data: [{ yAxis: 2.0, label: { formatter: '阈值', color: '#EF4444' } }]
        }
      }
    ]
  };

  const latestData = saltWedgeData[saltWedgeData.length - 1];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">实时监控</h2>
          <p className="text-slate-400 text-sm mt-1">实时监控盐水楔位置与淤积速率</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedTask}
            onChange={(e) => setSelectedTask(e.target.value)}
            className="h-10 px-4 rounded-lg bg-slate-800/50 border border-slate-700/50 text-white text-sm focus:outline-none focus:border-cyan-500/50 appearance-none"
          >
            <option value="task-003">黄河口淤积预测-3</option>
            <option value="task-005">钱塘江口淤积预测-5</option>
            <option value="task-007">珠江口淤积预测-7</option>
          </select>
          <button
            onClick={toggleMonitoring}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all ${
              currentMonitoring
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:bg-amber-500/30'
                : 'bg-gradient-to-r from-emerald-500 to-cyan-600 text-white shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50'
            }`}
          >
            {currentMonitoring ? (
              <>
                <Pause className="w-5 h-5" />
                暂停监控
              </>
            ) : (
              <>
                <Play className="w-5 h-5" />
                开始监控
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: '盐水楔距离', value: latestData ? `${formatNumber(latestData.distance)} km` : '-', icon: MapPin, color: '#06B6D4', trend: '+0.3 km/h' },
          { label: '当前盐度', value: latestData ? `${formatNumber(latestData.salinity)} ‰` : '-', icon: Droplets, color: '#3B82F6', trend: '正常' },
          { label: '淤积速率', value: `${formatNumber(depositionRate)} cm/d`, icon: Layers, color: '#F97316', trend: '+0.1' },
          { label: '水流速度', value: latestData ? `${formatNumber(latestData.velocity)} m/s` : '-', icon: Zap, color: '#10B981', trend: '稳定' },
        ].map((item, index) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-xl p-4 backdrop-blur-sm relative overflow-hidden"
          >
            <div 
              className="absolute top-0 right-0 w-24 h-24 opacity-10 blur-2xl"
              style={{ background: item.color }}
            />
            <div className="flex items-center gap-3 mb-3">
              <div 
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${item.color}20` }}
              >
                <item.icon className="w-5 h-5" style={{ color: item.color }} />
              </div>
              <span className="text-slate-400 text-sm">{item.label}</span>
            </div>
            <p className="text-2xl font-bold text-white">{item.value}</p>
            <p className="text-xs text-emerald-400 mt-1">{item.trend}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-cyan-400" />
              <h3 className="text-lg font-semibold text-white">盐水楔位置变化</h3>
            </div>
            <div className="flex items-center gap-2">
              {currentMonitoring && (
                <span className="flex items-center gap-1.5 text-xs text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  实时更新中
                </span>
              )}
            </div>
          </div>
          <ReactECharts
            option={saltWedgeChartOption}
            style={{ height: '260px' }}
            opts={{ renderer: 'svg' }}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm"
        >
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <h3 className="text-lg font-semibold text-white">预警信息</h3>
          </div>
          <div className="space-y-3 max-h-[260px] overflow-y-auto">
            {warnings.slice(0, 5).map((warning) => {
              const levelInfo = WARNING_LEVEL_MAP[warning.level];
              return (
                <div 
                  key={warning.id}
                  className="p-3 rounded-lg bg-slate-900/50 border border-slate-700/30 hover:border-slate-600/50 transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-2">
                    <div 
                      className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0 animate-pulse"
                      style={{ backgroundColor: levelInfo.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-200 line-clamp-2">{warning.message}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-xs" style={{ color: levelInfo.color }}>{levelInfo.label}</span>
                        <span className="text-xs text-slate-500">{warning.taskName}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm"
        >
          <div className="flex items-center gap-2 mb-4">
            <Droplets className="w-5 h-5 text-blue-400" />
            <h3 className="text-lg font-semibold text-white">盐度变化</h3>
          </div>
          <ReactECharts
            option={salinityDepthChartOption}
            style={{ height: '240px' }}
            opts={{ renderer: 'svg' }}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm"
        >
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-orange-400" />
            <h3 className="text-lg font-semibold text-white">淤积速率趋势</h3>
          </div>
          <ReactECharts
            option={depositionChartOption}
            style={{ height: '240px' }}
            opts={{ renderer: 'svg' }}
          />
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm"
      >
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5 text-purple-400" />
          <h3 className="text-lg font-semibold text-white">计算状态</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { label: '网格生成', status: 'done', time: '5min' },
            { label: '水动力计算', status: 'done', time: '2h' },
            { label: '盐度演化', status: 'done', time: '3h' },
            { label: '泥沙输移', status: 'active', time: '进行中' },
            { label: '淤积评估', status: 'pending', time: '待开始' },
          ].map((stage, index) => (
            <div 
              key={stage.label}
              className={`p-4 rounded-xl text-center border transition-all ${
                stage.status === 'done' 
                  ? 'bg-emerald-500/10 border-emerald-500/30' 
                  : stage.status === 'active' 
                    ? 'bg-cyan-500/10 border-cyan-500/30 ring-2 ring-cyan-500/20' 
                    : 'bg-slate-800/50 border-slate-700/50'
              }`}
            >
              <div className={`w-10 h-10 rounded-full mx-auto mb-2 flex items-center justify-center ${
                stage.status === 'done' ? 'bg-emerald-500/20 text-emerald-400' :
                stage.status === 'active' ? 'bg-cyan-500/20 text-cyan-400' :
                'bg-slate-700/50 text-slate-500'
              }`}>
                {stage.status === 'done' ? '✓' : stage.status === 'active' ? '⏳' : index + 1}
              </div>
              <p className={`text-sm font-medium ${
                stage.status === 'done' || stage.status === 'active' ? 'text-white' : 'text-slate-500'
              }`}>{stage.label}</p>
              <p className={`text-xs mt-1 ${
                stage.status === 'active' ? 'text-cyan-400' :
                stage.status === 'done' ? 'text-emerald-400' : 'text-slate-500'
              }`}>{stage.time}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
