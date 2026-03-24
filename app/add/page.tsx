'use client';

import { useRouter } from 'next/navigation';
import { useExpenses } from '@/hooks/useExpenses';
import ExpenseForm from '@/components/ExpenseForm';
import { ExpenseFormData } from '@/lib/types';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function AddExpensePage() {
  const { addExpense } = useExpenses();
  const router = useRouter();

  function handleSubmit(data: ExpenseFormData) {
    addExpense(data);
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-white rounded-xl border border-transparent hover:border-gray-200 transition-all"
        >
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add Expense</h1>
          <p className="text-sm text-gray-500 mt-0.5">Record a new expense</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <ExpenseForm onSubmit={handleSubmit} submitLabel="Add Expense" />
      </div>

      <p className="text-center text-xs text-gray-400">
        Your expenses are saved locally in your browser.
      </p>
    </div>
  );
}
