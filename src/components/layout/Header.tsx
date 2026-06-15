import { Bell, Search, ChevronDown, User, Clock, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { useTaskStore } from '@/store/taskStore';
import { useUserStore } from '@/store/userStore';
import { formatDate } from '@/utils';

export default function Header({ title = '' }: { title?: string }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const { warnings } = useTaskStore();
  const { user } = useUserStore();

  const unreadWarnings = warnings.filter(w => w.status === 'unhandled').length;

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="h-16 bg-slate-900/80 backdrop-blur-xl border-b border-slate-700/50 flex items-center justify-between px-6 sticky top-0 z-40"
    >
      <div className="flex items-center gap-4">
        <h2 className="text-xl font-semibold text-white">{title}</h2>
        <div className="h-6 w-px bg-slate-700" />
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Clock className="w-4 h-4" />
          <span>{formatDate(new Date().toISOString(), 'YYYY-MM-DD HH:mm')}</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="搜索任务、河口..."
            className="w-64 h-9 pl-9 pr-4 rounded-lg bg-slate-800/50 border border-slate-700/50 text-slate-200 text-sm placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
          />
        </div>

        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative w-9 h-9 rounded-lg bg-slate-800/50 border border-slate-700/50 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all"
          >
            <Bell className="w-5 h-5" />
            {unreadWarnings > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-medium"
              >
                {unreadWarnings}
              </motion.span>
            )}
          </button>

          {showNotifications && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute right-0 top-full mt-2 w-80 rounded-xl bg-slate-800 border border-slate-700 shadow-2xl shadow-black/50 overflow-hidden z-50"
            >
              <div className="px-4 py-3 border-b border-slate-700 flex items-center justify-between">
                <h3 className="text-white font-medium">通知中心</h3>
                <span className="text-xs text-cyan-400 cursor-pointer hover:text-cyan-300">全部已读</span>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {warnings.length > 0 ? (
                  warnings.slice(0, 5).map((warning) => (
                    <div
                      key={warning.id}
                      className="px-4 py-3 border-b border-slate-700/50 hover:bg-slate-700/30 cursor-pointer transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                          warning.level === 'danger' ? 'bg-red-500' :
                          warning.level === 'warning' ? 'bg-amber-500' :
                          warning.level === 'critical' ? 'bg-red-700' : 'bg-blue-500'
                        }`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-slate-200 line-clamp-2">{warning.message}</p>
                          <p className="text-xs text-slate-500 mt-1">{warning.taskName}</p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center text-slate-500 text-sm">
                    暂无通知
                  </div>
                )}
              </div>
              <div className="px-4 py-2 border-t border-slate-700">
                <button className="w-full text-sm text-cyan-400 hover:text-cyan-300 text-center py-1">
                  查看全部
                </button>
              </div>
            </motion.div>
          )}
        </div>

        <div className="flex items-center gap-2 pl-4 border-l border-slate-700/50">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-white font-bold text-sm">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="flex items-center gap-1 text-slate-300 cursor-pointer hover:text-white transition-colors">
            <span className="text-sm font-medium">{user?.name || '用户'}</span>
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>
      </div>
    </motion.header>
  );
}
