'use client';

import { Expense } from '@/lib/types';
import { formatCurrency, getLast6Months } from '@/lib/utils';
import { parseISO } from 'date-fns';

interface Props {
  expenses: Expense[];
}

export default function SpendingChart({ expenses }: Props) {
  const months = getLast6Months();

  const monthlyTotals = months.map(({ year, month }) => {
    const total = expenses
      .filter((e) => {
        const d = parseISO(e.date);
        return d.getFullYear() === year && d.getMonth() === month;
      })
      .reduce((sum, e) => sum + e.amount, 0);
    return total;
  });

  const maxVal = Math.max(...monthlyTotals, 1);
  const chartHeight = 160;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
      <h2 className="text-base font-semibold text-gray-900 mb-6">Monthly Spending (Last 6 Months)</h2>
      <div className="flex items-end gap-3 h-44">
        {months.map(({ label }, i) => {
          const val = monthlyTotals[i];
          const heightPx = maxVal > 0 ? (val / maxVal) * chartHeight : 0;
          const isCurrentMonth = i === months.length - 1;

          return (
            <div key={label} className="flex-1 flex flex-col items-center gap-2">
              <span className="text-[10px] text-gray-500 font-medium">
                {val > 0 ? formatCurrency(val).replace('$', '$') : ''}
              </span>
              <div className="w-full flex items-end justify-center" style={{ height: `${chartHeight}px` }}>
                <div
                  className={`w-full rounded-t-lg transition-all duration-500 ${
                    isCurrentMonth ? 'bg-indigo-500' : 'bg-indigo-200'
                  }`}
                  style={{ height: `${heightPx}px`, minHeight: val > 0 ? '4px' : '0' }}
                  title={`${label}: ${formatCurrency(val)}`}
                />
              </div>
              <span className={`text-xs font-medium ${isCurrentMonth ? 'text-indigo-600' : 'text-gray-500'}`}>
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
