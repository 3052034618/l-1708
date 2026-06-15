import { motion } from 'framer-motion';
import { cn } from '@/utils';

interface ProgressBarProps {
  progress: number;
  color?: string;
  height?: number;
  showLabel?: boolean;
  animated?: boolean;
}

export default function ProgressBar({ 
  progress, 
  color = '#06B6D4', 
  height = 8,
  showLabel = false,
  animated = true
}: ProgressBarProps) {
  const clampedProgress = Math.max(0, Math.min(100, progress));
  
  return (
    <div className="w-full">
      <div 
        className="w-full rounded-full bg-slate-700/50 overflow-hidden"
        style={{ height }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: animated ? `${clampedProgress}%` : '0%' }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="h-full rounded-full relative"
          style={{ 
            background: `linear-gradient(90deg, ${color}, ${color}88)`,
            boxShadow: `0 0 10px ${color}60`
          }}
        >
          <div 
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"
            style={{ backgroundSize: '200% 100%' }}
          />
        </motion.div>
      </div>
      {showLabel && (
        <div className="flex justify-between mt-1">
          <span className="text-xs text-slate-500">进度</span>
          <span className="text-xs font-medium" style={{ color }}>{clampedProgress.toFixed(0)}%</span>
        </div>
      )}
    </div>
  );
}
