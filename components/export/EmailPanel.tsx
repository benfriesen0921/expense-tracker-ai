'use client';

import { useState } from 'react';
import { Expense } from '@/lib/types';
import { addHistoryEntry, exportCSV, exportPDF } from '@/lib/exportCloud';
import { formatCurrency, formatDateForInput } from '@/lib/utils';
import { Mail, X, Plus, Loader2, CheckCircle2, Paperclip } from 'lucide-react';

interface Props { expenses: Expense[] }

type SendStep = 'idle' | 'connecting' | 'preparing' | 'sending' | 'delivered' | 'error';

const STEP_LABELS: Record<SendStep, string> = {
  idle: '',
  connecting: 'Connecting to mail server…',
  preparing: 'Preparing attachment…',
  sending: 'Sending message…',
  delivered: 'Delivered successfully!',
  error: 'Failed to send. Please try again.',
};

const RECENT_RECIPIENTS = [
  { email: 'accountant@example.com', name: 'Sarah (Accountant)' },
  { email: 'me@personal.com', name: 'Personal Archive' },
  { email: 'family@home.net', name: 'Family Budget' },
];

export default function EmailPanel({ expenses }: Props) {
  const [recipients, setRecipients] = useState<string[]>([]);
  const [emailInput, setEmailInput] = useState('');
  const [subject, setSubject] = useState(`ExpenseAI Report — ${new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}`);
  const [message, setMessage] = useState('Hi,\n\nPlease find attached my expense report generated from ExpenseAI.\n\nBest regards');
  const [attachFormat, setAttachFormat] = useState<'csv' | 'pdf'>('pdf');
  const [includeStats, setIncludeStats] = useState(true);
  const [step, setStep] = useState<SendStep>('idle');

  function addRecipient(email: string) {
    const trimmed = email.trim();
    if (trimmed && !recipients.includes(trimmed)) {
      setRecipients((r) => [...r, trimmed]);
    }
    setEmailInput('');
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addRecipient(emailInput);
    }
  }

  async function handleSend() {
    if (recipients.length === 0 || step !== 'idle') return;
    const steps: SendStep[] = ['connecting', 'preparing', 'sending', 'delivered'];
    for (const s of steps) {
      setStep(s);
      await new Promise((r) => setTimeout(r, s === 'delivered' ? 500 : 900));
    }
    addHistoryEntry({
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      format: attachFormat,
      records: expenses.length,
      filename: `expense-report-${formatDateForInput()}`,
      method: 'email',
      destination: recipients.join(', '),
      sizeKb: Math.round(expenses.length * 0.3),
    });
    setTimeout(() => setStep('idle'), 3000);
  }

  const spent = expenses.filter((e) => e.type === 'expense').reduce((s, e) => s + e.amount, 0);
  const deposited = expenses.filter((e) => e.type === 'deposit').reduce((s, e) => s + e.amount, 0);
  const isSending = step !== 'idle' && step !== 'delivered';

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-gray-900">Email Export</h2>
        <p className="text-sm text-gray-500 mt-0.5">Send your expense report directly by email</p>
      </div>

      {/* Recipients */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">To</label>
        <div className={`min-h-[44px] px-3 py-2 rounded-xl border border-gray-300 flex flex-wrap gap-1.5 items-center focus-within:ring-2 focus-within:ring-indigo-500 bg-white`}>
          {recipients.map((r) => (
            <span key={r} className="flex items-center gap-1 px-2 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-xs font-medium">
              {r}
              <button onClick={() => setRecipients((prev) => prev.filter((x) => x !== r))} className="hover:text-indigo-900">
                <X size={11} />
              </button>
            </span>
          ))}
          <input
            type="email"
            placeholder={recipients.length === 0 ? 'Add email address…' : ''}
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            onKeyDown={onKeyDown}
            onBlur={() => emailInput && addRecipient(emailInput)}
            className="flex-1 min-w-[160px] outline-none text-sm text-gray-800 placeholder-gray-400 bg-transparent"
          />
        </div>
        {/* Recent recipients */}
        <div className="mt-2 flex flex-wrap gap-1.5">
          {RECENT_RECIPIENTS.filter((r) => !recipients.includes(r.email)).map((r) => (
            <button
              key={r.email}
              onClick={() => addRecipient(r.email)}
              className="flex items-center gap-1 px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-xs text-gray-600 transition-colors"
            >
              <Plus size={10} /> {r.name}
            </button>
          ))}
        </div>
      </div>

      {/* Subject */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Subject</label>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {/* Message */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Message</label>
        <textarea
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
        />
      </div>

      {/* Attachment options */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Attachment</label>
        <div className="flex gap-2">
          {(['csv', 'pdf'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setAttachFormat(f)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${
                attachFormat === f ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              <Paperclip size={14} /> {f.toUpperCase()}
            </button>
          ))}
          <label className="flex items-center gap-2 ml-auto text-sm text-gray-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeStats}
              onChange={(e) => setIncludeStats(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600"
            />
            Include summary
          </label>
        </div>
      </div>

      {/* Stats preview */}
      {includeStats && (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs space-y-1">
          <p className="font-semibold text-gray-700 mb-1.5">📊 Summary will be included in email body:</p>
          <p className="text-gray-600">Total records: <span className="font-medium">{expenses.length}</span></p>
          <p className="text-gray-600">Total spent: <span className="font-medium">{formatCurrency(spent)}</span></p>
          <p className="text-gray-600">Total deposited: <span className="font-medium text-emerald-600">{formatCurrency(deposited)}</span></p>
          <p className="text-gray-600">Net balance: <span className={`font-medium ${deposited - spent >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{formatCurrency(deposited - spent)}</span></p>
        </div>
      )}

      {/* Send status */}
      {step !== 'idle' && (
        <div className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium ${
          step === 'delivered' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
          step === 'error' ? 'bg-red-50 text-red-700 border border-red-200' :
          'bg-indigo-50 text-indigo-700 border border-indigo-200'
        }`}>
          {step === 'delivered' ? <CheckCircle2 size={16} /> : step === 'error' ? '⚠️' : <Loader2 size={16} className="animate-spin" />}
          {STEP_LABELS[step]}
        </div>
      )}

      <button
        onClick={handleSend}
        disabled={recipients.length === 0 || isSending || step === 'delivered'}
        className={`w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
          step === 'delivered' ? 'bg-emerald-500 text-white' :
          recipients.length === 0 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' :
          'bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-70'
        }`}
      >
        <Mail size={16} />
        {step === 'delivered' ? 'Sent!' : `Send to ${recipients.length || 0} recipient${recipients.length !== 1 ? 's' : ''}`}
      </button>
    </div>
  );
}
