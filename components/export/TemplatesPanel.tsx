'use client';

import { useState } from 'react';
import { Expense } from '@/lib/types';
import {
  EXPORT_TEMPLATES,
  ExportTemplate,
  filterForTemplate,
  resolveDateRange,
  exportCSV,
  exportJSON,
  exportPDF,
  addHistoryEntry,
} from '@/lib/exportCloud';
import { formatCurrency, formatDateForInput } from '@/lib/utils';
import { format } from 'date-fns';
import { ArrowRight, Loader2, CheckCircle2, ChevronLeft } from 'lucide-react';

interface Props { expenses: Expense[] }

type Status = 'idle' | 'loading' | 'done';

export default function TemplatesPanel({ expenses }: Props) {
  const [selected, setSelected] = useState<ExportTemplate | null>(null);
  const [status, setStatus] = useState<Status>('idle');

  function select(t: ExportTemplate) {
    setSelected(t);
    setStatus('idle');
  }

  async function runExport() {
    if (!selected) return;
    setStatus('loading');
    const filtered = filterForTemplate(expenses, selected);
    const dateLabel = resolveDateRange(selected.dateRange).label.replace(/\s/g, '-').toLowerCase();
    const filename = `${selected.filenamePrefix}-${dateLabel}`;
    await new Promise((r) => setTimeout(r, 600));
    let sizeKb = 1;
    if (selected.format === 'csv') sizeKb = exportCSV(filtered, filename);
    else if (selected.format === 'json') sizeKb = exportJSON(filtered, filename);
    else await exportPDF(filtered, filename, selected.name);
    addHistoryEntry({
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      format: selected.format,
      records: filtered.length,
      filename,
      method: 'download',
      sizeKb: sizeKb ?? 1,
      templateId: selected.id,
    });
    setStatus('done');
    setTimeout(() => setStatus('idle'), 2500);
  }

  if (selected) {
    const filtered = filterForTemplate(expenses, selected);
    const { label } = resolveDateRange(selected.dateRange);
    const spent = filtered.filter((e) => e.type === 'expense').reduce((s, e) => s + e.amount, 0);
    const deposited = filtered.filter((e) => e.type === 'deposit').reduce((s, e) => s + e.amount, 0);

    return (
      <div className="space-y-5">
        <button onClick={() => setSelected(null)} className="flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-800 font-medium">
          <ChevronLeft size={16} /> All templates
        </button>

        <div className={`border rounded-2xl p-5 ${selected.color}`}>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">{selected.icon}</span>
            <div>
              <h2 className="text-lg font-bold">{selected.name}</h2>
              <p className="text-sm opacity-70">{selected.description}</p>
            </div>
          </div>
          <div className="flex gap-2 mt-3 flex-wrap">
            <span className="text-xs font-medium px-2 py-1 bg-white/60 rounded-full">{selected.format.toUpperCase()}</span>
            <span className="text-xs font-medium px-2 py-1 bg-white/60 rounded-full">{label}</span>
            {selected.tags.map((t) => (
              <span key={t} className="text-xs px-2 py-1 bg-white/40 rounded-full capitalize">{t}</span>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Records', value: filtered.length.toString() },
            { label: 'Total Spent', value: formatCurrency(spent) },
            { label: 'Net', value: formatCurrency(deposited - spent) },
          ].map(({ label, value }) => (
            <div key={label} className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-center">
              <p className="text-base font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {filtered.length > 0 && (
          <div className="rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-gray-50">
                <tr>
                  {['Date', 'Category', 'Description', 'Amount'].map((h) => (
                    <th key={h} className="px-3 py-2 text-left text-gray-500 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.slice(0, 4).map((e) => (
                  <tr key={e.id}>
                    <td className="px-3 py-2 text-gray-500">{e.date}</td>
                    <td className="px-3 py-2 text-gray-700">{e.category}</td>
                    <td className="px-3 py-2 text-gray-800 max-w-[140px] truncate">{e.description}</td>
                    <td className={`px-3 py-2 font-semibold text-right ${e.type === 'deposit' ? 'text-emerald-600' : 'text-gray-900'}`}>
                      {e.type === 'deposit' ? '+' : ''}{formatCurrency(e.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length > 4 && (
              <div className="px-3 py-2 bg-gray-50 text-xs text-gray-400 text-center border-t border-gray-200">
                +{filtered.length - 4} more rows
              </div>
            )}
          </div>
        )}

        <button
          onClick={runExport}
          disabled={filtered.length === 0 || status === 'loading' || status === 'done'}
          className={`w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
            status === 'done' ? 'bg-emerald-500 text-white' :
            filtered.length === 0 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' :
            'bg-indigo-600 hover:bg-indigo-700 text-white'
          }`}
        >
          {status === 'loading' ? <><Loader2 size={15} className="animate-spin" /> Exporting…</> :
           status === 'done' ? <><CheckCircle2 size={15} /> Exported!</> :
           <>Export {filtered.length} records as {selected.format.toUpperCase()}</>}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-gray-900">Export Templates</h2>
        <p className="text-sm text-gray-500 mt-0.5">Pre-configured exports for common use cases</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {EXPORT_TEMPLATES.map((t) => {
          const count = filterForTemplate(expenses, t).length;
          return (
            <button
              key={t.id}
              onClick={() => select(t)}
              className={`text-left p-4 rounded-2xl border-2 transition-all hover:shadow-md group ${t.color}`}
            >
              <div className="flex items-start justify-between mb-2">
                <span className="text-2xl">{t.icon}</span>
                <span className="text-xs font-bold px-2 py-0.5 bg-white/60 rounded-full">{t.format.toUpperCase()}</span>
              </div>
              <p className="font-semibold text-sm">{t.name}</p>
              <p className="text-xs opacity-70 mt-0.5 mb-3">{t.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs opacity-60">{count} records</span>
                <span className="flex items-center gap-1 text-xs font-semibold group-hover:translate-x-0.5 transition-transform">
                  Use <ArrowRight size={12} />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
