import { TASK_STATUS_MAP } from '@/constants';
import type { TaskStatus } from '@/types';
import { cn } from '@/utils';

interface StatusBadgeProps {
  status: TaskStatus;
  size?: 'sm' | 'md';
}

export default function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const statusInfo = TASK_STATUS_MAP[status];
  
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'
      )}
      style={{
        color: statusInfo.color,
        backgroundColor: statusInfo.bgColor,
        boxShadow: `0 0 10px ${statusInfo.color}20`,
      }}
    >
      <span 
        className="w-1.5 h-1.5 rounded-full animate-pulse" 
        style={{ backgroundColor: statusInfo.color }}
      />
      {statusInfo.label}
    </span>
  );
}
