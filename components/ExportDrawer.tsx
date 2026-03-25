'use client';

import { useState, useEffect } from 'react';
import { Expense } from '@/lib/types';
import { loadHistory } from '@/lib/exportCloud';
import TemplatesPanel from './export/TemplatesPanel';
import EmailPanel from './export/EmailPanel';
import IntegrationsPanel from './export/IntegrationsPanel';
import SchedulePanel from './export/SchedulePanel';
import HistoryPanel from './export/HistoryPanel';
import SharePanel from './export/SharePanel';
import { X, LayoutGrid, Mail, Puzzle, CalendarClock, History, Share2 } from 'lucide-react';

interface Props {
  expenses: Expense[];
  onClose: () => void;
}

type Tab = 'templates' | 'email' | 'integrations' | 'schedule' | 'history' | 'share';

const TABS: { id: Tab; label: string; icon: React.ReactNode; description: string }[] = [
  { id: 'templates', label: 'Templates', icon: <LayoutGrid size={18} />, description: 'Quick exports' },
  { id: 'email', label: 'Email', icon: <Mail size={18} />, description: 'Send reports' },
  { id: 'integrations', label: 'Integrations', icon: <Puzzle size={18} />, description: 'Cloud services' },
  { id: 'schedule', label: 'Schedule', icon: <CalendarClock size={18} />, description: 'Auto-backup' },
  { id: 'history', label: 'History', icon: <History size={18} />, description: 'Past exports' },
  { id: 'share', label: 'Share', icon: <Share2 size={18} />, description: 'Links & QR' },
];

export default function ExportDrawer({ expenses, onClose }: Props) {
  const [tab, setTab] = useState<Tab>('templates');
  const [historyCount, setHistoryCount] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setHistoryCount(loadHistory().length);
  }, []);

  // Refresh history count when switching to history
  useEffect(() => {
    if (tab === 'history') setHistoryCount(loadHistory().length);
  }, [tab]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') onClose(); }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm" onClick={onClose} />

      {/* Drawer */}
      <div
        className={`fixed right-0 top-0 bottom-0 z-50 flex shadow-2xl transition-transform duration-300 ${mounted ? 'translate-x-0' : 'translate-x-full'}`}
        style={{ width: 'min(720px, 100vw)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sidebar */}
        <div className="w-[72px] bg-gray-900 flex flex-col items-center py-4 gap-1 flex-shrink-0">
          {/* Logo */}
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center mb-4">
            <span className="text-white font-bold text-lg">$</span>
          </div>

          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              title={t.label}
              className={`relative w-12 h-12 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all ${
                tab === t.id
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
              }`}
            >
              {t.icon}
              <span className="text-[9px] font-medium leading-none">{t.label}</span>
              {t.id === 'history' && historyCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {historyCount > 9 ? '9+' : historyCount}
                </span>
              )}
            </button>
          ))}

          <button
            onClick={onClose}
            className="mt-auto w-10 h-10 rounded-xl text-gray-500 hover:text-gray-300 hover:bg-gray-800 flex items-center justify-center transition-colors"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Main panel */}
        <div className="flex-1 bg-white flex flex-col overflow-hidden">
          {/* Panel header */}
          <div className="px-6 py-4 border-b border-gray-100 bg-white flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                {TABS.find((t) => t.id === tab)?.icon}
              </div>
              <div>
                <h2 className="text-sm font-bold text-gray-900">{TABS.find((t) => t.id === tab)?.label}</h2>
                <p className="text-xs text-gray-400">{TABS.find((t) => t.id === tab)?.description}</p>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
                  {expenses.length} records
                </span>
              </div>
            </div>
          </div>

          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto px-6 py-5">
            {tab === 'templates' && <TemplatesPanel expenses={expenses} />}
            {tab === 'email' && <EmailPanel expenses={expenses} />}
            {tab === 'integrations' && <IntegrationsPanel expenses={expenses} />}
            {tab === 'schedule' && <SchedulePanel />}
            {tab === 'history' && <HistoryPanel />}
            {tab === 'share' && <SharePanel expenses={expenses} />}
          </div>
        </div>
      </div>
    </>
  );
}
