import React from 'react';
import { cn } from '../../utils';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  icon?: React.ElementType;
  iconBgClass?: string;
  iconColorClass?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  eyebrow,
  title,
  description,
  icon: Icon,
  iconBgClass = 'bg-teal-50 text-teal-700 border border-teal-200/70',
  iconColorClass = 'text-teal-700',
  badge,
  actions,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1',
        className
      )}
    >
      <div className="space-y-1">
        {eyebrow && (
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 font-mono">
              {eyebrow}
            </span>
          </div>
        )}

        <div className="flex items-center gap-3">
          {Icon && (
            <div
              className={cn(
                'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm',
                iconBgClass
              )}
            >
              <Icon className={cn('w-5 h-5', iconColorClass)} />
            </div>
          )}
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {title}
            </h1>
            {badge}
          </div>
        </div>

        {description && (
          <p className="text-xs sm:text-sm text-slate-500 max-w-3xl leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-2.5 flex-wrap shrink-0 self-start sm:self-center">
          {actions}
        </div>
      )}
    </div>
  );
};

export default PageHeader;
