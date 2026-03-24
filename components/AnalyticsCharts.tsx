'use client';

import { Expense, Category } from '@/lib/types';
import { CATEGORIES, CATEGORY_CONFIG } from '@/lib/categories';
import { formatCurrency, getLast6Months } from '@/lib/utils';
import { parseISO, format } from 'date-fns';

interface Props {
  expenses: Expense[];
}

export default function AnalyticsCharts({ expenses }: Props) {
  const months = getLast6Months();

  // Monthly breakdown per category (stacked)
  const monthlyByCategory = months.map(({ year, month, label }) => {
    const monthExpenses = expenses.filter((e) => {
      const d = parseISO(e.date);
      return d.getFullYear() === year && d.getMonth() === month;
    });
    const total = monthExpenses.reduce((s, e) => s + e.amount, 0);
    const breakdown = CATEGORIES.reduce(
      (acc, cat) => {
        acc[cat] = monthExpenses.filter((e) => e.category === cat).reduce((s, e) => s + e.amount, 0);
        return acc;
      },
      {} as Record<Category, number>
    );
    return { label, total, breakdown };
  });

  const maxMonthly = Math.max(...monthlyByCategory.map((m) => m.total), 1);
  const chartHeight = 180;

  // Day-of-week analysis
  const byDow = Array(7).fill(0);
  const dowLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  expenses.forEach((e) => {
    byDow[parseISO(e.date).getDay()] += e.amount;
  });
  const maxDow = Math.max(...byDow, 1);

  // Top 5 largest individual expenses
  const top5 = [...expenses].sort((a, b) => b.amount - a.amount).slice(0, 5);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Stacked monthly bar chart */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm lg:col-span-2">
        <h2 className="text-base font-semibold text-gray-900 mb-6">
          Monthly Spending by Category (Last 6 Months)
        </h2>
        <div className="flex items-end gap-4" style={{ height: `${chartHeight + 40}px` }}>
          {monthlyByCategory.map(({ label, total, breakdown }, i) => {
            const heightPx = (total / maxMonthly) * chartHeight;
            const isCurrentMonth = i === monthlyByCategory.length - 1;

            return (
              <div key={label} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-xs text-gray-500 h-5 text-center leading-5">
                  {total > 0 ? formatCurrency(total) : ''}
                </span>
                <div
                  className="w-full flex flex-col-reverse rounded-t-lg overflow-hidden"
                  style={{ height: `${heightPx || 2}px` }}
                  title={`${label}: ${formatCurrency(total)}`}
                >
                  {CATEGORIES.filter((c) => breakdown[c] > 0).map((cat) => (
                    <div
                      key={cat}
                      style={{
                        height: `${(breakdown[cat] / total) * 100}%`,
                        backgroundColor: CATEGORY_CONFIG[cat].color,
                      }}
                      title={`${cat}: ${formatCurrency(breakdown[cat])}`}
                    />
                  ))}
                </div>
                <span
                  className={`text-xs font-medium mt-1 ${
                    isCurrentMonth ? 'text-indigo-600' : 'text-gray-500'
                  }`}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>
        {/* Legend */}
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-4 pt-4 border-t border-gray-100">
          {CATEGORIES.map((cat) => (
            <div key={cat} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: CATEGORY_CONFIG[cat].color }} />
              <span className="text-xs text-gray-500">{cat}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Day of week */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <h2 className="text-base font-semibold text-gray-900 mb-5">Spending by Day of Week</h2>
        <div className="flex items-end gap-2 h-32">
          {byDow.map((val, i) => {
            const heightPct = (val / maxDow) * 100;
            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full flex items-end justify-center h-24">
                  <div
                    className="w-full rounded-t-md bg-indigo-400 transition-all"
                    style={{ height: `${heightPct}%`, minHeight: val > 0 ? '3px' : '0' }}
                    title={`${dowLabels[i]}: ${formatCurrency(val)}`}
                  />
                </div>
                <span className="text-xs text-gray-500">{dowLabels[i]}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top 5 expenses */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <h2 className="text-base font-semibold text-gray-900 mb-5">Top 5 Largest Expenses</h2>
        {top5.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-8">No expenses yet</p>
        ) : (
          <div className="space-y-3">
            {top5.map((expense, i) => {
              const cfg = CATEGORY_CONFIG[expense.category];
              return (
                <div key={expense.id} className="flex items-center gap-3">
                  <span className="w-5 text-xs font-bold text-gray-400">#{i + 1}</span>
                  <div className={`w-8 h-8 rounded-lg ${cfg.bgColor} flex items-center justify-center text-sm`}>
                    {cfg.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{expense.description}</p>
                    <p className="text-xs text-gray-400">{format(parseISO(expense.date), 'MMM d, yyyy')}</p>
                  </div>
                  <span className="text-sm font-bold text-gray-900">{formatCurrency(expense.amount)}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
