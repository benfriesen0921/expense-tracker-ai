'use client';

import { useMemo } from 'react';
import { useExpenses } from '@/hooks/useExpenses';
import { computeStats } from '@/lib/utils';
import AnalyticsCharts from '@/components/AnalyticsCharts';
import CategoryBreakdown from '@/components/CategoryBreakdown';
import { formatCurrency } from '@/lib/utils';
import { CATEGORIES, CATEGORY_CONFIG } from '@/lib/categories';
import Link from 'next/link';
import { PlusCircle } from 'lucide-react';

export default function AnalyticsPage() {
  const { expenses, isLoaded } = useExpenses();
  const stats = useMemo(() => computeStats(expenses), [expenses]);

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-sm text-gray-500 mt-0.5">Visual spending insights</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center shadow-sm">
          <div className="text-5xl mb-4">📊</div>
          <h2 className="text-lg font-semibold text-gray-900 mb-2">No data yet</h2>
          <p className="text-gray-500 text-sm mb-5">Add some expenses to see your spending analytics.</p>
          <Link
            href="/add"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors"
          >
            <PlusCircle size={16} /> Add Expense
          </Link>
        </div>
      </div>
    );
  }

  const topCategory = CATEGORIES.reduce(
    (top, cat) => (stats.byCategory[cat] > stats.byCategory[top] ? cat : top),
    CATEGORIES[0]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-sm text-gray-500 mt-0.5">Visual spending insights</p>
      </div>

      {/* Quick stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Top Category', value: topCategory, sub: formatCurrency(stats.byCategory[topCategory]), icon: CATEGORY_CONFIG[topCategory].icon },
          { label: 'Total Expenses', value: stats.expenseCount.toString(), sub: 'All time', icon: '🧾' },
          { label: 'Avg per Expense', value: formatCurrency(stats.avgPerExpense), sub: 'All time', icon: '📊' },
          { label: 'Net This Month', value: formatCurrency(Math.abs(stats.netThisMonth)), sub: (stats.netThisMonth >= 0 ? 'Surplus' : 'Deficit') + ' vs ' + formatCurrency(Math.abs(stats.netLastMonth)) + ' last month', icon: '📅' },
        ].map(({ label, value, sub, icon }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm text-center">
            <div className="text-2xl mb-1">{icon}</div>
            <p className="text-base font-bold text-gray-900">{value}</p>
            <p className="text-xs font-medium text-gray-500">{label}</p>
            <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      <CategoryBreakdown stats={stats} />
      <AnalyticsCharts expenses={expenses} />
    </div>
  );
}
