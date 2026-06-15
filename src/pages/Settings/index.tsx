import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Settings, 
  User,
  Shield,
  Bell,
  Palette,
  Database,
  Save,
  UserCog,
  Mail,
  Phone,
  Lock
} from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import { USER_ROLE_MAP } from '@/constants';

interface UserItem {
  id: string;
  name: string;
  username: string;
  role: string;
  email: string;
  status: 'active' | 'disabled';
}

export default function SettingsPage() {
  const { user } = useUserStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'users' | 'system'>('profile');
  const [saved, setSaved] = useState(false);

  const users: UserItem[] = [
    { id: 'user-001', name: '张工', username: 'engineer', role: 'engineer', email: 'zhanggong@estuary.com', status: 'active' },
    { id: 'user-002', name: '李审核', username: 'reviewer', role: 'reviewer', email: 'lishenhe@estuary.com', status: 'active' },
    { id: 'user-003', name: '王首席', username: 'scientist', role: 'chief_scientist', email: 'wangshouxi@estuary.com', status: 'active' },
    { id: 'user-004', name: '管理员', username: 'admin', role: 'admin', email: 'admin@estuary.com', status: 'active' },
  ];

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-white">系统设置</h2>
        <p className="text-slate-400 text-sm mt-1">个人信息、用户管理与系统配置</p>
      </div>

      <div className="flex gap-2 p-1 bg-slate-800/50 rounded-xl border border-slate-700/50 w-fit">
        {[
          { key: 'profile', label: '个人信息', icon: User },
          { key: 'users', label: '用户管理', icon: UserCog },
          { key: 'system', label: '系统配置', icon: Settings },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as typeof activeTab)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.key
                ? 'bg-cyan-500/20 text-cyan-400'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'profile' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-5"
        >
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-6">
                <User className="w-5 h-5 text-cyan-400" />
                <h3 className="text-lg font-semibold text-white">基本信息</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    姓名
                  </label>
                  <input
                    type="text"
                    defaultValue={user?.name}
                    className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    用户名
                  </label>
                  <input
                    type="text"
                    defaultValue={user?.username}
                    disabled
                    className="w-full h-11 px-4 rounded-lg bg-slate-800/50 border border-slate-700/50 text-slate-400 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    <Mail className="w-4 h-4 inline mr-2" />
                    邮箱
                  </label>
                  <input
                    type="email"
                    defaultValue={user?.email}
                    className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    <Phone className="w-4 h-4 inline mr-2" />
                    电话
                  </label>
                  <input
                    type="tel"
                    placeholder="请输入联系电话"
                    className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={handleSave}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 transition-all"
                >
                  {saved ? (
                    <>
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-5 h-5 rounded-full bg-white flex items-center justify-center"
                      >
                        <span className="text-cyan-500 text-xs">✓</span>
                      </motion.div>
                      已保存
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5" />
                      保存修改
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-6">
                <Lock className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg font-semibold text-white">修改密码</h3>
              </div>
              
              <div className="space-y-4 max-w-md">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    当前密码
                  </label>
                  <input
                    type="password"
                    placeholder="请输入当前密码"
                    className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    新密码
                  </label>
                  <input
                    type="password"
                    placeholder="请输入新密码"
                    className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    确认新密码
                  </label>
                  <input
                    type="password"
                    placeholder="请再次输入新密码"
                    className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
              </div>

              <div className="mt-6">
                <button className="px-5 py-2.5 rounded-lg bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 transition-colors font-medium">
                  修改密码
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm">
              <div className="text-center">
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4">
                  {user?.name?.charAt(0)}
                </div>
                <h3 className="text-xl font-bold text-white">{user?.name}</h3>
                <p className="text-slate-400 text-sm mt-1">@{user?.username}</p>
                <span 
                  className="inline-block mt-3 px-3 py-1 rounded-full text-sm font-medium"
                  style={{ 
                    color: USER_ROLE_MAP[user?.role || 'engineer'].color,
                    backgroundColor: `${USER_ROLE_MAP[user?.role || 'engineer'].color}20`
                  }}
                >
                  {USER_ROLE_MAP[user?.role || 'engineer'].label}
                </span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-4">
                <Bell className="w-5 h-5 text-purple-400" />
                <h3 className="text-base font-semibold text-white">通知设置</h3>
              </div>
              <div className="space-y-3">
                {['预警通知', '审批通知', '计算完成通知', '系统公告'].map(item => (
                  <label key={item} className="flex items-center justify-between p-3 rounded-lg bg-slate-900/30 cursor-pointer hover:bg-slate-900/50 transition-colors">
                    <span className="text-slate-300 text-sm">{item}</span>
                    <div className="relative">
                      <input type="checkbox" className="sr-only" defaultChecked />
                      <div className="w-10 h-6 rounded-full bg-cyan-500/80">
                        <div className="w-5 h-5 rounded-full bg-white absolute top-0.5 right-0.5 shadow" />
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'users' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl overflow-hidden backdrop-blur-sm"
        >
          <div className="p-5 border-b border-slate-700/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-cyan-400" />
              <h3 className="text-lg font-semibold text-white">用户列表</h3>
            </div>
            <button className="px-4 py-2 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors text-sm font-medium">
              + 添加用户
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-900/30">
                  <th className="px-5 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">用户</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">角色</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">邮箱</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">状态</th>
                  <th className="px-5 py-3 text-right text-xs font-medium text-slate-400 uppercase tracking-wider">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {users.map((u, index) => (
                  <tr key={u.id} className="hover:bg-slate-700/20 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-400/20 to-cyan-500/20 flex items-center justify-center text-white font-bold">
                          {u.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-white font-medium">{u.name}</p>
                          <p className="text-slate-500 text-xs">@{u.username}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span 
                        className="px-2.5 py-1 rounded-full text-xs font-medium"
                        style={{ 
                          color: USER_ROLE_MAP[u.role as keyof typeof USER_ROLE_MAP]?.color || '#fff',
                          backgroundColor: `${USER_ROLE_MAP[u.role as keyof typeof USER_ROLE_MAP]?.color || '#fff'}20`
                        }}
                      >
                        {USER_ROLE_MAP[u.role as keyof typeof USER_ROLE_MAP]?.label || u.role}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-slate-400 text-sm">{u.email}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        u.status === 'active' 
                          ? 'bg-emerald-500/20 text-emerald-400' 
                          : 'bg-slate-500/20 text-slate-400'
                      }`}>
                        {u.status === 'active' ? '正常' : '已禁用'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button className="text-cyan-400 hover:text-cyan-300 text-sm mr-3">编辑</button>
                      <button className="text-red-400 hover:text-red-300 text-sm">禁用</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {activeTab === 'system' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-5"
        >
          <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-6">
              <Palette className="w-5 h-5 text-cyan-400" />
              <h3 className="text-lg font-semibold text-white">外观设置</h3>
            </div>
            
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">
                  主题模式
                </label>
                <div className="flex gap-3">
                  {['深色', '浅色', '系统'].map(theme => (
                    <button
                      key={theme}
                      className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-colors ${
                        theme === '深色'
                          ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                          : 'bg-slate-700/50 text-slate-400 hover:text-white'
                      }`}
                    >
                      {theme}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">
                  主色调
                </label>
                <div className="flex gap-3">
                  {['#06B6D4', '#8B5CF6', '#10B981', '#F97316', '#EF4444'].map(color => (
                    <button
                      key={color}
                      className="w-10 h-10 rounded-full ring-2 ring-offset-2 ring-offset-slate-800 transition-all"
                      style={{ 
                        backgroundColor: color,
                        boxShadow: color === '#06B6D4' ? `0 0 0 2px ${color}, 0 0 0 4px #1E293B` : 'none'
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-6">
              <Database className="w-5 h-5 text-emerald-400" />
              <h3 className="text-lg font-semibold text-white">计算配置</h3>
            </div>
            
            <div className="space-y-4">
              {[
                { label: '默认计算精度', value: '中等' },
                { label: '最大并发任务数', value: '10' },
                { label: '任务超时时间', value: '24 小时' },
                { label: '自动保存间隔', value: '10 分钟' },
                { label: '数据保留期限', value: '30 天' },
              ].map(item => (
                <div key={item.label} className="flex justify-between items-center py-3 border-b border-slate-700/30 last:border-0">
                  <span className="text-slate-400 text-sm">{item.label}</span>
                  <span className="text-white text-sm font-medium">{item.value}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 transition-all"
              >
                <Save className="w-5 h-5" />
                保存配置
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
