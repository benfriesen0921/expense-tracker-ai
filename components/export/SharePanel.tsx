'use client';

import { useState, useEffect } from 'react';
import { Expense } from '@/lib/types';
import { ShareLink, loadShareLinks, saveShareLinks } from '@/lib/exportCloud';
import { formatCurrency, formatDateForInput } from '@/lib/utils';
import { Link2, Copy, CheckCheck, Lock, Globe, Trash2, QrCode, RefreshCw, Clock } from 'lucide-react';
import { format, addDays, addMonths } from 'date-fns';

interface Props { expenses: Expense[] }

// Deterministic pseudo-QR visual from a string seed
function QRVisual({ value, size = 140 }: { value: string; size?: number }) {
  const cells = 21;
  // Simple seeded PRNG
  let seed = 0;
  for (let i = 0; i < value.length; i++) seed = (seed * 31 + value.charCodeAt(i)) >>> 0;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  const grid: boolean[][] = Array.from({ length: cells }, (_, r) =>
    Array.from({ length: cells }, (_, c) => {
      // Top-left finder
      if (r < 7 && c < 7) return !((r === 1 || r === 5) && c >= 1 && c <= 5) && !((c === 1 || c === 5) && r >= 1 && r <= 5) && !(r >= 2 && r <= 4 && c >= 2 && c <= 4) || (r >= 2 && r <= 4 && c >= 2 && c <= 4);
      // Top-right finder
      if (r < 7 && c > 13) { const cc = c - 14; return !((r === 1 || r === 5) && cc >= 1 && cc <= 5) && !((cc === 1 || cc === 5) && r >= 1 && r <= 5) && !(r >= 2 && r <= 4 && cc >= 2 && cc <= 4) || (r >= 2 && r <= 4 && cc >= 2 && cc <= 4); }
      // Bottom-left finder
      if (r > 13 && c < 7) { const rr = r - 14; return !((rr === 1 || rr === 5) && c >= 1 && c <= 5) && !((c === 1 || c === 5) && rr >= 1 && rr <= 5) && !(rr >= 2 && rr <= 4 && c >= 2 && c <= 4) || (rr >= 2 && rr <= 4 && c >= 2 && c <= 4); }
      // Timing patterns
      if (r === 6 || c === 6) return (r + c) % 2 === 0;
      // Data
      rand();
      return rand() > 0.45;
    })
  );

  const cell = size / cells;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rounded-lg">
      <rect width={size} height={size} fill="white" />
      {grid.map((row, r) =>
        row.map((filled, c) =>
          filled ? <rect key={`${r}-${c}`} x={c * cell} y={r * cell} width={cell} height={cell} fill="#1f2937" /> : null
        )
      )}
    </svg>
  );
}

type Expiry = '24h' | '7d' | '30d' | 'never';

const EXPIRY_OPTIONS: { id: Expiry; label: string }[] = [
  { id: '24h', label: '24 hours' },
  { id: '7d', label: '7 days' },
  { id: '30d', label: '30 days' },
  { id: 'never', label: 'Never' },
];

export default function SharePanel({ expenses }: Props) {
  const [links, setLinks] = useState<ShareLink[]>([]);
  const [expiry, setExpiry] = useState<Expiry>('7d');
  const [passwordProtected, setPasswordProtected] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [activeLink, setActiveLink] = useState<ShareLink | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => { setLinks(loadShareLinks()); }, []);

  function expiryDate(e: Expiry): string | null {
    const now = new Date();
    if (e === '24h') return addDays(now, 1).toISOString();
    if (e === '7d') return addDays(now, 7).toISOString();
    if (e === '30d') return addMonths(now, 1).toISOString();
    return null;
  }

  async function generateLink() {
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 900));
    const id = Math.random().toString(36).slice(2, 10);
    const url = `https://expenseai.app/shared/${id}`;
    const link: ShareLink = {
      id,
      url,
      createdAt: new Date().toISOString(),
      expiresAt: expiryDate(expiry),
      passwordProtected,
      views: 0,
      records: expenses.length,
    };
    const updated = [link, ...links];
    setLinks(updated);
    saveShareLinks(updated);
    setActiveLink(link);
    setGenerating(false);
  }

  function copyLink(url: string) {
    navigator.clipboard.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function deleteLink(id: string) {
    const updated = links.filter((l) => l.id !== id);
    setLinks(updated);
    saveShareLinks(updated);
    if (activeLink?.id === id) setActiveLink(null);
  }

  const spent = expenses.filter((e) => e.type === 'expense').reduce((s, e) => s + e.amount, 0);
  const deposited = expenses.filter((e) => e.type === 'deposit').reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-gray-900">Share & Collaborate</h2>
        <p className="text-sm text-gray-500 mt-0.5">Generate shareable links and QR codes for your reports</p>
      </div>

      {/* Config */}
      <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Link Expiry</label>
          <div className="flex gap-1.5 flex-wrap">
            {EXPIRY_OPTIONS.map((o) => (
              <button
                key={o.id}
                onClick={() => setExpiry(o.id)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  expiry === o.id ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-gray-300 bg-white text-gray-600 hover:border-gray-400'
                }`}
              >
                <Clock size={11} />
                {o.label}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={passwordProtected}
            onChange={(e) => setPasswordProtected(e.target.checked)}
            className="w-4 h-4 rounded text-indigo-600"
          />
          <div>
            <p className="text-sm font-medium text-gray-700 flex items-center gap-1.5"><Lock size={13} /> Password protect</p>
            <p className="text-xs text-gray-400">Recipient must enter a password to view</p>
          </div>
        </label>

        {/* Snapshot preview */}
        <div className="grid grid-cols-3 gap-2 pt-1 border-t border-gray-200">
          {[
            { label: 'Records', v: expenses.length },
            { label: 'Spent', v: formatCurrency(spent) },
            { label: 'Net', v: formatCurrency(deposited - spent) },
          ].map(({ label, v }) => (
            <div key={label} className="text-center">
              <p className="text-sm font-bold text-gray-900">{v}</p>
              <p className="text-xs text-gray-400">{label}</p>
            </div>
          ))}
        </div>

        <button
          onClick={generateLink}
          disabled={generating || expenses.length === 0}
          className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
        >
          {generating ? <><RefreshCw size={14} className="animate-spin" /> Generating…</> : <><Link2 size={14} /> Generate Link</>}
        </button>
      </div>

      {/* Active generated link */}
      {activeLink && (
        <div className="bg-white border-2 border-indigo-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe size={15} className="text-indigo-500" />
              <span className="text-sm font-semibold text-indigo-800">Link ready</span>
            </div>
            {activeLink.passwordProtected && (
              <span className="flex items-center gap-1 text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                <Lock size={11} /> Protected
              </span>
            )}
          </div>

          {/* URL bar */}
          <div className="flex items-center gap-2">
            <div className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-600 truncate font-mono">
              {activeLink.url}
            </div>
            <button
              onClick={() => copyLink(activeLink.url)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                copied ? 'bg-emerald-500 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              {copied ? <><CheckCheck size={13} /> Copied!</> : <><Copy size={13} /> Copy</>}
            </button>
          </div>

          {/* QR code */}
          <div className="flex flex-col items-center gap-3 py-2">
            <QRVisual value={activeLink.url} size={140} />
            <p className="text-xs text-gray-400 text-center">Scan to open report</p>
          </div>

          {/* Meta */}
          <div className="flex items-center justify-between text-xs text-gray-400 pt-2 border-t border-gray-100">
            <span>{activeLink.records} records · {activeLink.views} views</span>
            <span>
              {activeLink.expiresAt
                ? `Expires ${format(new Date(activeLink.expiresAt), 'MMM d, yyyy')}`
                : 'Never expires'}
            </span>
          </div>
        </div>
      )}

      {/* Previous links */}
      {links.filter((l) => l.id !== activeLink?.id).length > 0 && (
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Previous Links</p>
          <div className="space-y-2">
            {links.filter((l) => l.id !== activeLink?.id).map((link) => (
              <div key={link.id} className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl px-3 py-2.5">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-mono text-gray-600 truncate">{link.url}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {link.records} records · {link.views} views
                    {link.passwordProtected && ' · 🔒'}
                    {link.expiresAt && ` · expires ${format(new Date(link.expiresAt), 'MMM d')}`}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => { setActiveLink(link); copyLink(link.url); }} className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                    <Copy size={13} />
                  </button>
                  <button onClick={() => deleteLink(link.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
