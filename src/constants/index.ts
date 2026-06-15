import { TaskStatus, WarningLevel, UserRole } from '@/types';

export const TASK_STATUS_MAP: Record<TaskStatus, { label: string; color: string; bgColor: string }> = {
  pending_verify: { label: '待校验', color: '#F59E0B', bgColor: 'rgba(245, 158, 11, 0.1)' },
  grid_generation: { label: '网格生成', color: '#3B82F6', bgColor: 'rgba(59, 130, 246, 0.1)' },
  hydro_calculation: { label: '水动力计算', color: '#06B6D4', bgColor: 'rgba(6, 182, 212, 0.1)' },
  salinity_evolution: { label: '盐度演化', color: '#14B8A6', bgColor: 'rgba(20, 184, 166, 0.1)' },
  sediment_transport: { label: '泥沙输移', color: '#A78BFA', bgColor: 'rgba(167, 139, 250, 0.1)' },
  deposition_assessment: { label: '淤积评估', color: '#F97316', bgColor: 'rgba(249, 115, 22, 0.1)' },
  completed: { label: '计算完成', color: '#22C55E', bgColor: 'rgba(34, 197, 94, 0.1)' },
  exception: { label: '异常', color: '#EF4444', bgColor: 'rgba(239, 68, 68, 0.1)' },
  pending_approval_1: { label: '待一级审批', color: '#8B5CF6', bgColor: 'rgba(139, 92, 246, 0.1)' },
  pending_approval_2: { label: '待二级审批', color: '#EC4899', bgColor: 'rgba(236, 72, 153, 0.1)' },
  approved: { label: '已审批', color: '#10B981', bgColor: 'rgba(16, 185, 129, 0.1)' },
  rejected: { label: '已驳回', color: '#EF4444', bgColor: 'rgba(239, 68, 68, 0.1)' },
};

export const TASK_STATUS_ORDER: TaskStatus[] = [
  'pending_verify',
  'grid_generation',
  'hydro_calculation',
  'salinity_evolution',
  'sediment_transport',
  'deposition_assessment',
  'completed',
];

export const WARNING_LEVEL_MAP: Record<WarningLevel, { label: string; color: string; bgColor: string }> = {
  info: { label: '提示', color: '#3B82F6', bgColor: 'rgba(59, 130, 246, 0.1)' },
  warning: { label: '警告', color: '#F59E0B', bgColor: 'rgba(245, 158, 11, 0.1)' },
  danger: { label: '危险', color: '#EF4444', bgColor: 'rgba(239, 68, 68, 0.1)' },
  critical: { label: '严重', color: '#991B1B', bgColor: 'rgba(153, 27, 27, 0.1)' },
};

export const USER_ROLE_MAP: Record<UserRole, { label: string; color: string }> = {
  engineer: { label: '工程师', color: '#3B82F6' },
  reviewer: { label: '审核人', color: '#10B981' },
  chief_scientist: { label: '首席科学家', color: '#8B5CF6' },
  admin: { label: '管理员', color: '#F59E0B' },
};

export const TIDAL_TYPES = [
  { value: 'spring', label: '大潮' },
  { value: 'neap', label: '小潮' },
  { value: 'mean', label: '平均潮' },
];

export const PRIORITY_OPTIONS = [
  { value: 'low', label: '低', color: '#9CA3AF' },
  { value: 'medium', label: '中', color: '#3B82F6' },
  { value: 'high', label: '高', color: '#EF4444' },
];

export const GRID_SIZE_OPTIONS = [
  { value: 'coarse', label: '粗网格 (快速计算)' },
  { value: 'medium', label: '中等网格 (平衡)' },
  { value: 'fine', label: '细网格 (高精度)' },
];

export const THEME_COLORS = {
  primary: '#0A2463',
  secondary: '#3E92CC',
  accent: '#17C3B2',
  warning: '#FF9F1C',
  danger: '#E63946',
  success: '#22C55E',
  info: '#3B82F6',
  bgDark: '#0F172A',
  bgDarker: '#0A101F',
  bgLight: '#1E293B',
  bgCard: 'rgba(30, 41, 59, 0.8)',
  border: 'rgba(148, 163, 184, 0.15)',
  textPrimary: '#F1F5F9',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
};

export const SALINITY_COLOR_RANGE = [
  { value: 0, color: '#0C4A6E' },
  { value: 5, color: '#0369A1' },
  { value: 10, color: '#0284C7' },
  { value: 15, color: '#0EA5E9' },
  { value: 20, color: '#38BDF8' },
  { value: 25, color: '#7DD3FC' },
  { value: 30, color: '#BAE6FD' },
  { value: 35, color: '#E0F2FE' },
];

export const SEDIMENT_COLOR_RANGE = [
  { value: -2, color: '#0369A1' },
  { value: -1.5, color: '#0284C7' },
  { value: -1, color: '#0EA5E9' },
  { value: -0.5, color: '#7DD3FC' },
  { value: 0, color: '#E2E8F0' },
  { value: 0.5, color: '#FCD34D' },
  { value: 1, color: '#F97316' },
  { value: 1.5, color: '#EA580C' },
  { value: 2, color: '#DC2626' },
];
