import React from 'react';
import { cn } from '../../utils';

export type StatusType =
  | 'active'
  | 'inactive'
  | 'published'
  | 'draft'
  | 'archived'
  | 'completed'
  | 'present'
  | 'absent'
  | 'late'
  | 'urgent'
  | 'important'
  | 'normal'
  | 'pass'
  | 'fail'
  | 'healthy'
  | 'degraded'
  | 'error'
  | 'loading'
  | string;

interface StatusBadgeProps {
  status: StatusType;
  text?: string;
  className?: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  text,
  className,
  size = 'md',
}) => {
  const normalized = (status || '').toLowerCase();

  const getStyle = () => {
    switch (normalized) {
      // Emerald / Positive
      case 'active':
      case 'published':
      case 'completed':
      case 'present':
      case 'pass':
      case 'healthy':
        return {
          bg: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
          dot: 'bg-emerald-500',
          defaultText: normalized.charAt(0).toUpperCase() + normalized.slice(1),
        };

      // Amber / Warning / Mid
      case 'important':
      case 'late':
      case 'degraded':
        return {
          bg: 'bg-amber-50 text-amber-800 border-amber-200/80',
          dot: 'bg-amber-500',
          defaultText: normalized.charAt(0).toUpperCase() + normalized.slice(1),
        };

      // Rose / Danger / Negative
      case 'urgent':
      case 'absent':
      case 'fail':
      case 'error':
        return {
          bg: 'bg-rose-50 text-rose-800 border-rose-200/80',
          dot: 'bg-rose-500',
          defaultText: normalized.charAt(0).toUpperCase() + normalized.slice(1),
        };

      // Slate / Neutral
      case 'draft':
      case 'archived':
      case 'inactive':
      case 'normal':
      default:
        return {
          bg: 'bg-slate-100 text-slate-700 border-slate-200',
          dot: 'bg-slate-400',
          defaultText: normalized.charAt(0).toUpperCase() + normalized.slice(1),
        };
    }
  };

  const style = getStyle();

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-semibold rounded-md border transition-colors',
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]',
        style.bg,
        className
      )}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', style.dot)} />
      <span>{text || style.defaultText}</span>
    </span>
  );
};

export default StatusBadge;
