import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import ReactECharts from 'echarts-for-react';
import { 
  Layers,
  ArrowDown,
  ArrowUp,
  MapPin,
  Ruler,
  BarChart3,
  Download,
  Settings
} from 'lucide-react';
import { generateSedimentMapData } from '@/utils';
import { SEDIMENT_COLOR_RANGE } from '@/constants';

export default function SedimentMap() {
  const [mapData, setMapData] = useState<number[][]>([]);
  const [selectedLayer, setSelectedLayer] = useState('total');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const width = 80;
  const height = 50;

  useEffect(() => {
    setMapData(generateSedimentMapData(width, height));
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || mapData.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const cellWidth = canvasWidth / width;
    const cellHeight = canvasHeight / height;

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const value = mapData[y]?.[x] || 0;
        const color = getColorForValue(value);
        ctx.fillStyle = color;
        ctx.fillRect(x * cellWidth, y * cellHeight, cellWidth + 0.5, cellHeight + 0.5);
      }
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    const levels = [-1.5, -1, -0.5, 0, 0.5, 1, 1.5];
    levels.forEach((level) => {
      ctx.beginPath();
      for (let x = 0; x < width; x++) {
        for (let y = 1; y < height; y++) {
          const val1 = mapData[y]?.[x] || 0;
          const val2 = mapData[y - 1]?.[x] || 0;
          if ((val1 - level) * (val2 - level) < 0) {
            const ratio = (level - val1) / (val2 - val1);
            const yPos = (y - ratio) * cellHeight;
            if (x === 0) {
              ctx.moveTo(x * cellWidth, yPos);
            } else {
              ctx.lineTo(x * cellWidth, yPos);
            }
          }
        }
      }
      ctx.stroke();
    });
    ctx.setLineDash([]);
  }, [mapData]);

  const getColorForValue = (value: number): string => {
    for (let i = 0; i < SEDIMENT_COLOR_RANGE.length - 1; i++) {
      const curr = SEDIMENT_COLOR_RANGE[i];
      const next = SEDIMENT_COLOR_RANGE[i + 1];
      if (value >= curr.value && value <= next.value) {
        const ratio = (value - curr.value) / (next.value - curr.value);
        return interpolateColor(curr.color, next.color, ratio);
      }
    }
    return value < SEDIMENT_COLOR_RANGE[0].value 
      ? SEDIMENT_COLOR_RANGE[0].color 
      : SEDIMENT_COLOR_RANGE[SEDIMENT_COLOR_RANGE.length - 1].color;
  };

  const interpolateColor = (color1: string, color2: string, ratio: number): string => {
    const hex = (c: string) => parseInt(c.slice(1), 16);
    const r1 = (hex(color1) >> 16) & 255;
    const g1 = (hex(color1) >> 8) & 255;
    const b1 = hex(color1) & 255;
    const r2 = (hex(color2) >> 16) & 255;
    const g2 = (hex(color2) >> 8) & 255;
    const b2 = hex(color2) & 255;
    
    const r = Math.round(r1 + (r2 - r1) * ratio);
    const g = Math.round(g1 + (g2 - g1) * ratio);
    const b = Math.round(b1 + (b2 - b1) * ratio);
    
    return `rgb(${r}, ${g}, ${b})`;
  };

  const thicknessChartOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(15, 23, 42, 0.9)',
      borderColor: 'rgba(148, 163, 184, 0.2)',
      textStyle: { color: '#E2E8F0' }
    },
    legend: {
      data: ['淤积厚度', '冲刷深度'],
      textStyle: { color: '#94A3B8' },
      top: 0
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
      data: ['0km', '2km', '4km', '6km', '8km', '10km', '12km', '14km', '16km', '18km', '20km'],
      axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.2)' } },
      axisLabel: { color: '#64748B', fontSize: 10 }
    },
    yAxis: {
      type: 'value',
      name: '厚度(m)',
      nameTextStyle: { color: '#64748B' },
      axisLine: { show: false },
      axisLabel: { color: '#64748B', fontSize: 10 },
      splitLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.1)' } }
    },
    series: [
      {
        name: '淤积厚度',
        type: 'bar',
        stack: 'total',
        data: [0, 0.2, 0.5, 1.0, 1.5, 1.8, 1.5, 1.0, 0.6, 0.3, 0.1],
        itemStyle: { color: '#F97316' },
        barWidth: '50%'
      },
      {
        name: '冲刷深度',
        type: 'bar',
        stack: 'total',
        data: [-0.3, -0.5, -0.8, -0.5, -0.2, 0, 0, -0.3, -0.6, -0.4, -0.2],
        itemStyle: { color: '#06B6D4' },
        barWidth: '50%'
      }
    ]
  };

  const compareChartOption = {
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
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['长江口', '黄河口', '珠江口', '钱塘江口', '闽江口'],
      axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.2)' } },
      axisLabel: { color: '#64748B', fontSize: 11 }
    },
    yAxis: {
      type: 'value',
      name: '淤积量(万m³)',
      nameTextStyle: { color: '#64748B' },
      axisLine: { show: false },
      axisLabel: { color: '#64748B', fontSize: 10 },
      splitLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.1)' } }
    },
    series: [
      {
        name: '大潮',
        type: 'bar',
        data: [1250, 890, 1560, 780, 450],
        itemStyle: { color: '#F97316' },
        barWidth: '20%'
      },
      {
        name: '小潮',
        type: 'bar',
        data: [680, 420, 890, 420, 230],
        itemStyle: { color: '#06B6D4' },
        barWidth: '20%'
      },
      {
        name: '平均潮',
        type: 'bar',
        data: [960, 650, 1230, 590, 340],
        itemStyle: { color: '#10B981' },
        barWidth: '20%'
      }
    ]
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">冲淤分析</h2>
          <p className="text-slate-400 text-sm mt-1">淤积厚度分布与冲淤对比分析</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedLayer}
            onChange={(e) => setSelectedLayer(e.target.value)}
            className="h-10 px-4 rounded-lg bg-slate-800/50 border border-slate-700/50 text-white text-sm focus:outline-none focus:border-cyan-500/50 appearance-none"
          >
            <option value="total">总冲淤量</option>
            <option value="flood">涨潮期</option>
            <option value="ebb">落潮期</option>
          </select>
          <button className="p-2.5 rounded-lg bg-slate-700/50 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors">
            <Settings className="w-5 h-5" />
          </button>
          <button className="p-2.5 rounded-lg bg-slate-700/50 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors">
            <Download className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: '最大淤积厚度', value: '1.85 m', icon: ArrowDown, color: '#F97316' },
          { label: '最大冲刷深度', value: '-1.20 m', icon: ArrowUp, color: '#06B6D4' },
          { label: '总淤积量', value: '1,250 万m³', icon: Layers, color: '#8B5CF6' },
          { label: '平均淤积速率', value: '2.1 cm/d', icon: BarChart3, color: '#10B981' },
        ].map((item, index) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-xl p-4 backdrop-blur-sm"
          >
            <div className="flex items-center gap-3 mb-2">
              <div 
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${item.color}20` }}
              >
                <item.icon className="w-5 h-5" style={{ color: item.color }} />
              </div>
              <span className="text-slate-400 text-sm">{item.label}</span>
            </div>
            <p className="text-2xl font-bold text-white">{item.value}</p>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-orange-400" />
            <h3 className="text-lg font-semibold text-white">冲淤分布图</h3>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-orange-500" />
              <span className="text-xs text-slate-400">淤积</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-cyan-500" />
              <span className="text-xs text-slate-400">冲刷</span>
            </div>
          </div>
        </div>
        
        <div className="relative bg-slate-900/50 rounded-xl overflow-hidden border border-slate-700/50">
          <canvas
            ref={canvasRef}
            width={800}
            height={400}
            className="w-full h-auto"
          />
          <div className="absolute bottom-3 left-3 text-xs text-white/60">上游</div>
          <div className="absolute bottom-3 right-3 text-xs text-white/60">下游</div>
          <div className="absolute top-3 left-3 text-xs text-white/60 flex items-center gap-1">
            <MapPin className="w-3 h-3" />北
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2">
          <span className="text-xs text-slate-500">-2m</span>
          <div className="flex-1 max-w-md h-6 rounded overflow-hidden">
            <div 
              className="h-full w-full"
              style={{
                background: `linear-gradient(to right, ${SEDIMENT_COLOR_RANGE.map(c => c.color).join(', ')})`
              }}
            />
          </div>
          <span className="text-xs text-slate-500">+2m</span>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm"
        >
          <div className="flex items-center gap-2 mb-4">
            <Ruler className="w-5 h-5 text-purple-400" />
            <h3 className="text-lg font-semibold text-white">沿程淤积厚度</h3>
          </div>
          <ReactECharts
            option={thicknessChartOption}
            style={{ height: '280px' }}
            opts={{ renderer: 'svg' }}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm"
        >
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-emerald-400" />
            <h3 className="text-lg font-semibold text-white">各河口淤积对比</h3>
          </div>
          <ReactECharts
            option={compareChartOption}
            style={{ height: '280px' }}
            opts={{ renderer: 'svg' }}
          />
        </motion.div>
      </div>
    </div>
  );
}
