'use client';

import { useState } from 'react';
import { ExpenseFormData, EntryType } from '@/lib/types';
import { CATEGORIES, CATEGORY_CONFIG } from '@/lib/categories';
import { formatDateForInput } from '@/lib/utils';
import { Loader2, CheckCircle2, TrendingDown, TrendingUp } from 'lucide-react';

interface ValidationErrors {
  amount?: string;
  description?: string;
  date?: string;
}

interface Props {
  initialData?: ExpenseFormData;
  onSubmit: (data: ExpenseFormData) => void | Promise<void>;
  submitLabel?: string;
  isEdit?: boolean;
}

function validate(data: ExpenseFormData): ValidationErrors {
  const errors: ValidationErrors = {};
  const amount = parseFloat(data.amount);
  if (!data.amount || isNaN(amount) || amount <= 0) {
    errors.amount = 'Please enter a valid amount greater than 0';
  } else if (amount > 1_000_000) {
    errors.amount = 'Amount is too large';
  }
  if (!data.description.trim()) {
    errors.description = 'Description is required';
  } else if (data.description.trim().length < 2) {
    errors.description = 'Description must be at least 2 characters';
  }
  if (!data.date) {
    errors.date = 'Date is required';
  }
  return errors;
}

const defaultData: ExpenseFormData = {
  type: 'expense',
  amount: '',
  category: 'Food',
  description: '',
  date: formatDateForInput(),
};

export default function ExpenseForm({ initialData, onSubmit, submitLabel, isEdit = false }: Props) {
  const [form, setForm] = useState<ExpenseFormData>(initialData ?? defaultData);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const isDeposit = form.type === 'deposit';
  const accentClass = isDeposit ? 'focus:ring-emerald-500' : 'focus:ring-indigo-500';

  function handleChange(field: keyof ExpenseFormData, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (touched[field]) {
      const newErrors = validate({ ...form, [field]: value });
      setErrors((prev) => ({ ...prev, [field]: newErrors[field as keyof ValidationErrors] }));
    }
  }

  function handleTypeToggle(type: EntryType) {
    setForm((prev) => ({ ...prev, type }));
  }

  function handleBlur(field: string) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const newErrors = validate(form);
    setErrors((prev) => ({ ...prev, [field]: newErrors[field as keyof ValidationErrors] }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ amount: true, description: true, date: true });
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      await onSubmit(form);
      setSuccess(true);
      if (!isEdit) {
        setForm(defaultData);
        setTouched({});
        setErrors({});
      }
      setTimeout(() => setSuccess(false), 2500);
    } finally {
      setLoading(false);
    }
  }

  const resolvedSubmitLabel =
    submitLabel ?? (isDeposit ? 'Add Deposit' : 'Add Expense');

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Type toggle */}
      <div className="flex rounded-xl border border-gray-200 p-1 gap-1 bg-gray-50">
        {(['expense', 'deposit'] as EntryType[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => handleTypeToggle(t)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              form.type === t
                ? t === 'deposit'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'bg-indigo-600 text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t === 'expense' ? <TrendingDown size={15} /> : <TrendingUp size={15} />}
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Amount */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Amount</label>
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 font-medium">$</span>
          <input
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={form.amount}
            onChange={(e) => handleChange('amount', e.target.value)}
            onBlur={() => handleBlur('amount')}
            className={`w-full pl-8 pr-4 py-3 rounded-xl border text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 ${accentClass} transition ${
              errors.amount ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-white hover:border-gray-400'
            }`}
          />
        </div>
        {errors.amount && <p className="text-xs text-red-500 mt-1.5">{errors.amount}</p>}
      </div>

      {/* Category — only for expenses */}
      {!isDeposit && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label>
          <div className="grid grid-cols-3 gap-2">
            {CATEGORIES.map((cat) => {
              const cfg = CATEGORY_CONFIG[cat];
              const selected = form.category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleChange('category', cat)}
                  className={`flex flex-col items-center gap-1 py-3 px-2 rounded-xl border-2 text-xs font-medium transition-all ${
                    selected
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <span className="text-xl">{cfg.icon}</span>
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
        <input
          type="text"
          placeholder={isDeposit ? 'e.g. Paycheck, freelance payment…' : 'What did you spend on?'}
          value={form.description}
          onChange={(e) => handleChange('description', e.target.value)}
          onBlur={() => handleBlur('description')}
          maxLength={200}
          className={`w-full px-4 py-3 rounded-xl border text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 ${accentClass} transition ${
            errors.description ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-white hover:border-gray-400'
          }`}
        />
        {errors.description && <p className="text-xs text-red-500 mt-1.5">{errors.description}</p>}
      </div>

      {/* Date */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Date</label>
        <input
          type="date"
          value={form.date}
          max={formatDateForInput()}
          onChange={(e) => handleChange('date', e.target.value)}
          onBlur={() => handleBlur('date')}
          className={`w-full px-4 py-3 rounded-xl border text-gray-900 focus:outline-none focus:ring-2 ${accentClass} transition ${
            errors.date ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-white hover:border-gray-400'
          }`}
        />
        {errors.date && <p className="text-xs text-red-500 mt-1.5">{errors.date}</p>}
      </div>

      <button
        type="submit"
        disabled={loading || success}
        className={`w-full py-3.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
          success
            ? 'bg-green-500 text-white'
            : isDeposit
            ? 'bg-emerald-500 hover:bg-emerald-600 text-white disabled:opacity-70'
            : 'bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-70'
        }`}
      >
        {loading ? (
          <><Loader2 size={16} className="animate-spin" /> Saving...</>
        ) : success ? (
          <><CheckCircle2 size={16} /> {isEdit ? 'Updated!' : isDeposit ? 'Deposit Added!' : 'Expense Added!'}</>
        ) : (
          resolvedSubmitLabel
        )}
      </button>
    </form>
  );
}
