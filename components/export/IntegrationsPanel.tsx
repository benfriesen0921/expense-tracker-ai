'use client';

import { useState, useEffect } from 'react';
import { Expense } from '@/lib/types';
import { Integration, loadIntegrations, saveIntegration, addHistoryEntry, exportCSV, exportJSON } from '@/lib/exportCloud';
import { formatDateForInput } from '@/lib/utils';
import { CheckCircle2, Loader2, RefreshCw, Unlink, ExternalLink, Zap } from 'lucide-react';

interface Props { expenses: Expense[] }

type OAuthState = { integrationId: string; step: 'redirecting' | 'authorizing' | 'done' } | null;
type SyncState = Record<string, 'syncing' | 'done'>;

export default function IntegrationsPanel({ expenses }: Props) {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [oauthState, setOauthState] = useState<OAuthState>(null);
  const [syncState, setSyncState] = useState<SyncState>({});

  useEffect(() => { setIntegrations(loadIntegrations()); }, []);

  async function handleConnect(integration: Integration) {
    setOauthState({ integrationId: integration.id, step: 'redirecting' });
    await new Promise((r) => setTimeout(r, 1200));
    setOauthState({ integrationId: integration.id, step: 'authorizing' });
    await new Promise((r) => setTimeout(r, 1500));
    setOauthState({ integrationId: integration.id, step: 'done' });
    await new Promise((r) => setTimeout(r, 800));
    setOauthState(null);
    const updated = { ...integration, connected: true, lastSync: new Date().toISOString() };
    saveIntegration(updated);
    setIntegrations((prev) => prev.map((i) => i.id === integration.id ? updated : i));
  }

  function handleDisconnect(integration: Integration) {
    const updated = { ...integration, connected: false, lastSync: undefined };
    saveIntegration(updated);
    setIntegrations((prev) => prev.map((i) => i.id === integration.id ? updated : i));
  }

  async function handleSync(integration: Integration) {
    setSyncState((s) => ({ ...s, [integration.id]: 'syncing' }));
    await new Promise((r) => setTimeout(r, 1400));
    const filename = `expenseai-sync-${formatDateForInput()}`;
    const sizeKb = exportCSV(expenses, filename);
    addHistoryEntry({
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      format: 'csv',
      records: expenses.length,
      filename,
      method: 'cloud',
      destination: integration.name,
      sizeKb: sizeKb ?? 1,
    });
    const updated = { ...integration, lastSync: new Date().toISOString() };
    saveIntegration(updated);
    setIntegrations((prev) => prev.map((i) => i.id === integration.id ? updated : i));
    setSyncState((s) => ({ ...s, [integration.id]: 'done' }));
    setTimeout(() => setSyncState((s) => { const n = { ...s }; delete n[integration.id]; return n; }), 2000);
  }

  function relativeTime(iso: string) {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  }

  const connected = integrations.filter((i) => i.connected);
  const available = integrations.filter((i) => !i.connected);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-gray-900">Cloud Integrations</h2>
        <p className="text-sm text-gray-500 mt-0.5">Connect services to export and sync automatically</p>
      </div>

      {/* OAuth overlay */}
      {oauthState && (() => {
        const intg = integrations.find((i) => i.id === oauthState.integrationId)!;
        return (
          <div className="fixed inset-0 bg-black/40 z-[60] flex items-center justify-center">
            <div className="bg-white rounded-2xl p-8 w-80 text-center shadow-2xl">
              <div className="text-4xl mb-3">{intg.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-1">{intg.name}</h3>
              {oauthState.step === 'redirecting' && (
                <>
                  <p className="text-sm text-gray-500 mb-4">Redirecting to {intg.name}…</p>
                  <div className="flex justify-center"><Loader2 size={24} className="animate-spin text-indigo-500" /></div>
                </>
              )}
              {oauthState.step === 'authorizing' && (
                <>
                  <p className="text-sm text-gray-500 mb-4">Waiting for authorization…</p>
                  <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-full animate-pulse w-3/4" />
                  </div>
                </>
              )}
              {oauthState.step === 'done' && (
                <>
                  <p className="text-sm text-emerald-600 mb-3 font-medium">Authorization successful!</p>
                  <CheckCircle2 size={28} className="mx-auto text-emerald-500" />
                </>
              )}
            </div>
          </div>
        );
      })()}

      {/* Connected */}
      {connected.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Connected ({connected.length})
            </span>
          </div>
          <div className="space-y-2">
            {connected.map((intg) => (
              <div key={intg.id} className="bg-white border-2 border-emerald-200 rounded-2xl p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ backgroundColor: intg.bgColor }}>
                    {intg.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-gray-900">{intg.name}</p>
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    </div>
                    <p className="text-xs text-gray-400">
                      {intg.lastSync ? `Last sync ${relativeTime(intg.lastSync)}` : 'Never synced'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleSync(intg)}
                      disabled={syncState[intg.id] === 'syncing'}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors disabled:opacity-50"
                    >
                      {syncState[intg.id] === 'syncing' ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : syncState[intg.id] === 'done' ? (
                        <CheckCircle2 size={12} />
                      ) : (
                        <RefreshCw size={12} />
                      )}
                      {syncState[intg.id] === 'syncing' ? 'Syncing…' : syncState[intg.id] === 'done' ? 'Done!' : 'Sync'}
                    </button>
                    <button
                      onClick={() => handleDisconnect(intg)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                      title="Disconnect"
                    >
                      <Unlink size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Available */}
      <div>
        {connected.length > 0 && (
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Available</p>
        )}
        <div className="grid grid-cols-2 gap-2">
          {available.map((intg) => (
            <button
              key={intg.id}
              onClick={() => handleConnect(intg)}
              className="flex items-center gap-3 p-3.5 bg-white border-2 border-gray-200 rounded-2xl text-left hover:border-gray-300 hover:shadow-sm transition-all group"
            >
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0" style={{ backgroundColor: intg.bgColor }}>
                {intg.icon}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-900 truncate">{intg.name}</p>
                <p className="text-xs text-gray-400 truncate">{intg.description}</p>
              </div>
              <ExternalLink size={12} className="text-gray-300 group-hover:text-gray-500 ml-auto flex-shrink-0 transition-colors" />
            </button>
          ))}
        </div>
      </div>

      {connected.length === 0 && available.length === 0 && (
        <p className="text-center text-sm text-gray-400 py-8">No integrations available.</p>
      )}

      <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 flex items-start gap-2.5">
        <Zap size={15} className="text-indigo-500 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-indigo-700">
          Connect a service to enable automatic sync. Synced exports appear in your History tab.
        </p>
      </div>
    </div>
  );
}
