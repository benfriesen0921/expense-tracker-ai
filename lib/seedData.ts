import { Expense } from './types';
import { generateId } from './utils';
import { format, subDays, subMonths } from 'date-fns';

function d(daysAgo: number): string {
  return format(subDays(new Date(), daysAgo), 'yyyy-MM-dd');
}

export function generateSeedData(): Expense[] {
  const now = new Date().toISOString();
  const items: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>[] = [
    // Deposits
    { type: 'deposit', amount: 3200.00, category: 'Other', description: 'Monthly salary', date: d(1) },
    { type: 'deposit', amount: 3200.00, category: 'Other', description: 'Monthly salary', date: d(32) },
    { type: 'deposit', amount: 3200.00, category: 'Other', description: 'Monthly salary', date: d(62) },
    { type: 'deposit', amount: 500.00, category: 'Other', description: 'Freelance project payment', date: d(45) },
    // This month
    { type: 'expense', amount: 85.50, category: 'Food', description: 'Weekly groceries - Whole Foods', date: d(1) },
    { type: 'expense', amount: 12.99, category: 'Food', description: 'Coffee & pastry - Blue Bottle', date: d(2) },
    { type: 'expense', amount: 45.00, category: 'Transportation', description: 'Monthly bus pass', date: d(3) },
    { type: 'expense', amount: 199.99, category: 'Shopping', description: 'Winter jacket - Nordstrom', date: d(5) },
    { type: 'expense', amount: 14.99, category: 'Entertainment', description: 'Netflix subscription', date: d(6) },
    { type: 'expense', amount: 92.30, category: 'Food', description: 'Dinner with friends - Olive Garden', date: d(8) },
    { type: 'expense', amount: 350.00, category: 'Bills', description: 'Electricity bill - March', date: d(10) },
    { type: 'expense', amount: 9.99, category: 'Entertainment', description: 'Spotify subscription', date: d(11) },
    { type: 'expense', amount: 28.00, category: 'Transportation', description: 'Uber rides this week', date: d(12) },
    { type: 'expense', amount: 64.50, category: 'Food', description: 'Grocery run - Trader Joes', date: d(14) },
    // Last month
    { type: 'expense', amount: 1200.00, category: 'Bills', description: 'Rent - February', date: d(35) },
    { type: 'expense', amount: 78.40, category: 'Food', description: 'Weekly groceries', date: d(36) },
    { type: 'expense', amount: 55.00, category: 'Entertainment', description: 'Cinema tickets x4', date: d(38) },
    { type: 'expense', amount: 320.00, category: 'Shopping', description: 'New shoes - Nike', date: d(40) },
    { type: 'expense', amount: 45.00, category: 'Transportation', description: 'Monthly bus pass', date: d(42) },
    { type: 'expense', amount: 18.50, category: 'Food', description: 'Lunch takeout', date: d(45) },
    { type: 'expense', amount: 89.00, category: 'Bills', description: 'Internet bill', date: d(48) },
    { type: 'expense', amount: 34.99, category: 'Other', description: 'Haircut', date: d(50) },
    // 2 months ago
    { type: 'expense', amount: 1200.00, category: 'Bills', description: 'Rent - January', date: d(65) },
    { type: 'expense', amount: 67.20, category: 'Food', description: 'Groceries', date: d(66) },
    { type: 'expense', amount: 125.00, category: 'Entertainment', description: 'Concert tickets', date: d(68) },
    { type: 'expense', amount: 48.00, category: 'Transportation', description: 'Gas', date: d(70) },
    { type: 'expense', amount: 250.00, category: 'Shopping', description: 'Electronics - Amazon', date: d(72) },
    // 3 months ago
    { type: 'expense', amount: 1200.00, category: 'Bills', description: 'Rent - December', date: d(95) },
    { type: 'expense', amount: 450.00, category: 'Shopping', description: 'Holiday gifts', date: d(97) },
    { type: 'expense', amount: 76.80, category: 'Food', description: 'Holiday dinner groceries', date: d(100) },
    { type: 'expense', amount: 89.00, category: 'Bills', description: 'Internet bill', date: d(103) },
    // 4 months ago
    { type: 'expense', amount: 1200.00, category: 'Bills', description: 'Rent - November', date: d(125) },
    { type: 'expense', amount: 35.00, category: 'Food', description: 'Brunch with family', date: d(127) },
    { type: 'expense', amount: 120.00, category: 'Entertainment', description: 'Theater tickets', date: d(130) },
    // 5 months ago
    { type: 'expense', amount: 1200.00, category: 'Bills', description: 'Rent - October', date: d(155) },
    { type: 'expense', amount: 88.50, category: 'Food', description: 'Weekly groceries', date: d(157) },
    { type: 'expense', amount: 299.00, category: 'Shopping', description: 'Clothing haul', date: d(160) },
  ];

  return items.map((item) => ({
    ...item,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
  }));
}
