'use client';

import { useState, useEffect } from 'react';
import { ExportHistoryEntry, loadHistory, clearHistory, EXPORT_TEMPLATES } from '@/lib/exportCloud';
import { formatCurrency } from '@/lib/utils';
import { Download, Mail, Cloud, Trash2, RefreshCw, FileText, FileJson, FileSpreadsheet, Inbox } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';

type FilterTab = 'all' | 'download' | 'email' | 'cloud';

const FORMAT_ICONS = {
  csv: <FileSpreadsheet size={13} className="text-emerald-600" />,
  json: <FileJson size={13} className="text-blue-600" />,
  pdf: <FileText size={13} className="text-red-500" />,
};

const FORMAT_COLORS = {
  csv: 'bg-emerald-50 text-emerald-700',
  json: 'bg-blue-50 text-blue-700',
  pdf: 'bg-red-50 text-red-700',
};

const METHOD_ICONS = {
  download: <Download size={14} className="text-gray-500" />,
  email: <Mail size={14} className="text-indigo-500" />,
  cloud: <Cloud size={14} className="text-sky-500" />,
};

export default function HistoryPanel() {
  const [history, setHistory] = useState<ExportHistoryEntry[]>([]);
  const [tab, setTab] = useState<FilterTab>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => { setHistory(loadHistory()); }, []);

  function handleClear() {
    clearHistory();
    setHistory([]);
    setConfirmClear(false);
  }

  const filtered = tab === 'all' ? history : history.filter((h) => h.method === tab);

  const tabs: { id: FilterTab; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: history.length },
    { id: 'download', label: 'Downloads', count: history.filter((h) => h.method === 'download').length },
    { id: 'email', label: 'Email', count: history.filter((h) => h.method === 'email').length },
    { id: 'cloud', label: 'Cloud', count: history.filter((h) => h.method === 'cloud').length },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Export History</h2>
          <p className="text-sm text-gray-500 mt-0.5">{history.length} export{history.length !== 1 ? 's' : ''} recorded</p>
        </div>
        {history.length > 0 && (
          confirmClear ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Sure?</span>
              <button onClick={handleClear} className="text-xs text-red-600 font-medium hover:underline">Yes, clear</button>
              <button onClick={() => setConfirmClear(false)} className="text-xs text-gray-500 hover:underline">Cancel</button>
            </div>
          ) : (
            <button onClick={() => setConfirmClear(true)} className="text-xs text-gray-400 hover:text-red-500 flex items-center gap-1 transition-colors">
              <Trash2 size={12} /> Clear
            </button>
          )
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${
              tab === t.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
            {t.count > 0 && <span className="ml-1 opacity-60">({t.count})</span>}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-10 bg-gray-50 rounded-2xl border border-gray-200">
          <Inbox size={32} className="mx-auto text-gray-300 mb-3" />
          <p className="text-sm text-gray-500 font-medium">No history yet</p>
          <p className="text-xs text-gray-400 mt-1">Exports will appear here after you run them</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((entry, i) => {
            const template = EXPORT_TEMPLATES.find((t) => t.id === entry.templateId);
            return (
              <div key={entry.id} className="bg-white border border-gray-200 rounded-2xl p-4 hover:shadow-sm transition-shadow">
                <div className="flex items-start gap-3">
                  {/* Method icon */}
                  <div className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                    {METHOD_ICONS[entry.method]}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-gray-900 truncate max-w-[160px]">
                        {entry.filename}
                      </span>
                      <span className={`flex items-center gap-1 text-xs font-medium px-1.5 py-0.5 rounded-md ${FORMAT_COLORS[entry.format]}`}>
                        {FORMAT_ICONS[entry.format]} {entry.format.toUpperCase()}
                      </span>
                      {template && (
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                          {template.icon} {template.name}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-400 flex-wrap">
                      <span title={format(new Date(entry.timestamp), 'MMM d, yyyy h:mm a')}>
                        {formatDistanceToNow(new Date(entry.timestamp), { addSuffix: true })}
                      </span>
                      <span>·</span>
                      <span>{entry.records} records</span>
                      <span>·</span>
                      <span>{entry.sizeKb}KB</span>
                      {entry.destination && (
                        <>
                          <span>·</span>
                          <span className="truncate max-w-[120px]">→ {entry.destination}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="text-xs text-gray-400 text-center">History is stored locally and kept for your last 50 exports.</p>
    </div>
  );
}
