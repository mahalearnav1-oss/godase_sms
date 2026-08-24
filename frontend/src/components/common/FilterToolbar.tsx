import React from 'react';
import { Search, X, Filter } from 'lucide-react';
import { cn } from '../../utils';

interface FilterToolbarProps {
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  filters?: React.ReactNode;
  activeFilterCount?: number;
  onClearFilters?: () => void;
  totalResults?: number;
  className?: string;
}

export const FilterToolbar: React.FC<FilterToolbarProps> = ({
  searchValue = '',
  onSearchChange,
  searchPlaceholder = 'Search records...',
  filters,
  activeFilterCount = 0,
  onClearFilters,
  totalResults,
  className,
}) => {
  return (
    <div
      className={cn(
        'bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm space-y-3',
        className
      )}
    >
      <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
        {/* Primary Search Bar */}
        {onSearchChange && (
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full text-xs pl-9 pr-8 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-all"
            />
            {searchValue && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 rounded"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Secondary Filter Dropdowns */}
        {filters && (
          <div className="flex flex-wrap items-center gap-2">
            {filters}
          </div>
        )}

        {/* Clear Filters CTA */}
        {activeFilterCount > 0 && onClearFilters && (
          <button
            onClick={onClearFilters}
            className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-slate-200 hover:border-rose-200 transition-colors shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            <span>Reset ({activeFilterCount})</span>
          </button>
        )}
      </div>

      {/* Meta indicator bar if filters are active */}
      {typeof totalResults === 'number' && (
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-500">
          <div className="flex items-center gap-1.5 font-medium">
            <Filter className="w-3 h-3 text-slate-400" />
            <span>
              Showing <strong className="text-slate-800">{totalResults}</strong> result{totalResults !== 1 ? 's' : ''}
            </span>
          </div>
          {activeFilterCount > 0 && (
            <span className="text-teal-700 font-semibold">
              {activeFilterCount} active filter{activeFilterCount > 1 ? 's' : ''} applied
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default FilterToolbar;
