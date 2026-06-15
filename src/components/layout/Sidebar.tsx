import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ListTodo, 
  Activity, 
  LineChart, 
  Lightbulb,
  FileCheck,
  FileBarChart,
  Settings,
  LogOut,
  Waves,
  ChevronRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useUserStore } from '@/store/userStore';
import { cn } from '@/utils';

const menuItems = [
  { path: '/dashboard', label: '仪表盘', icon: LayoutDashboard },
  { path: '/tasks', label: '任务管理', icon: ListTodo },
  { path: '/monitor', label: '实时监控', icon: Activity },
  { path: '/visualization', label: '数据可视化', icon: LineChart,
    children: [
      { path: '/visualization/salinity', label: '盐度分布' },
      { path: '/visualization/sediment', label: '冲淤分析' },
    ]
  },
  { path: '/recommendation', label: '推荐引擎', icon: Lightbulb },
  { path: '/approval', label: '审批中心', icon: FileCheck },
  { path: '/reports', label: '报告中心', icon: FileBarChart },
  { path: '/settings', label: '系统设置', icon: Settings },
];

export default function Sidebar() {
  const { user, logout } = useUserStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <motion.aside
      initial={{ x: -280 }}
      animate={{ x: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="w-64 h-screen bg-gradient-to-b from-[#0A1628] to-[#0F172A] border-r border-slate-700/50 flex flex-col"
    >
      <div className="h-16 flex items-center px-5 border-b border-slate-700/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/30">
            <Waves className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-lg tracking-wide">河口淤积预测</h1>
            <p className="text-slate-500 text-xs">Estuary Deposition</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-1 px-3">
          {menuItems.map((item) => (
            <li key={item.path}>
              {item.children ? (
                <div className="mb-2">
                  <div className="flex items-center gap-3 px-3 py-2 text-slate-400 text-sm font-medium">
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </div>
                  <ul className="ml-8 space-y-1">
                    {item.children.map((child) => (
                      <li key={child.path}>
                        <NavLink
                          to={child.path}
                          className={({ isActive }) =>
                            cn(
                              'flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all duration-200',
                              isActive
                                ? 'bg-cyan-500/20 text-cyan-400 shadow-inner'
                                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/30'
                            )
                          }
                        >
                          <ChevronRight className="w-3 h-3" />
                          <span>{child.label}</span>
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group',
                      isActive
                        ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/10 text-cyan-400 shadow-lg shadow-cyan-500/10'
                        : 'text-slate-300 hover:text-white hover:bg-slate-700/40'
                    )
                  }
                >
                  <item.icon className={cn(
                    'w-5 h-5 transition-colors duration-200',
                    // isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-slate-200'
                  )} />
                  <span>{item.label}</span>
                  {/* {isActive && (
                    <motion.div
                      layoutId="active-indicator"
                      className="ml-auto w-1.5 h-6 rounded-full bg-gradient-to-b from-cyan-400 to-blue-500 shadow-lg shadow-cyan-400/50"
                    />
                  )} */}
                </NavLink>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-slate-700/50">
        <div className="bg-slate-800/50 rounded-xl p-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-white font-bold text-sm">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{user?.name}</p>
              <p className="text-slate-400 text-xs truncate">
                {user?.role === 'engineer' && '工程师'}
                {user?.role === 'reviewer' && '审核人'}
                {user?.role === 'chief_scientist' && '首席科学家'}
                {user?.role === 'admin' && '管理员'}
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 text-sm"
        >
          <LogOut className="w-4 h-4" />
          <span>退出登录</span>
        </button>
      </div>
    </motion.aside>
  );
}
