import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward,
  MapPin,
  Ruler,
  Droplets,
  Settings,
  Download,
  Maximize2
} from 'lucide-react';
import { generateSalinityMapData, formatNumber } from '@/utils';
import { SALINITY_COLOR_RANGE } from '@/constants';

export default function SalinityVisualization() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [selectedSection, setSelectedSection] = useState('surface');
  const [mapData, setMapData] = useState<number[][]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const width = 100;
  const height = 60;
  const totalTime = 24;

  useEffect(() => {
    setMapData(generateSalinityMapData(width, height));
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

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 0.5;
    for (let level = 5; level <= 30; level += 5) {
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
    }

    const wedgeDistance = 60 + Math.sin(currentTime * 0.5) * 15;
    const wedgeX = (wedgeDistance / 100) * canvasWidth;
    
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(wedgeX, 0);
    ctx.lineTo(wedgeX, canvasHeight);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#EF4444';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(`盐水楔 ${wedgeDistance.toFixed(1)}km`, wedgeX + 5, 20);
  }, [mapData, currentTime]);

  const getColorForValue = (value: number): string => {
    for (let i = 0; i < SALINITY_COLOR_RANGE.length - 1; i++) {
      const curr = SALINITY_COLOR_RANGE[i];
      const next = SALINITY_COLOR_RANGE[i + 1];
      if (value >= curr.value && value <= next.value) {
        const ratio = (value - curr.value) / (next.value - curr.value);
        return interpolateColor(curr.color, next.color, ratio);
      }
    }
    return value < SALINITY_COLOR_RANGE[0].value 
      ? SALINITY_COLOR_RANGE[0].color 
      : SALINITY_COLOR_RANGE[SALINITY_COLOR_RANGE.length - 1].color;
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

  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= totalTime) return 0;
          return prev + 0.5;
        });
        setMapData(generateSalinityMapData(width, height));
      }, 500);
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
  }, [isPlaying]);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentTime(Number(e.target.value));
    setMapData(generateSalinityMapData(width, height));
  };

  const formatTime = (hours: number) => {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">盐度分布</h2>
          <p className="text-slate-400 text-sm mt-1">二维盐度云图与断面分布</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
            className="h-10 px-4 rounded-lg bg-slate-800/50 border border-slate-700/50 text-white text-sm focus:outline-none focus:border-cyan-500/50 appearance-none"
          >
            <option value="surface">表层</option>
            <option value="middle">中层</option>
            <option value="bottom">底层</option>
          </select>
          <button className="p-2.5 rounded-lg bg-slate-700/50 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors">
            <Settings className="w-5 h-5" />
          </button>
          <button className="p-2.5 rounded-lg bg-slate-700/50 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors">
            <Download className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        <div className="lg:col-span-3 space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Droplets className="w-5 h-5 text-cyan-400" />
                <h3 className="text-lg font-semibold text-white">盐度平面分布</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-400">时间: {formatTime(currentTime)} h</span>
                <button className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/50 transition-colors">
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="relative bg-slate-900/50 rounded-xl overflow-hidden border border-slate-700/50">
              <canvas
                ref={canvasRef}
                width={800}
                height={400}
                className="w-full h-auto"
              />
              <div className="absolute bottom-3 left-3 text-xs text-white/60">
                <span>上游</span>
              </div>
              <div className="absolute bottom-3 right-3 text-xs text-white/60">
                <span>下游</span>
              </div>
              <div className="absolute top-3 left-3 text-xs text-white/60 flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                <span>北</span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-4">
              <button
                onClick={() => { setCurrentTime(0); setMapData(generateSalinityMapData(width, height)); }}
                className="p-2 rounded-lg bg-slate-700/50 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
              >
                <SkipBack className="w-5 h-5" />
              </button>
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 transition-all"
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              </button>
              <button
                onClick={() => { setCurrentTime(totalTime); setMapData(generateSalinityMapData(width, height)); }}
                className="p-2 rounded-lg bg-slate-700/50 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
              >
                <SkipForward className="w-5 h-5" />
              </button>
              <div className="flex-1">
                <input
                  type="range"
                  min="0"
                  max={totalTime}
                  step="0.5"
                  value={currentTime}
                  onChange={handleSliderChange}
                  className="w-full h-2 bg-slate-700 rounded-full appearance-none cursor-pointer accent-cyan-500"
                />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-center gap-2">
              <span className="text-xs text-slate-500">0 ‰</span>
              <div className="flex-1 max-w-md h-6 rounded overflow-hidden">
                <div 
                  className="h-full w-full"
                  style={{
                    background: `linear-gradient(to right, ${SALINITY_COLOR_RANGE.map(c => c.color).join(', ')})`
                  }}
                />
              </div>
              <span className="text-xs text-slate-500">35 ‰</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            {[
              { label: '最大盐度', value: '32.5 ‰', icon: Droplets, color: '#06B6D4' },
              { label: '平均盐度', value: '22.8 ‰', icon: Droplets, color: '#3B82F6' },
              { label: '盐水楔距离', value: '15.2 km', icon: MapPin, color: '#F97316' },
              { label: '盐度分层', value: '强分层', icon: Ruler, color: '#8B5CF6' },
            ].map((item, index) => (
              <div
                key={item.label}
                className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-4"
              >
                <div className="flex items-center gap-2 mb-2">
                  <item.icon className="w-4 h-4" style={{ color: item.color }} />
                  <span className="text-slate-400 text-xs">{item.label}</span>
                </div>
                <p className="text-xl font-bold text-white">{item.value}</p>
              </div>
            ))}
          </motion.div>
        </div>

        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm"
          >
            <h3 className="text-lg font-semibold text-white mb-4">断面选择</h3>
            <div className="space-y-2">
              {['A-A 断面', 'B-B 断面', 'C-C 断面', 'D-D 断面'].map((section, i) => (
                <button
                  key={section}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    i === 0
                      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                      : 'bg-slate-700/30 text-slate-300 hover:bg-slate-700/50'
                  }`}
                >
                  {section}
                </button>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm"
          >
            <h3 className="text-lg font-semibold text-white mb-4">统计信息</h3>
            <div className="space-y-3">
              {[
                { label: '模拟时长', value: '72 小时' },
                { label: '时间步长', value: '600 秒' },
                { label: '网格数', value: '6,000' },
                { label: '计算精度', value: '0.01 ‰' },
              ].map(item => (
                <div key={item.label} className="flex justify-between items-center">
                  <span className="text-slate-400 text-sm">{item.label}</span>
                  <span className="text-white text-sm font-medium">{item.value}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm"
          >
            <h3 className="text-lg font-semibold text-white mb-4">潮型切换</h3>
            <div className="grid grid-cols-3 gap-2">
              {['大潮', '小潮', '平均潮'].map((tide, i) => (
                <button
                  key={tide}
                  className={`py-2 px-3 rounded-lg text-xs font-medium transition-colors ${
                    i === 0
                      ? 'bg-cyan-500/20 text-cyan-400'
                      : 'bg-slate-700/30 text-slate-400 hover:text-white'
                  }`}
                >
                  {tide}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
