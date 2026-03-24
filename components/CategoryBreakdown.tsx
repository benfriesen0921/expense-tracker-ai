'use client';

import { SummaryStats, Category } from '@/lib/types';
import { CATEGORY_CONFIG, CATEGORIES } from '@/lib/categories';
import { formatCurrency } from '@/lib/utils';

interface Props {
  stats: SummaryStats;
}

export default function CategoryBreakdown({ stats }: Props) {
  const total = stats.totalSpentAll;
  const sorted = CATEGORIES.filter((c) => stats.byCategory[c] > 0).sort(
    (a, b) => stats.byCategory[b] - stats.byCategory[a]
  );

  if (sorted.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex items-center justify-center h-48">
        <p className="text-gray-400 text-sm">No expenses yet</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
      <h2 className="text-base font-semibold text-gray-900 mb-5">Spending by Category</h2>

      {/* Stacked bar */}
      <div className="flex h-4 rounded-full overflow-hidden mb-5 gap-px">
        {sorted.map((cat) => {
          const pct = total > 0 ? (stats.byCategory[cat] / total) * 100 : 0;
          return (
            <div
              key={cat}
              style={{ width: `${pct}%`, backgroundColor: CATEGORY_CONFIG[cat].color }}
              title={`${cat}: ${pct.toFixed(1)}%`}
            />
          );
        })}
      </div>

      <div className="space-y-3">
        {sorted.map((cat) => {
          const amount = stats.byCategory[cat];
          const pct = total > 0 ? (amount / total) * 100 : 0;
          const cfg = CATEGORY_CONFIG[cat];
          return (
            <div key={cat} className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: cfg.color }} />
              <span className="text-sm text-gray-700 flex-1">
                {cfg.icon} {cat}
              </span>
              <span className="text-xs text-gray-400">{pct.toFixed(1)}%</span>
              <span className="text-sm font-semibold text-gray-900 w-20 text-right">
                {formatCurrency(amount)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
