import { Expense, Category } from './types';
import { CATEGORY_CONFIG } from './categories';
import { formatDate, formatCurrency } from './utils';
import { format } from 'date-fns';

export type ExportFormat = 'csv' | 'json' | 'pdf';

export interface ExportOptions {
  format: ExportFormat;
  filename: string;
  dateFrom: string;
  dateTo: string;
  categories: Category[];
}

export function filterExpensesForExport(expenses: Expense[], options: ExportOptions): Expense[] {
  return expenses.filter((e) => {
    if (options.dateFrom && e.date < options.dateFrom) return false;
    if (options.dateTo && e.date > options.dateTo) return false;
    if (options.categories.length > 0 && !options.categories.includes(e.category)) return false;
    return true;
  }).sort((a, b) => b.date.localeCompare(a.date));
}

export function exportAsCSV(expenses: Expense[], filename: string): void {
  const headers = ['Date', 'Type', 'Category', 'Description', 'Amount'];
  const rows = expenses.map((e) => [
    formatDate(e.date),
    e.type,
    e.category,
    `"${e.description.replace(/"/g, '""')}"`,
    (e.type === 'deposit' ? e.amount : -e.amount).toFixed(2),
  ]);
  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), `${filename}.csv`);
}

export function exportAsJSON(expenses: Expense[], filename: string): void {
  const data = {
    exportedAt: new Date().toISOString(),
    totalRecords: expenses.length,
    expenses: expenses.map((e) => ({
      date: e.date,
      type: e.type,
      category: e.category,
      description: e.description,
      amount: e.amount,
      signedAmount: e.type === 'deposit' ? e.amount : -e.amount,
    })),
  };
  downloadBlob(
    new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
    `${filename}.json`
  );
}

export async function exportAsPDF(expenses: Expense[], filename: string): Promise<void> {
  const { default: jsPDF } = await import('jspdf');
  const { default: autoTable } = await import('jspdf-autotable');

  const doc = new jsPDF();

  // Header
  doc.setFontSize(20);
  doc.setTextColor(79, 70, 229); // indigo-600
  doc.text('ExpenseAI', 14, 18);

  doc.setFontSize(11);
  doc.setTextColor(107, 114, 128); // gray-500
  doc.text('Expense Report', 14, 26);
  doc.text(`Generated: ${format(new Date(), 'MMM d, yyyy h:mm a')}`, 14, 32);
  doc.text(`Total records: ${expenses.length}`, 14, 38);

  // Summary totals
  const totalExpenses = expenses.filter((e) => e.type === 'expense').reduce((s, e) => s + e.amount, 0);
  const totalDeposits = expenses.filter((e) => e.type === 'deposit').reduce((s, e) => s + e.amount, 0);
  const net = totalDeposits - totalExpenses;

  doc.setFontSize(10);
  doc.setTextColor(55, 65, 81);
  doc.text(`Total Spent: ${formatCurrency(totalExpenses)}`, 130, 26);
  doc.text(`Total Deposited: ${formatCurrency(totalDeposits)}`, 130, 32);
  doc.setTextColor(net >= 0 ? 16 : 220, net >= 0 ? 185 : 38, net >= 0 ? 129 : 38);
  doc.text(`Net Balance: ${formatCurrency(Math.abs(net))} ${net >= 0 ? '(Surplus)' : '(Deficit)'}`, 130, 38);

  // Table
  autoTable(doc, {
    startY: 46,
    head: [['Date', 'Type', 'Category', 'Description', 'Amount']],
    body: expenses.map((e) => [
      formatDate(e.date),
      e.type.charAt(0).toUpperCase() + e.type.slice(1),
      `${CATEGORY_CONFIG[e.category].icon} ${e.category}`,
      e.description,
      (e.type === 'deposit' ? '+' : '-') + formatCurrency(e.amount),
    ]),
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [249, 250, 251] },
    columnStyles: {
      0: { cellWidth: 28 },
      1: { cellWidth: 20 },
      2: { cellWidth: 28 },
      3: { cellWidth: 80 },
      4: { cellWidth: 28, halign: 'right' },
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 4) {
        const isDeposit = expenses[data.row.index]?.type === 'deposit';
        data.cell.styles.textColor = isDeposit ? [5, 150, 105] : [220, 38, 38];
      }
    },
  });

  doc.save(`${filename}.pdf`);
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
