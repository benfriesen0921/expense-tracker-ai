'use client';

import { useExpenses } from '@/hooks/useExpenses';
import ExpenseList from '@/components/ExpenseList';
import Link from 'next/link';
import { PlusCircle } from 'lucide-react';

export default function ExpensesPage() {
  const { expenses, isLoaded, updateExpense, deleteExpense, deleteMultiple } = useExpenses();

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Expenses</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {expenses.length} total expense{expenses.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Link
          href="/add"
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <PlusCircle size={16} /> Add New
        </Link>
      </div>

      <ExpenseList
        expenses={expenses}
        onUpdate={updateExpense}
        onDelete={deleteExpense}
        onDeleteMultiple={deleteMultiple}
      />
    </div>
  );
}
