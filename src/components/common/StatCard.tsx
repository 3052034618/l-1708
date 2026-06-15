import { motion } from 'framer-motion';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: number;
  trendLabel?: string;
  color?: string;
  delay?: number;
}

export default function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendLabel,
  color = '#06B6D4',
  delay = 0
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 p-6 backdrop-blur-sm hover:border-slate-600/50 transition-all duration-300 group"
    >
      <div 
        className="absolute top-0 right-0 w-32 h-32 opacity-10 blur-3xl group-hover:opacity-20 transition-opacity duration-500"
        style={{ background: `radial-gradient(circle, ${color}, transparent 70%)` }}
      />
      
      <div className="relative z-10">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-slate-400 text-sm font-medium">{title}</p>
            <motion.p 
              className="text-3xl font-bold text-white mt-2 tracking-tight"
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: delay + 0.2 }}
            >
              {value}
            </motion.p>
          </div>
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ 
              background: `linear-gradient(135deg, ${color}20, ${color}05)`,
              boxShadow: `0 0 20px ${color}15`
            }}
          >
            <Icon className="w-6 h-6" style={{ color }} />
          </div>
        </div>
        
        {trend !== undefined && (
          <div className="flex items-center gap-2 mt-4">
            <span className={cn(
              'flex items-center gap-1 text-sm font-medium',
              trend >= 0 ? 'text-emerald-400' : 'text-red-400'
            )}>
              {trend >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              {Math.abs(trend)}%
            </span>
            {trendLabel && (
              <span className="text-slate-500 text-sm">{trendLabel}</span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
