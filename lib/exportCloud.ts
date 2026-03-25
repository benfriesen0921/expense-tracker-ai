import { Expense, Category } from './types';
import { CATEGORIES } from './categories';
import { formatDate, formatCurrency } from './utils';
import { format, subDays, subMonths, startOfMonth, endOfMonth, startOfYear } from 'date-fns';

// ─── Types ────────────────────────────────────────────────────────────────────

export type ExportFormat = 'csv' | 'json' | 'pdf';

export interface Integration {
  id: string;
  name: string;
  icon: string;
  color: string;
  bgColor: string;
  description: string;
  connected: boolean;
  email?: string;
  lastSync?: string;
}

export interface ExportTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  format: ExportFormat;
  dateRange: 'this-month' | 'last-month' | 'this-year' | 'all-time';
  categories: Category[];
  filenamePrefix: string;
  tags: string[];
  color: string;
}

export interface ScheduledBackup {
  id: string;
  name: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  format: ExportFormat;
  destinationId: string;
  enabled: boolean;
  lastRun?: string;
  nextRun: string;
  createdAt: string;
}

export interface ExportHistoryEntry {
  id: string;
  timestamp: string;
  format: ExportFormat;
  records: number;
  filename: string;
  method: 'download' | 'email' | 'cloud';
  destination?: string;
  sizeKb: number;
  templateId?: string;
}

export interface ShareLink {
  id: string;
  url: string;
  createdAt: string;
  expiresAt: string | null;
  passwordProtected: boolean;
  views: number;
  records: number;
}

// ─── Storage keys ─────────────────────────────────────────────────────────────

const INTEGRATIONS_KEY = 'export-cloud-integrations';
const SCHEDULES_KEY = 'export-cloud-schedules';
const HISTORY_KEY = 'export-cloud-history';
const SHARE_LINKS_KEY = 'export-cloud-share-links';

// ─── Default integrations ──────────────────────────────────────────────────────

export const DEFAULT_INTEGRATIONS: Integration[] = [
  { id: 'google-sheets', name: 'Google Sheets', icon: '📊', color: '#0f9d58', bgColor: '#e8f5e9', description: 'Sync to a spreadsheet automatically', connected: false },
  { id: 'google-drive', name: 'Google Drive', icon: '📁', color: '#4285f4', bgColor: '#e8f0fe', description: 'Back up files to your Drive', connected: false },
  { id: 'dropbox', name: 'Dropbox', icon: '📦', color: '#0061ff', bgColor: '#e3f2fd', description: 'Automatic Dropbox file backup', connected: false },
  { id: 'onedrive', name: 'OneDrive', icon: '☁️', color: '#0078d4', bgColor: '#e3f2fd', description: 'Microsoft cloud storage', connected: false },
  { id: 'notion', name: 'Notion', icon: '📝', color: '#191919', bgColor: '#f5f5f5', description: 'Export to a Notion database', connected: false },
  { id: 'airtable', name: 'Airtable', icon: '🗂️', color: '#f82b60', bgColor: '#fce4ec', description: 'Smart table sync', connected: false },
  { id: 'slack', name: 'Slack', icon: '💬', color: '#4a154b', bgColor: '#f3e5f5', description: 'Post summaries to channels', connected: false },
  { id: 'email', name: 'Email (SMTP)', icon: '✉️', color: '#6b7280', bgColor: '#f3f4f6', description: 'Custom email server', connected: false },
];

// ─── Templates ────────────────────────────────────────────────────────────────

export const EXPORT_TEMPLATES: ExportTemplate[] = [
  {
    id: 'tax-report',
    name: 'Tax Report',
    description: 'Annual expenses categorized for tax filing',
    icon: '🧾',
    format: 'pdf',
    dateRange: 'this-year',
    categories: [],
    filenamePrefix: 'tax-report',
    tags: ['annual', 'official'],
    color: 'text-red-600 bg-red-50 border-red-200',
  },
  {
    id: 'monthly-summary',
    name: 'Monthly Summary',
    description: 'This month\'s spending overview with totals',
    icon: '📅',
    format: 'pdf',
    dateRange: 'this-month',
    categories: [],
    filenamePrefix: 'monthly-summary',
    tags: ['monthly', 'overview'],
    color: 'text-indigo-600 bg-indigo-50 border-indigo-200',
  },
  {
    id: 'category-analysis',
    name: 'Category Analysis',
    description: 'Breakdown by spending category for the year',
    icon: '📈',
    format: 'csv',
    dateRange: 'this-year',
    categories: [],
    filenamePrefix: 'category-analysis',
    tags: ['analysis', 'categories'],
    color: 'text-violet-600 bg-violet-50 border-violet-200',
  },
  {
    id: 'full-backup',
    name: 'Full Backup',
    description: 'Complete export of all data in JSON format',
    icon: '💾',
    format: 'json',
    dateRange: 'all-time',
    categories: [],
    filenamePrefix: 'full-backup',
    tags: ['backup', 'complete'],
    color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
  },
  {
    id: 'budget-review',
    name: 'Budget Review',
    description: 'Last month vs this month comparison',
    icon: '💰',
    format: 'csv',
    dateRange: 'last-month',
    categories: [],
    filenamePrefix: 'budget-review',
    tags: ['budget', 'comparison'],
    color: 'text-amber-600 bg-amber-50 border-amber-200',
  },
  {
    id: 'expense-audit',
    name: 'Expense Audit',
    description: 'All expenses only — no deposits',
    icon: '🔍',
    format: 'pdf',
    dateRange: 'this-year',
    categories: ['Food', 'Transportation', 'Entertainment', 'Shopping', 'Bills', 'Other'],
    filenamePrefix: 'expense-audit',
    tags: ['audit', 'expenses'],
    color: 'text-orange-600 bg-orange-50 border-orange-200',
  },
];

// ─── Date range resolution ─────────────────────────────────────────────────────

export function resolveDateRange(range: ExportTemplate['dateRange']): { from: string; to: string; label: string } {
  const now = new Date();
  const fmt = (d: Date) => format(d, 'yyyy-MM-dd');

  switch (range) {
    case 'this-month':
      return { from: fmt(startOfMonth(now)), to: fmt(endOfMonth(now)), label: format(now, 'MMMM yyyy') };
    case 'last-month': {
      const last = subMonths(now, 1);
      return { from: fmt(startOfMonth(last)), to: fmt(endOfMonth(last)), label: format(last, 'MMMM yyyy') };
    }
    case 'this-year':
      return { from: fmt(startOfYear(now)), to: fmt(now), label: `Jan – ${format(now, 'MMM yyyy')}` };
    case 'all-time':
      return { from: '', to: '', label: 'All time' };
  }
}

// ─── Filter expenses ──────────────────────────────────────────────────────────

export function filterForTemplate(expenses: Expense[], template: ExportTemplate): Expense[] {
  const { from, to } = resolveDateRange(template.dateRange);
  return expenses
    .filter((e) => {
      if (from && e.date < from) return false;
      if (to && e.date > to) return false;
      if (template.id === 'expense-audit' && e.type !== 'expense') return false;
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

// ─── localStorage helpers ──────────────────────────────────────────────────────

function load<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
}

function save<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
}

export function loadIntegrations(): Integration[] {
  const saved = load<Record<string, Partial<Integration>>>(INTEGRATIONS_KEY, {});
  return DEFAULT_INTEGRATIONS.map((i) => ({ ...i, ...saved[i.id] }));
}

export function saveIntegration(updated: Integration): void {
  const saved = load<Record<string, Partial<Integration>>>(INTEGRATIONS_KEY, {});
  saved[updated.id] = { connected: updated.connected, email: updated.email, lastSync: updated.lastSync };
  save(INTEGRATIONS_KEY, saved);
}

export function loadSchedules(): ScheduledBackup[] {
  return load<ScheduledBackup[]>(SCHEDULES_KEY, []);
}

export function saveSchedules(s: ScheduledBackup[]): void {
  save(SCHEDULES_KEY, s);
}

export function loadHistory(): ExportHistoryEntry[] {
  return load<ExportHistoryEntry[]>(HISTORY_KEY, []);
}

export function addHistoryEntry(entry: ExportHistoryEntry): void {
  const h = loadHistory();
  save(HISTORY_KEY, [entry, ...h].slice(0, 50));
}

export function clearHistory(): void {
  save(HISTORY_KEY, []);
}

export function loadShareLinks(): ShareLink[] {
  return load<ShareLink[]>(SHARE_LINKS_KEY, []);
}

export function saveShareLinks(links: ShareLink[]): void {
  save(SHARE_LINKS_KEY, links);
}

// ─── Export core ───────────────────────────────────────────────────────────────

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportCSV(expenses: Expense[], filename: string) {
  const headers = ['Date', 'Type', 'Category', 'Description', 'Amount'];
  const rows = expenses.map((e) => [
    formatDate(e.date),
    e.type,
    e.category,
    `"${e.description.replace(/"/g, '""')}"`,
    (e.type === 'deposit' ? e.amount : -e.amount).toFixed(2),
  ]);
  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), filename + '.csv');
  return Math.round(csv.length / 1024 * 10) / 10;
}

export function exportJSON(expenses: Expense[], filename: string) {
  const data = {
    exportedAt: new Date().toISOString(),
    totalRecords: expenses.length,
    summary: {
      totalSpent: formatCurrency(expenses.filter((e) => e.type === 'expense').reduce((s, e) => s + e.amount, 0)),
      totalDeposited: formatCurrency(expenses.filter((e) => e.type === 'deposit').reduce((s, e) => s + e.amount, 0)),
    },
    expenses: expenses.map((e) => ({ date: e.date, type: e.type, category: e.category, description: e.description, amount: e.amount })),
  };
  const json = JSON.stringify(data, null, 2);
  downloadBlob(new Blob([json], { type: 'application/json' }), filename + '.json');
  return Math.round(json.length / 1024 * 10) / 10;
}

export async function exportPDF(expenses: Expense[], filename: string, title: string) {
  const { default: jsPDF } = await import('jspdf');
  const { default: autoTable } = await import('jspdf-autotable');
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.setTextColor(79, 70, 229);
  doc.text('ExpenseAI', 14, 16);
  doc.setFontSize(13);
  doc.setTextColor(31, 41, 55);
  doc.text(title, 14, 24);
  doc.setFontSize(9);
  doc.setTextColor(107, 114, 128);
  doc.text(`Generated ${format(new Date(), 'MMM d, yyyy h:mm a')} · ${expenses.length} records`, 14, 30);

  const spent = expenses.filter((e) => e.type === 'expense').reduce((s, e) => s + e.amount, 0);
  const deposited = expenses.filter((e) => e.type === 'deposit').reduce((s, e) => s + e.amount, 0);
  doc.text(`Total Spent: ${formatCurrency(spent)}   Deposited: ${formatCurrency(deposited)}   Net: ${formatCurrency(deposited - spent)}`, 14, 36);

  autoTable(doc, {
    startY: 42,
    head: [['Date', 'Type', 'Category', 'Description', 'Amount']],
    body: expenses.map((e) => [
      formatDate(e.date),
      e.type.charAt(0).toUpperCase() + e.type.slice(1),
      e.category,
      e.description,
      (e.type === 'deposit' ? '+' : '-') + formatCurrency(e.amount),
    ]),
    styles: { fontSize: 8.5, cellPadding: 2.5 },
    headStyles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [249, 250, 251] },
    columnStyles: { 4: { halign: 'right' } },
    didParseCell: (d) => {
      if (d.section === 'body' && d.column.index === 4) {
        d.cell.styles.textColor = expenses[d.row.index]?.type === 'deposit' ? [5, 150, 105] : [220, 38, 38];
      }
    },
  });
  doc.save(filename + '.pdf');
}
