'use client';

import { useState, useEffect, useCallback } from 'react';
import { Expense, ExpenseFormData } from '@/lib/types';
import { loadExpenses, saveExpenses } from '@/lib/storage';
import { generateId, formatDateForInput } from '@/lib/utils';

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setExpenses(loadExpenses());
    setIsLoaded(true);
  }, []);

  const persist = useCallback((updated: Expense[]) => {
    setExpenses(updated);
    saveExpenses(updated);
  }, []);

  const addExpense = useCallback(
    (data: ExpenseFormData): Expense => {
      const now = new Date().toISOString();
      const expense: Expense = {
        id: generateId(),
        type: data.type,
        amount: parseFloat(data.amount),
        category: data.category,
        description: data.description.trim(),
        date: data.date,
        createdAt: now,
        updatedAt: now,
      };
      persist([expense, ...expenses]);
      return expense;
    },
    [expenses, persist]
  );

  const updateExpense = useCallback(
    (id: string, data: ExpenseFormData): void => {
      const updated = expenses.map((e) =>
        e.id === id
          ? {
              ...e,
              type: data.type,
              amount: parseFloat(data.amount),
              category: data.category,
              description: data.description.trim(),
              date: data.date,
              updatedAt: new Date().toISOString(),
            }
          : e
      );
      persist(updated);
    },
    [expenses, persist]
  );

  const deleteExpense = useCallback(
    (id: string): void => {
      persist(expenses.filter((e) => e.id !== id));
    },
    [expenses, persist]
  );

  const deleteMultiple = useCallback(
    (ids: string[]): void => {
      persist(expenses.filter((e) => !ids.includes(e.id)));
    },
    [expenses, persist]
  );

  return {
    expenses,
    isLoaded,
    addExpense,
    updateExpense,
    deleteExpense,
    deleteMultiple,
  };
}

export function getDefaultFormData(): ExpenseFormData {
  return {
    type: 'expense',
    amount: '',
    category: 'Food',
    description: '',
    date: formatDateForInput(),
  };
}
