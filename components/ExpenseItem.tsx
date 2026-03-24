'use client';

import { useState } from 'react';
import { Expense, ExpenseFormData } from '@/lib/types';
import { CATEGORY_CONFIG } from '@/lib/categories';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Pencil, Trash2, X, Check, TrendingUp } from 'lucide-react';
import ExpenseForm from './ExpenseForm';

interface Props {
  expense: Expense;
  selected: boolean;
  onSelect: (id: string) => void;
  onUpdate: (id: string, data: ExpenseFormData) => void;
  onDelete: (id: string) => void;
}

export default function ExpenseItem({ expense, selected, onSelect, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isDeposit = expense.type === 'deposit';
  const cfg = CATEGORY_CONFIG[expense.category];

  const initialData: ExpenseFormData = {
    type: expense.type,
    amount: expense.amount.toString(),
    category: expense.category,
    description: expense.description,
    date: expense.date,
  };

  function handleUpdate(data: ExpenseFormData) {
    onUpdate(expense.id, data);
    setEditing(false);
  }

  if (editing) {
    return (
      <div className={`border rounded-2xl p-4 sm:p-5 ${isDeposit ? 'bg-emerald-50 border-emerald-200' : 'bg-indigo-50 border-indigo-200'}`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className={`text-sm font-semibold ${isDeposit ? 'text-emerald-800' : 'text-indigo-800'}`}>
            Edit {isDeposit ? 'Deposit' : 'Expense'}
          </h3>
          <button
            onClick={() => setEditing(false)}
            className={`p-1 ${isDeposit ? 'text-emerald-500 hover:text-emerald-700' : 'text-indigo-500 hover:text-indigo-700'}`}
          >
            <X size={16} />
          </button>
        </div>
        <ExpenseForm initialData={initialData} onSubmit={handleUpdate} submitLabel="Save Changes" isEdit />
      </div>
    );
  }

  return (
    <div
      className={`bg-white border rounded-2xl p-4 sm:p-5 transition-all hover:shadow-md group ${
        selected
          ? isDeposit ? 'border-emerald-400 bg-emerald-50' : 'border-indigo-400 bg-indigo-50'
          : isDeposit ? 'border-emerald-100' : 'border-gray-200'
      }`}
    >
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Checkbox */}
        <input
          type="checkbox"
          checked={selected}
          onChange={() => onSelect(expense.id)}
          className="w-4 h-4 rounded text-indigo-600 border-gray-300 cursor-pointer flex-shrink-0"
        />

        {/* Icon */}
        {isDeposit ? (
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
            <TrendingUp size={18} className="text-emerald-600" />
          </div>
        ) : (
          <div className={`w-10 h-10 rounded-xl ${cfg.bgColor} flex items-center justify-center text-lg flex-shrink-0`}>
            {cfg.icon}
          </div>
        )}

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate">{expense.description}</p>
          <div className="flex items-center gap-2 mt-0.5">
            {isDeposit ? (
              <span className="text-xs font-medium px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-700">
                Deposit
              </span>
            ) : (
              <span className={`text-xs font-medium px-1.5 py-0.5 rounded-md ${cfg.bgColor} ${cfg.textColor}`}>
                {expense.category}
              </span>
            )}
            <span className="text-xs text-gray-400">{formatDate(expense.date)}</span>
          </div>
        </div>

        {/* Amount */}
        <p className={`text-base font-bold flex-shrink-0 ${isDeposit ? 'text-emerald-600' : 'text-gray-900'}`}>
          {isDeposit ? '+' : ''}{formatCurrency(expense.amount)}
        </p>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button
            onClick={() => setEditing(true)}
            className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
            title="Edit"
          >
            <Pencil size={14} />
          </button>

          {confirmDelete ? (
            <div className="flex items-center gap-1">
              <button
                onClick={() => onDelete(expense.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Confirm delete"
              >
                <Check size={14} />
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors"
                title="Cancel"
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
