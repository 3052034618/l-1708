import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileCheck, 
  CheckCircle, 
  XCircle,
  Clock,
  User,
  Send,
  AlertCircle,
  Check,
  X,
  ArrowRight,
  Bell,
  Truck
} from 'lucide-react';
import { formatDate } from '@/utils';
import StatusBadge from '@/components/common/StatusBadge';
import { useApprovalStore } from '@/store/approvalStore';
import { useTaskStore } from '@/store/taskStore';

export default function Approval() {
  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const { approvals, fetchApprovals, handleApproval } = useApprovalStore();
  const { updateTask, addOperationLog } = useTaskStore();
  
  const [selectedTask, setSelectedTask] = useState<string | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<1 | 2 | null>(null);
  const [opinion, setOpinion] = useState('');
  const [action, setAction] = useState<'approve' | 'reject' | null>(null);
  const [processing, setProcessing] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchApprovals();
  }, [fetchApprovals]);

  const filteredTasks = approvals.filter(t => t.status === activeTab);

  const handleOpenApproval = (taskId: string, level: 1 | 2) => {
    setSelectedTask(taskId);
    setSelectedLevel(level);
    setOpinion('');
    setAction(null);
    setSuccessMessage(null);
  };

  const handleSubmitApproval = async () => {
    if (!selectedTask || !action) return;
    
    const approval = approvals.find(a => a.taskId === selectedTask && a.status === 'pending');
    if (!approval) return;

    setProcessing(true);
    try {
      const { nextStatus, pushedToDispatch } = await handleApproval(
        approval.id,
        action === 'approve',
        opinion
      );

      if (nextStatus) {
        updateTask(selectedTask, { status: nextStatus });
      }

      const actionText = action === 'approve' ? '通过' : '驳回';
      const levelText = selectedLevel === 1 ? '一级' : '二级';
      addOperationLog(selectedTask, `${levelText}审批${actionText}`, `审批意见：${opinion || '无'}`);

      if (pushedToDispatch) {
        addOperationLog(selectedTask, '推送调度系统', '二级审批通过，结果已推送至调度系统');
        setSuccessMessage('二级审批通过，结果已推送至调度系统！');
      } else if (action === 'approve' && selectedLevel === 1) {
        setSuccessMessage('一级审批通过，已提交至二级审批！');
      }

      setTimeout(() => {
        setSelectedTask(null);
        setSelectedLevel(null);
        setOpinion('');
        setAction(null);
        setSuccessMessage(null);
        fetchApprovals();
      }, 2000);
    } finally {
      setProcessing(false);
    }
  };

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
              待审批 {approvals.filter(t => t.status === 'pending').length} 项
            </span>
          </div>
        </div>
      </div>

      {successMessage && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl"
        >
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          <span className="text-emerald-300">{successMessage}</span>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: '待审批', value: approvals.filter(t => t.status === 'pending').length, color: '#F59E0B', icon: Clock },
          { label: '已通过', value: approvals.filter(t => t.status === 'approved').length, color: '#10B981', icon: CheckCircle },
          { label: '已驳回', value: approvals.filter(t => t.status === 'rejected').length, color: '#EF4444', icon: XCircle },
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
          { key: 'pending', label: '待审批', count: approvals.filter(t => t.status === 'pending').length },
          { key: 'approved', label: '已通过', count: approvals.filter(t => t.status === 'approved').length },
          { key: 'rejected', label: '已驳回', count: approvals.filter(t => t.status === 'rejected').length },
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
          <AnimatePresence>
            {filteredTasks.map((task, index) => (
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
                      <div className="flex items-center gap-3 mb-1 flex-wrap">
                        <h3 className="text-white font-semibold text-lg">{task.taskName}</h3>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                          task.level === 1 
                            ? 'bg-blue-500/20 text-blue-400' 
                            : 'bg-purple-500/20 text-purple-400'
                        }`}>
                          {task.level}级审批
                        </span>
                        {task.status !== 'pending' && (
                          <StatusBadge status={task.status === 'approved' ? 'approved' : 'rejected'} />
                        )}
                      </div>
                      
                      <div className="flex items-center gap-4 mt-2 mb-3 text-xs text-slate-500 flex-wrap">
                        <span className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5" />
                          提交人：{task.approverName}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          提交于 {formatDate(task.createdAt, 'MM-DD HH:mm')}
                        </span>
                      </div>

                      {task.opinion && (
                        <div className="mt-3 p-3 bg-slate-900/50 rounded-lg">
                          <p className="text-sm text-slate-400">
                            <span className="text-slate-300 font-medium">审批意见：</span>
                            {task.opinion}
                          </p>
                          {task.handledAt && (
                            <p className="text-xs text-slate-500 mt-1">
                              处理时间：{formatDate(task.handledAt)}
                            </p>
                          )}
                        </div>
                      )}

                      {task.status === 'approved' && task.level === 2 && (
                        <div className="mt-3 flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
                          <Truck className="w-4 h-4 text-emerald-400" />
                          <span className="text-emerald-300 text-sm">结果已推送至调度系统</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {task.status === 'pending' ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenApproval(task.taskId, task.level)}
                        className="px-4 py-2 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition-colors text-sm font-medium flex items-center gap-1.5"
                      >
                        <CheckCircle className="w-4 h-4" />
                        通过
                      </button>
                      <button
                        onClick={() => handleOpenApproval(task.taskId, task.level)}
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

                {selectedTask === task.taskId && task.status === 'pending' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-5 pt-5 border-t border-slate-700/50"
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                        selectedLevel === 1 ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'
                      }`}>
                        {selectedLevel}级审批
                      </div>
                      {selectedLevel === 1 && (
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span>一级审批</span>
                          <ArrowRight className="w-3 h-3" />
                          <span>二级审批</span>
                          <ArrowRight className="w-3 h-3" />
                          <span>推送调度系统</span>
                        </div>
                      )}
                      {selectedLevel === 2 && (
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span>已完成一级</span>
                          <ArrowRight className="w-3 h-3" />
                          <span className="text-purple-400 font-medium">二级审批</span>
                          <ArrowRight className="w-3 h-3" />
                          <span>推送调度系统</span>
                        </div>
                      )}
                    </div>

                    <div className="mb-4">
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        审批意见 <span className="text-red-400">*</span>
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
                        onClick={() => {
                          setSelectedTask(null);
                          setSelectedLevel(null);
                          setAction(null);
                        }}
                        className="px-4 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/50 transition-colors text-sm"
                      >
                        取消
                      </button>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setAction('reject');
                            handleSubmitApproval();
                          }}
                          disabled={processing}
                          className="px-5 py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all text-sm font-medium flex items-center gap-2 disabled:opacity-50"
                        >
                          <X className="w-4 h-4" />
                          驳回
                        </button>
                        <button
                          onClick={() => {
                            setAction('approve');
                            handleSubmitApproval();
                          }}
                          disabled={processing}
                          className="px-5 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-600 text-white font-medium shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 transition-all text-sm flex items-center gap-2 disabled:opacity-50"
                        >
                          {processing ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              处理中...
                            </>
                          ) : (
                            <>
                              <Send className="w-4 h-4" />
                              {selectedLevel === 1 ? '提交二级' : '推送调度'}
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
