'use client';

import Link from 'next/link';
import { Expense } from '@/lib/types';
import { CATEGORY_CONFIG } from '@/lib/categories';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ArrowRight } from 'lucide-react';

interface Props {
  expenses: Expense[];
}

export default function RecentExpenses({ expenses }: Props) {
  const recent = [...expenses].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-base font-semibold text-gray-900">Recent Expenses</h2>
        <Link
          href="/expenses"
          className="text-indigo-600 text-sm font-medium flex items-center gap-1 hover:text-indigo-700 transition-colors"
        >
          View all <ArrowRight size={14} />
        </Link>
      </div>

      {recent.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-400 text-sm">No expenses yet.</p>
          <Link href="/add" className="text-indigo-600 text-sm font-medium mt-2 inline-block hover:underline">
            Add your first expense
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {recent.map((expense) => {
            const cfg = CATEGORY_CONFIG[expense.category];
            return (
              <div key={expense.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                <div className={`w-9 h-9 rounded-xl ${cfg.bgColor} flex items-center justify-center text-base flex-shrink-0`}>
                  {cfg.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{expense.description}</p>
                  <p className="text-xs text-gray-400">{formatDate(expense.date)}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-semibold text-gray-900">{formatCurrency(expense.amount)}</p>
                  <span className={`text-xs font-medium ${cfg.textColor}`}>{expense.category}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
