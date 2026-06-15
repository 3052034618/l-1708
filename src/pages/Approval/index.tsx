import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FileCheck, 
  CheckCircle, 
  XCircle,
  Clock,
  User,
  ChevronRight,
  Send,
  AlertCircle
} from 'lucide-react';
import { formatDate } from '@/utils';
import StatusBadge from '@/components/common/StatusBadge';

interface ApprovalTask {
  id: string;
  taskName: string;
  estuaryName: string;
  level: 1 | 2;
  status: 'pending' | 'approved' | 'rejected';
  submitter: string;
  submitTime: string;
  deadline: string;
  description: string;
}

export default function Approval() {
  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'rejected'>('pending');

  const approvalTasks: ApprovalTask[] = [
    {
      id: 'task-001',
      taskName: '长江口淤积预测-2024春季',
      estuaryName: '长江口',
      level: 1,
      status: 'pending',
      submitter: '张工',
      submitTime: '2024-01-15 10:30:00',
      deadline: '2024-01-17 18:00:00',
      description: '春季大潮期间淤积预测分析报告，需审核计算参数与结果合理性。',
    },
    {
      id: 'task-003',
      taskName: '黄河口淤积预测-方案B',
      estuaryName: '黄河口',
      level: 2,
      status: 'pending',
      submitter: '李工',
      submitTime: '2024-01-14 14:20:00',
      deadline: '2024-01-16 18:00:00',
      description: '调整上游流量后的淤积预测，验证调度方案效果。',
    },
    {
      id: 'task-005',
      taskName: '钱塘江口淤积预测',
      estuaryName: '钱塘江口',
      level: 1,
      status: 'pending',
      submitter: '王工',
      submitTime: '2024-01-13 09:15:00',
      deadline: '2024-01-15 18:00:00',
      description: '涌潮期淤积专项分析，包含盐水楔与泥沙耦合计算。',
    },
    {
      id: 'task-002',
      taskName: '珠江口航道淤积分析',
      estuaryName: '珠江口',
      level: 2,
      status: 'approved',
      submitter: '赵工',
      submitTime: '2024-01-10 16:45:00',
      deadline: '2024-01-12 18:00:00',
      description: '航道维护疏浚前的淤积现状评估。',
    },
    {
      id: 'task-004',
      taskName: '闽江口冲淤变化研究',
      estuaryName: '闽江口',
      level: 1,
      status: 'rejected',
      submitter: '陈工',
      submitTime: '2024-01-08 11:30:00',
      deadline: '2024-01-10 18:00:00',
      description: '年度冲淤变化趋势分析。',
    },
  ];

  const filteredTasks = approvalTasks.filter(t => t.status === activeTab);

  const handleApprove = (id: string) => {
    console.log('Approve:', id);
  };

  const handleReject = (id: string) => {
    console.log('Reject:', id);
  };

  const [selectedTask, setSelectedTask] = useState<string | null>(null);
  const [opinion, setOpinion] = useState('');

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">审批中心</h2>
          <p className="text-slate-400 text-sm mt-1">两级审批与调度系统推送</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30">
            <AlertCircle className="w-4 h-4 text-amber-400" />
            <span className="text-amber-400 text-sm font-medium">
              待审批 {approvalTasks.filter(t => t.status === 'pending').length} 项
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: '待审批', value: approvalTasks.filter(t => t.status === 'pending').length, color: '#F59E0B', icon: Clock },
          { label: '已通过', value: approvalTasks.filter(t => t.status === 'approved').length, color: '#10B981', icon: CheckCircle },
          { label: '已驳回', value: approvalTasks.filter(t => t.status === 'rejected').length, color: '#EF4444', icon: XCircle },
        ].map((item, index) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-xl p-5 backdrop-blur-sm"
          >
            <div className="flex items-center gap-3">
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${item.color}20` }}
              >
                <item.icon className="w-6 h-6" style={{ color: item.color }} />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{item.value}</p>
                <p className="text-slate-400 text-sm">{item.label}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="flex gap-2 p-1 bg-slate-800/50 rounded-xl border border-slate-700/50 w-fit">
        {[
          { key: 'pending', label: '待审批', count: approvalTasks.filter(t => t.status === 'pending').length },
          { key: 'approved', label: '已通过', count: approvalTasks.filter(t => t.status === 'approved').length },
          { key: 'rejected', label: '已驳回', count: approvalTasks.filter(t => t.status === 'rejected').length },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as typeof activeTab)}
            className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
              activeTab === tab.key
                ? 'bg-cyan-500/20 text-cyan-400'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
            <span className={`px-2 py-0.5 rounded-full text-xs ${
              activeTab === tab.key ? 'bg-cyan-500/30 text-cyan-300' : 'bg-slate-700/50 text-slate-400'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filteredTasks.length === 0 ? (
          <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-12 text-center">
            <FileCheck className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 text-lg">暂无{activeTab === 'pending' ? '待审批' : activeTab === 'approved' ? '已通过' : '已驳回'}任务</p>
          </div>
        ) : (
          filteredTasks.map((task, index) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm hover:border-slate-600/50 transition-all"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    task.level === 1 ? 'bg-blue-500/20' : 'bg-purple-500/20'
                  }`}>
                    <FileCheck className={`w-6 h-6 ${
                      task.level === 1 ? 'text-blue-400' : 'text-purple-400'
                    }`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-white font-semibold text-lg">{task.taskName}</h3>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        task.level === 1 
                          ? 'bg-blue-500/20 text-blue-400' 
                          : 'bg-purple-500/20 text-purple-400'
                      }`}>
                        {task.level}级审批
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-700/50 text-slate-400 text-xs">
                        {task.estuaryName}
                      </span>
                    </div>
                    <p className="text-slate-400 text-sm mb-3">{task.description}</p>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5" />
                        {task.submitter}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        提交于 {formatDate(task.submitTime, 'MM-DD HH:mm')}
                      </span>
                      <span className="flex items-center gap-1 text-amber-400">
                        <Clock className="w-3.5 h-3.5" />
                        截止 {formatDate(task.deadline, 'MM-DD HH:mm')}
                      </span>
                    </div>
                  </div>
                </div>

                {task.status === 'pending' ? (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => { setSelectedTask(task.id); setOpinion(''); }}
                      className="px-4 py-2 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition-colors text-sm font-medium flex items-center gap-1.5"
                    >
                      <CheckCircle className="w-4 h-4" />
                      通过
                    </button>
                    <button
                      onClick={() => { setSelectedTask(task.id); setOpinion(''); }}
                      className="px-4 py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors text-sm font-medium flex items-center gap-1.5"
                    >
                      <XCircle className="w-4 h-4" />
                      驳回
                    </button>
                  </div>
                ) : (
                  <span className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                    task.status === 'approved' 
                      ? 'bg-emerald-500/20 text-emerald-400' 
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {task.status === 'approved' ? '已通过' : '已驳回'}
                  </span>
                )}
              </div>

              {selectedTask === task.id && task.status === 'pending' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-5 pt-5 border-t border-slate-700/50"
                >
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      审批意见
                    </label>
                    <textarea
                      value={opinion}
                      onChange={(e) => setOpinion(e.target.value)}
                      placeholder="请输入审批意见..."
                      rows={3}
                      className="w-full px-4 py-3 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all resize-none"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-3">
                    <button
                      onClick={() => setSelectedTask(null)}
                      className="px-4 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/50 transition-colors text-sm"
                    >
                      取消
                    </button>
                    <button
                      onClick={() => { handleApprove(task.id); setSelectedTask(null); }}
                      className="px-5 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-600 text-white font-medium shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 transition-all text-sm flex items-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      提交审批
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
