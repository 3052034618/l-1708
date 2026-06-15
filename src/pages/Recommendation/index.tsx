import { useState } from 'react';
import { motion } from 'framer-motion';
import ReactECharts from 'echarts-for-react';
import { 
  Lightbulb, 
  TrendingDown, 
  DollarSign, 
  Leaf,
  Zap,
  Clock,
  MapPin,
  ArrowRight,
  Check,
  RefreshCw,
  Download,
  Layers
} from 'lucide-react';

export default function Recommendation() {
  const [activeTab, setActiveTab] = useState<'upstream' | 'dredging'>('upstream');
  const [selectedPlan, setSelectedPlan] = useState<number | null>(0);

  const upstreamPlans = [
    {
      id: 0,
      name: '方案 A - 生态流量',
      description: '维持基础生态流量，兼顾环境与淤积控制',
      confidence: 85,
      upstreamFlow: 25000,
      schedulingTime: '06:00 - 18:00',
      effects: {
        depositionReduction: 15.2,
        costSaving: 12.5,
        environmentalImpact: '低'
      },
      cost: 850,
    },
    {
      id: 1,
      name: '方案 B - 冲淤调度',
      description: '增加下泄流量，强化冲刷效果',
      confidence: 78,
      upstreamFlow: 35000,
      schedulingTime: '04:00 - 16:00',
      effects: {
        depositionReduction: 28.5,
        costSaving: 8.3,
        environmentalImpact: '中'
      },
      cost: 1200,
    },
    {
      id: 2,
      name: '方案 C - 联合调度',
      description: '多水库联合调度，最优综合效益',
      confidence: 92,
      upstreamFlow: 30000,
      schedulingTime: '动态调整',
      effects: {
        depositionReduction: 22.8,
        costSaving: 18.6,
        environmentalImpact: '低'
      },
      cost: 1050,
    },
  ];

  const dredgingPlans = [
    {
      id: 0,
      name: '方案 1 - 分期疏浚',
      description: '分三期疏浚，逐步恢复航道水深',
      confidence: 88,
      sequence: ['一期：北槽', '二期：南槽', '三期：主航道'],
      totalVolume: 1500,
      duration: '18 个月',
      effects: {
        depositionReduction: 35.2,
        costSaving: 15.8,
        environmentalImpact: '中'
      },
      cost: 8500,
    },
    {
      id: 1,
      name: '方案 2 - 集中疏浚',
      description: '一次性集中疏浚，快速见效',
      confidence: 75,
      sequence: ['全航道同步施工'],
      totalVolume: 2200,
      duration: '6 个月',
      effects: {
        depositionReduction: 42.5,
        costSaving: 5.2,
        environmentalImpact: '高'
      },
      cost: 12000,
    },
    {
      id: 2,
      name: '方案 3 - 维护疏浚',
      description: '常态化维护，保持航道条件',
      confidence: 95,
      sequence: ['月度维护', '季度重点', '年度大修'],
      totalVolume: 800,
      duration: '持续',
      effects: {
        depositionReduction: 18.6,
        costSaving: 25.3,
        environmentalImpact: '低'
      },
      cost: 6800,
    },
  ];

  const currentPlans = activeTab === 'upstream' ? upstreamPlans : dredgingPlans;
  const selected = currentPlans[selectedPlan || 0];

  const radarOption = {
    backgroundColor: 'transparent',
    tooltip: {
      backgroundColor: 'rgba(15, 23, 42, 0.9)',
      borderColor: 'rgba(148, 163, 184, 0.2)',
      textStyle: { color: '#E2E8F0' }
    },
    legend: {
      data: upstreamPlans.map(p => p.name),
      bottom: 0,
      textStyle: { color: '#94A3B8', fontSize: 11 }
    },
    radar: {
      indicator: [
        { name: '淤积减少', max: 100 },
        { name: '成本节约', max: 100 },
        { name: '环境友好', max: 100 },
        { name: '实施难度', max: 100 },
        { name: '效果持久', max: 100 },
      ],
      axisName: { color: '#64748B', fontSize: 10 },
      splitLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.15)' } },
      splitArea: { areaStyle: { color: ['transparent'] } },
      axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.2)' } },
    },
    series: [{
      type: 'radar',
      data: upstreamPlans.map((plan, i) => ({
        value: [
          plan.effects.depositionReduction * 3,
          plan.effects.costSaving * 4,
          plan.effects.environmentalImpact === '低' ? 90 : plan.effects.environmentalImpact === '中' ? 60 : 30,
          80 - i * 10,
          70 + i * 5,
        ],
        name: plan.name,
        areaStyle: { opacity: i === selectedPlan ? 0.3 : 0.1 },
        lineStyle: { width: i === selectedPlan ? 2 : 1 },
        itemStyle: { color: ['#06B6D4', '#F97316', '#10B981'][i] }
      }))
    }]
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">推荐引擎</h2>
          <p className="text-slate-400 text-sm mt-1">智能推荐最优上游调度与疏浚方案</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-700/50 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors">
            <RefreshCw className="w-4 h-4" />
            重新计算
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-700/50 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors">
            <Download className="w-4 h-4" />
            导出方案
          </button>
        </div>
      </div>

      <div className="flex gap-2 p-1 bg-slate-800/50 rounded-xl border border-slate-700/50 w-fit">
        <button
          onClick={() => { setActiveTab('upstream'); setSelectedPlan(0); }}
          className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'upstream'
              ? 'bg-cyan-500/20 text-cyan-400'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          上游调度方案
        </button>
        <button
          onClick={() => { setActiveTab('dredging'); setSelectedPlan(0); }}
          className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'dredging'
              ? 'bg-cyan-500/20 text-cyan-400'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          疏浚时序方案
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="space-y-4">
          {currentPlans.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => setSelectedPlan(plan.id)}
              className={`cursor-pointer rounded-2xl p-5 border transition-all ${
                selectedPlan === plan.id
                  ? 'bg-gradient-to-br from-cyan-500/20 to-blue-500/10 border-cyan-500/50 shadow-lg shadow-cyan-500/10'
                  : 'bg-slate-800/60 border-slate-700/50 hover:border-slate-600/50'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-white font-semibold text-lg">{plan.name}</h3>
                  <p className="text-slate-400 text-sm mt-1">{plan.description}</p>
                </div>
                {selectedPlan === plan.id && (
                  <div className="w-6 h-6 rounded-full bg-cyan-500 flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 mb-4">
                <div className="flex-1">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">推荐置信度</span>
                    <span className="text-cyan-400 font-medium">{plan.confidence}%</span>
                  </div>
                  <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full"
                      style={{ width: `${plan.confidence}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-900/50 rounded-lg p-3">
                  <div className="flex items-center gap-1.5 mb-1">
                    <TrendingDown className="w-4 h-4 text-emerald-400" />
                    <span className="text-slate-400 text-xs">淤积减少</span>
                  </div>
                  <p className="text-white font-bold">{plan.effects.depositionReduction}%</p>
                </div>
                <div className="bg-slate-900/50 rounded-lg p-3">
                  <div className="flex items-center gap-1.5 mb-1">
                    <DollarSign className="w-4 h-4 text-amber-400" />
                    <span className="text-slate-400 text-xs">成本节约</span>
                  </div>
                  <p className="text-white font-bold">{plan.effects.costSaving}%</p>
                </div>
              </div>

              {selectedPlan === plan.id && (
                <motion.button
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="w-full mt-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium text-sm flex items-center justify-center gap-2"
                >
                  应用此方案
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              )}
            </motion.div>
          ))}
        </div>

        <div className="lg:col-span-2 space-y-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm"
          >
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb className="w-5 h-5 text-amber-400" />
              <h3 className="text-lg font-semibold text-white">方案对比</h3>
            </div>
            <ReactECharts
              option={radarOption}
              style={{ height: '320px' }}
              opts={{ renderer: 'svg' }}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-cyan-400" />
                <h3 className="text-lg font-semibold text-white">方案详情</h3>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-sm font-medium">
                置信度 {selected?.confidence}%
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {activeTab === 'upstream' ? (
                <>
                  <div className="bg-slate-900/50 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingDown className="w-4 h-4 text-blue-400" />
                      <span className="text-slate-400 text-xs">下泄流量</span>
                    </div>
                    <p className="text-white text-xl font-bold">{(selected as typeof upstreamPlans[0])?.upstreamFlow} m³/s</p>
                  </div>
                  <div className="bg-slate-900/50 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="w-4 h-4 text-purple-400" />
                      <span className="text-slate-400 text-xs">调度时间</span>
                    </div>
                    <p className="text-white text-sm font-medium">{(selected as typeof upstreamPlans[0])?.schedulingTime}</p>
                  </div>
                  <div className="bg-slate-900/50 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Leaf className="w-4 h-4 text-emerald-400" />
                      <span className="text-slate-400 text-xs">环境影响</span>
                    </div>
                    <p className="text-white text-lg font-bold">{selected?.effects.environmentalImpact}</p>
                  </div>
                  <div className="bg-slate-900/50 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="w-4 h-4 text-amber-400" />
                      <span className="text-slate-400 text-xs">预估成本</span>
                    </div>
                    <p className="text-white text-xl font-bold">{selected?.cost} 万元</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="bg-slate-900/50 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Layers className="w-4 h-4 text-blue-400" />
                      <span className="text-slate-400 text-xs">总疏浚量</span>
                    </div>
                    <p className="text-white text-xl font-bold">{(selected as typeof dredgingPlans[0])?.totalVolume} 万m³</p>
                  </div>
                  <div className="bg-slate-900/50 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="w-4 h-4 text-purple-400" />
                      <span className="text-slate-400 text-xs">工期</span>
                    </div>
                    <p className="text-white text-lg font-bold">{(selected as typeof dredgingPlans[0])?.duration}</p>
                  </div>
                  <div className="bg-slate-900/50 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Leaf className="w-4 h-4 text-emerald-400" />
                      <span className="text-slate-400 text-xs">环境影响</span>
                    </div>
                    <p className="text-white text-lg font-bold">{selected?.effects.environmentalImpact}</p>
                  </div>
                  <div className="bg-slate-900/50 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="w-4 h-4 text-amber-400" />
                      <span className="text-slate-400 text-xs">预估成本</span>
                    </div>
                    <p className="text-white text-xl font-bold">{selected?.cost} 万元</p>
                  </div>
                </>
              )}
            </div>

            {activeTab === 'dredging' && (
              <div>
                <h4 className="text-white font-medium mb-3">疏浚时序</h4>
                <div className="flex items-center gap-2">
                  {(selected as typeof dredgingPlans[0])?.sequence.map((step, i) => (
                    <div key={i} className="flex-1 flex items-center">
                      <div className="flex-1 bg-slate-900/50 rounded-lg p-3 text-center">
                        <p className="text-cyan-400 text-sm font-medium">{step}</p>
                      </div>
                      {i < ((selected as typeof dredgingPlans[0])?.sequence.length || 0) - 1 && (
                        <ArrowRight className="w-4 h-4 text-slate-500 mx-2 flex-shrink-0" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
