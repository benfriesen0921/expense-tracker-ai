'use client';

import { FilterState } from '@/lib/types';
import { CATEGORIES } from '@/lib/categories';
import { Search, SlidersHorizontal, X } from 'lucide-react';

interface Props {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  resultCount: number;
  totalCount: number;
}

export default function ExpenseFilters({ filters, onChange, resultCount, totalCount }: Props) {
  function update(partial: Partial<FilterState>) {
    onChange({ ...filters, ...partial });
  }

  function clearAll() {
    onChange({
      search: '',
      category: 'All',
      dateFrom: '',
      dateTo: '',
      sortBy: 'date',
      sortOrder: 'desc',
    });
  }

  const isFiltered =
    filters.search || filters.category !== 'All' || filters.dateFrom || filters.dateTo;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-3">
      {/* Search & count */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search expenses..."
            value={filters.search}
            onChange={(e) => update({ search: e.target.value })}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 hover:border-gray-400 transition"
          />
          {filters.search && (
            <button
              onClick={() => update({ search: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <span className="text-sm text-gray-500 whitespace-nowrap">
          {resultCount} / {totalCount}
        </span>
      </div>

      {/* Category filter */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {(['All', ...CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => update({ category: cat })}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              filters.category === cat
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Date range & sort */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <SlidersHorizontal size={14} className="text-gray-400 flex-shrink-0" />
          <input
            type="date"
            value={filters.dateFrom}
            onChange={(e) => update({ dateFrom: e.target.value })}
            className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-gray-300 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 hover:border-gray-400 transition"
            title="From date"
          />
          <span className="text-gray-400 text-xs flex-shrink-0">to</span>
          <input
            type="date"
            value={filters.dateTo}
            onChange={(e) => update({ dateTo: e.target.value })}
            className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-gray-300 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 hover:border-gray-400 transition"
            title="To date"
          />
        </div>

        <select
          value={`${filters.sortBy}-${filters.sortOrder}`}
          onChange={(e) => {
            const [sortBy, sortOrder] = e.target.value.split('-') as [FilterState['sortBy'], FilterState['sortOrder']];
            update({ sortBy, sortOrder });
          }}
          className="px-3 py-2 rounded-xl border border-gray-300 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 hover:border-gray-400 transition bg-white"
        >
          <option value="date-desc">Newest first</option>
          <option value="date-asc">Oldest first</option>
          <option value="amount-desc">Highest amount</option>
          <option value="amount-asc">Lowest amount</option>
          <option value="category-asc">Category A-Z</option>
        </select>

        {isFiltered && (
          <button
            onClick={clearAll}
            className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs text-red-500 hover:bg-red-50 border border-red-200 transition-colors"
          >
            <X size={12} /> Clear
          </button>
        )}
      </div>
    </div>
  );
}
