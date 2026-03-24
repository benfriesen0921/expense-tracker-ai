import { format, parseISO, startOfMonth, endOfMonth, startOfYear, isWithinInterval } from 'date-fns';
import { Expense, SummaryStats, Category } from './types';
import { CATEGORIES } from './categories';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  return format(parseISO(dateStr), 'MMM d, yyyy');
}

export function formatDateForInput(date: Date = new Date()): string {
  return format(date, 'yyyy-MM-dd');
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function signedAmount(e: Expense): number {
  return e.type === 'deposit' ? e.amount : -e.amount;
}

export function computeStats(expenses: Expense[]): SummaryStats {
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const lastMonthStart = startOfMonth(new Date(now.getFullYear(), now.getMonth() - 1));
  const lastMonthEnd = endOfMonth(new Date(now.getFullYear(), now.getMonth() - 1));
  const yearStart = startOfYear(now);

  const onlyExpenses = expenses.filter((e) => e.type === 'expense');
  const onlyDeposits = expenses.filter((e) => e.type === 'deposit');

  const totalSpentAll = onlyExpenses.reduce((sum, e) => sum + e.amount, 0);
  const totalDepositsAll = onlyDeposits.reduce((sum, e) => sum + e.amount, 0);
  const netAll = totalDepositsAll - totalSpentAll;

  function netForRange(start: Date, end: Date): number {
    return expenses
      .filter((e) => isWithinInterval(parseISO(e.date), { start, end }))
      .reduce((sum, e) => sum + signedAmount(e), 0);
  }

  const netThisMonth = netForRange(monthStart, monthEnd);
  const netLastMonth = netForRange(lastMonthStart, lastMonthEnd);
  const netThisYear = netForRange(yearStart, now);

  const byCategory = CATEGORIES.reduce(
    (acc, cat) => {
      // category breakdown shows only expense amounts
      acc[cat] = onlyExpenses
        .filter((e) => e.category === cat)
        .reduce((sum, e) => sum + e.amount, 0);
      return acc;
    },
    {} as Record<Category, number>
  );

  return {
    netAll,
    netThisMonth,
    netLastMonth,
    netThisYear,
    totalSpentAll,
    totalDepositsAll,
    byCategory,
    expenseCount: onlyExpenses.length,
    depositCount: onlyDeposits.length,
    avgPerExpense: onlyExpenses.length > 0 ? totalSpentAll / onlyExpenses.length : 0,
  };
}

export function exportToCSV(expenses: Expense[]): void {
  const headers = ['Date', 'Type', 'Description', 'Category', 'Amount'];
  const rows = expenses.map((e) => [
    formatDate(e.date),
    e.type,
    `"${e.description.replace(/"/g, '""')}"`,
    e.category,
    (e.type === 'deposit' ? e.amount : -e.amount).toFixed(2),
  ]);

  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `expenses-${format(new Date(), 'yyyy-MM-dd')}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function getLast6Months(): { label: string; year: number; month: number }[] {
  const result = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    result.push({
      label: format(d, 'MMM'),
      year: d.getFullYear(),
      month: d.getMonth(),
    });
  }
  return result;
}
