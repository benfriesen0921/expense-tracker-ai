export type Category =
  | 'Food'
  | 'Transportation'
  | 'Entertainment'
  | 'Shopping'
  | 'Bills'
  | 'Other';

export type EntryType = 'expense' | 'deposit';

export interface Expense {
  id: string;
  type: EntryType;
  amount: number;
  category: Category;
  description: string;
  date: string; // ISO date string YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseFormData {
  type: EntryType;
  amount: string;
  category: Category;
  description: string;
  date: string;
}

export interface FilterState {
  search: string;
  category: Category | 'All';
  dateFrom: string;
  dateTo: string;
  sortBy: 'date' | 'amount' | 'category';
  sortOrder: 'asc' | 'desc';
}

export interface SummaryStats {
  netAll: number;
  netThisMonth: number;
  netLastMonth: number;
  netThisYear: number;
  totalSpentAll: number;
  totalDepositsAll: number;
  byCategory: Record<Category, number>;
  expenseCount: number;
  depositCount: number;
  avgPerExpense: number;
}
