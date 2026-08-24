import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '../../utils';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  subtitle?: string;
  colorClass?: string;
  iconBgClass?: string;
  isLoading?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  subtitle,
  colorClass = 'text-teal-700',
  iconBgClass = 'bg-teal-50 border-teal-200/80',
  isLoading = false,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono">
          {title}
        </span>
        <div
          className={cn(
            'w-9 h-9 rounded-lg flex items-center justify-center border shadow-sm',
            iconBgClass,
            colorClass
          )}
        >
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="space-y-0.5">
        {isLoading ? (
          <div className="h-8 w-20 bg-slate-100 animate-pulse rounded-lg" />
        ) : (
          <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight font-mono">
            {value}
          </div>
        )}
        {subtitle && (
          <p className="text-[11px] text-slate-500 font-medium">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};

export default StatCard;
