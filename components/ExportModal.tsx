'use client';

import { useState, useMemo, useEffect } from 'react';
import { Expense, Category } from '@/lib/types';
import { CATEGORIES, CATEGORY_CONFIG } from '@/lib/categories';
import { formatCurrency, formatDate, formatDateForInput } from '@/lib/utils';
import {
  ExportFormat,
  ExportOptions,
  filterExpensesForExport,
  exportAsCSV,
  exportAsJSON,
  exportAsPDF,
} from '@/lib/exportUtils';
import {
  X,
  FileText,
  FileJson,
  FileDown,
  Download,
  Loader2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileSpreadsheet,
} from 'lucide-react';
import { format } from 'date-fns';

interface Props {
  expenses: Expense[];
  onClose: () => void;
}

const FORMAT_OPTIONS: { id: ExportFormat; label: string; description: string; icon: React.ReactNode; ext: string }[] = [
  {
    id: 'csv',
    label: 'CSV',
    description: 'Excel, Google Sheets',
    icon: <FileSpreadsheet size={22} />,
    ext: '.csv',
  },
  {
    id: 'json',
    label: 'JSON',
    description: 'Developers & APIs',
    icon: <FileJson size={22} />,
    ext: '.json',
  },
  {
    id: 'pdf',
    label: 'PDF',
    description: 'Print & share',
    icon: <FileText size={22} />,
    ext: '.pdf',
  },
];

type ExportStatus = 'idle' | 'loading' | 'success' | 'error';

export default function ExportModal({ expenses, onClose }: Props) {
  const [format, setFormat] = useState<ExportFormat>('csv');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState(formatDateForInput());
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([]);
  const [filename, setFilename] = useState(
    `expenses-${formatDateForInput()}`
  );
  const [showPreview, setShowPreview] = useState(true);
  const [status, setStatus] = useState<ExportStatus>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  // Close on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const options: ExportOptions = {
    format,
    filename,
    dateFrom,
    dateTo,
    categories: selectedCategories,
  };

  const filtered = useMemo(() => filterExpensesForExport(expenses, options), [expenses, options]);

  const totalSpent = filtered.filter((e) => e.type === 'expense').reduce((s, e) => s + e.amount, 0);
  const totalDeposited = filtered.filter((e) => e.type === 'deposit').reduce((s, e) => s + e.amount, 0);

  function toggleCategory(cat: Category) {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  async function handleExport() {
    if (filtered.length === 0) return;
    setStatus('loading');
    setErrorMsg('');
    try {
      // Simulate slight delay for UX feedback
      await new Promise((r) => setTimeout(r, 400));
      if (format === 'csv') exportAsCSV(filtered, filename);
      else if (format === 'json') exportAsJSON(filtered, filename);
      else await exportAsPDF(filtered, filename);
      setStatus('success');
      setTimeout(() => setStatus('idle'), 2500);
    } catch (e) {
      setErrorMsg('Export failed. Please try again.');
      setStatus('error');
    }
  }

  const selectedFmt = FORMAT_OPTIONS.find((f) => f.id === format)!;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-indigo-100 rounded-xl flex items-center justify-center">
                <FileDown size={18} className="text-indigo-600" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-gray-900">Export Data</h2>
                <p className="text-xs text-gray-500">{expenses.length} total records available</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Scrollable body */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">

            {/* 1. Format */}
            <section>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Export Format
              </h3>
              <div className="grid grid-cols-3 gap-3">
                {FORMAT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setFormat(opt.id)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                      format === opt.id
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <span className={format === opt.id ? 'text-indigo-600' : 'text-gray-400'}>
                      {opt.icon}
                    </span>
                    <span className="font-semibold text-sm">{opt.label}</span>
                    <span className="text-xs text-gray-400">{opt.description}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* 2. Date range */}
            <section>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Date Range
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1.5">From</label>
                  <input
                    type="date"
                    value={dateFrom}
                    max={dateTo || formatDateForInput()}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 hover:border-gray-400 transition"
                    placeholder="All time"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1.5">To</label>
                  <input
                    type="date"
                    value={dateTo}
                    max={formatDateForInput()}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 hover:border-gray-400 transition"
                  />
                </div>
              </div>
              {dateFrom && (
                <button
                  onClick={() => setDateFrom('')}
                  className="mt-1.5 text-xs text-indigo-500 hover:underline"
                >
                  Clear — show all dates
                </button>
              )}
            </section>

            {/* 3. Categories */}
            <section>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Categories
                </h3>
                <button
                  onClick={() => setSelectedCategories(selectedCategories.length === CATEGORIES.length ? [] : [...CATEGORIES])}
                  className="text-xs text-indigo-500 hover:underline"
                >
                  {selectedCategories.length === CATEGORIES.length ? 'Deselect all' : 'Select all'}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => {
                  const cfg = CATEGORY_CONFIG[cat];
                  const active = selectedCategories.length === 0 || selectedCategories.includes(cat);
                  const explicitly = selectedCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      onClick={() => toggleCategory(cat)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                        selectedCategories.length === 0
                          ? 'border-gray-200 bg-gray-50 text-gray-600' // none selected = all included
                          : explicitly
                          ? `${cfg.bgColor} ${cfg.textColor} border-transparent`
                          : 'border-gray-200 bg-white text-gray-400'
                      }`}
                    >
                      <span>{cfg.icon}</span>
                      {cat}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-gray-400 mt-2">
                {selectedCategories.length === 0 ? 'All categories included' : `${selectedCategories.length} of ${CATEGORIES.length} selected`}
              </p>
            </section>

            {/* 4. Filename */}
            <section>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Filename
              </h3>
              <div className="flex items-center gap-0">
                <input
                  type="text"
                  value={filename}
                  onChange={(e) => setFilename(e.target.value)}
                  className="flex-1 px-3 py-2.5 rounded-l-xl border border-r-0 border-gray-300 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500 hover:border-gray-400 transition"
                />
                <span className="px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-r-xl text-sm text-gray-500 select-none">
                  {selectedFmt.ext}
                </span>
              </div>
            </section>

            {/* 5. Preview */}
            <section>
              <button
                onClick={() => setShowPreview((p) => !p)}
                className="flex items-center justify-between w-full group"
              >
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Preview
                </h3>
                <span className="text-gray-400 group-hover:text-gray-600">
                  {showPreview ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </span>
              </button>

              {showPreview && (
                <div className="mt-3">
                  {filtered.length === 0 ? (
                    <div className="text-center py-8 text-sm text-gray-400 bg-gray-50 rounded-xl border border-gray-200">
                      No records match the current filters.
                    </div>
                  ) : (
                    <div className="rounded-xl border border-gray-200 overflow-hidden">
                      <table className="w-full text-xs">
                        <thead className="bg-gray-50 border-b border-gray-200">
                          <tr>
                            {['Date', 'Type', 'Category', 'Description', 'Amount'].map((h) => (
                              <th key={h} className="px-3 py-2.5 text-left font-semibold text-gray-500">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {filtered.slice(0, 5).map((e) => (
                            <tr key={e.id} className="hover:bg-gray-50">
                              <td className="px-3 py-2 text-gray-600 whitespace-nowrap">{formatDate(e.date)}</td>
                              <td className="px-3 py-2">
                                <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                                  e.type === 'deposit' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'
                                }`}>
                                  {e.type}
                                </span>
                              </td>
                              <td className="px-3 py-2 text-gray-600">{CATEGORY_CONFIG[e.category].icon} {e.category}</td>
                              <td className="px-3 py-2 text-gray-800 max-w-[160px] truncate">{e.description}</td>
                              <td className={`px-3 py-2 font-semibold text-right whitespace-nowrap ${
                                e.type === 'deposit' ? 'text-emerald-600' : 'text-gray-900'
                              }`}>
                                {e.type === 'deposit' ? '+' : ''}{formatCurrency(e.amount)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {filtered.length > 5 && (
                        <div className="px-3 py-2 bg-gray-50 border-t border-gray-200 text-xs text-gray-400 text-center">
                          + {filtered.length - 5} more rows not shown
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>

          {/* Footer — summary + export button */}
          <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
            {/* Summary strip */}
            <div className="flex items-center gap-4 mb-3 text-xs text-gray-500 flex-wrap">
              <span className="font-medium text-gray-700">
                {filtered.length} record{filtered.length !== 1 ? 's' : ''} selected
              </span>
              <span>·</span>
              <span>Spent: <span className="font-medium text-gray-700">{formatCurrency(totalSpent)}</span></span>
              <span>·</span>
              <span>Deposited: <span className="font-medium text-emerald-600">{formatCurrency(totalDeposited)}</span></span>
              <span>·</span>
              <span>Net: <span className={`font-medium ${totalDeposited - totalSpent >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {formatCurrency(Math.abs(totalDeposited - totalSpent))}
              </span></span>
            </div>

            {errorMsg && (
              <p className="text-xs text-red-500 mb-2">{errorMsg}</p>
            )}

            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-gray-300 text-sm font-medium text-gray-600 hover:bg-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleExport}
                disabled={filtered.length === 0 || status === 'loading' || status === 'success'}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                  status === 'success'
                    ? 'bg-emerald-500 text-white'
                    : filtered.length === 0
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-70'
                }`}
              >
                {status === 'loading' ? (
                  <><Loader2 size={16} className="animate-spin" /> Exporting…</>
                ) : status === 'success' ? (
                  <><CheckCircle2 size={16} /> Exported!</>
                ) : (
                  <><Download size={16} /> Export {filtered.length > 0 ? `${filtered.length} records` : ''} as {selectedFmt.label}</>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
