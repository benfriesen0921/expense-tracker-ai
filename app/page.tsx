'use client';

import { useMemo, useState } from 'react';
import { useExpenses } from '@/hooks/useExpenses';
import { computeStats } from '@/lib/utils';
import { generateSeedData } from '@/lib/seedData';
import { saveExpenses } from '@/lib/storage';
import SummaryCards from '@/components/SummaryCards';
import SpendingChart from '@/components/SpendingChart';
import CategoryBreakdown from '@/components/CategoryBreakdown';
import RecentExpenses from '@/components/RecentExpenses';
import ExportModal from '@/components/ExportModal';
import Link from 'next/link';
import { PlusCircle, Sparkles, FileDown } from 'lucide-react';

export default function DashboardPage() {
  const { expenses, isLoaded } = useExpenses();
  const stats = useMemo(() => computeStats(expenses), [expenses]);
  const [showExport, setShowExport] = useState(false);

  function loadSampleData() {
    const seed = generateSeedData();
    saveExpenses(seed);
    window.location.reload();
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Your financial overview</p>
        </div>
        <div className="flex items-center gap-2">
          {expenses.length > 0 && (
            <button
              onClick={() => setShowExport(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm"
            >
              <FileDown size={16} /> Export Data
            </button>
          )}
          <Link
            href="/add"
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <PlusCircle size={16} /> Add Expense
          </Link>
        </div>
      </div>

      {/* Empty state */}
      {expenses.length === 0 && (
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 rounded-2xl p-8 text-center">
          <div className="text-5xl mb-3">💰</div>
          <h2 className="text-lg font-semibold text-gray-900 mb-1">Welcome to ExpenseAI!</h2>
          <p className="text-gray-500 text-sm mb-5">
            Start tracking your expenses to see insights and analytics here.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/add"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors"
            >
              <PlusCircle size={16} /> Add Your First Expense
            </Link>
            <button
              onClick={loadSampleData}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white text-indigo-600 border border-indigo-200 rounded-xl text-sm font-semibold hover:bg-indigo-50 transition-colors"
            >
              <Sparkles size={16} /> Load Sample Data
            </button>
          </div>
        </div>
      )}

      <SummaryCards stats={stats} />

      {expenses.length > 0 && (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
            <div className="xl:col-span-3">
              <SpendingChart expenses={expenses} />
            </div>
            <div className="xl:col-span-2">
              <CategoryBreakdown stats={stats} />
            </div>
          </div>

          <RecentExpenses expenses={expenses} />
        </>
      )}

      {showExport && (
        <ExportModal expenses={expenses} onClose={() => setShowExport(false)} />
      )}
    </div>
  );
}
