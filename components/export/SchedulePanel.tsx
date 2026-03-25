'use client';

import { useState, useEffect } from 'react';
import { ScheduledBackup, loadSchedules, saveSchedules, loadIntegrations, Integration } from '@/lib/exportCloud';
import { ExportFormat } from '@/lib/exportCloud';
import { format, addDays, addWeeks, addMonths } from 'date-fns';
import { Clock, Plus, Trash2, ToggleLeft, ToggleRight, CalendarClock, Zap } from 'lucide-react';

function nextRunDate(frequency: ScheduledBackup['frequency']): string {
  const now = new Date();
  if (frequency === 'daily') return addDays(now, 1).toISOString();
  if (frequency === 'weekly') return addWeeks(now, 1).toISOString();
  return addMonths(now, 1).toISOString();
}

function timeUntil(iso: string): string {
  const diff = new Date(iso).getTime() - Date.now();
  if (diff <= 0) return 'Overdue';
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  if (days > 0) return `${days}d ${hours}h`;
  const mins = Math.floor((diff % 3600000) / 60000);
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

export default function SchedulePanel() {
  const [schedules, setSchedules] = useState<ScheduledBackup[]>([]);
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [showForm, setShowForm] = useState(false);

  const [newName, setNewName] = useState('Weekly Backup');
  const [newFreq, setNewFreq] = useState<ScheduledBackup['frequency']>('weekly');
  const [newFormat, setNewFormat] = useState<ExportFormat>('csv');
  const [newDest, setNewDest] = useState('download');

  useEffect(() => {
    setSchedules(loadSchedules());
    setIntegrations(loadIntegrations());
  }, []);

  function persist(updated: ScheduledBackup[]) {
    setSchedules(updated);
    saveSchedules(updated);
  }

  function createSchedule() {
    if (!newName.trim()) return;
    const schedule: ScheduledBackup = {
      id: Date.now().toString(),
      name: newName.trim(),
      frequency: newFreq,
      format: newFormat,
      destinationId: newDest,
      enabled: true,
      nextRun: nextRunDate(newFreq),
      createdAt: new Date().toISOString(),
    };
    persist([schedule, ...schedules]);
    setShowForm(false);
    setNewName('Weekly Backup');
  }

  function toggleSchedule(id: string) {
    persist(schedules.map((s) => s.id === id ? { ...s, enabled: !s.enabled, nextRun: !s.enabled ? nextRunDate(s.frequency) : s.nextRun } : s));
  }

  function deleteSchedule(id: string) {
    persist(schedules.filter((s) => s.id !== id));
  }

  const connectedIntegrations = integrations.filter((i) => i.connected);
  const destinations = [
    { id: 'download', label: 'Download', icon: '⬇️' },
    ...connectedIntegrations.map((i) => ({ id: i.id, label: i.name, icon: i.icon })),
  ];

  const freqOptions: { id: ScheduledBackup['frequency']; label: string; desc: string }[] = [
    { id: 'daily', label: 'Daily', desc: 'Every day' },
    { id: 'weekly', label: 'Weekly', desc: 'Every 7 days' },
    { id: 'monthly', label: 'Monthly', desc: 'Once a month' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Scheduled Backups</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {schedules.filter((s) => s.enabled).length} active schedule{schedules.filter((s) => s.enabled).length !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          <Plus size={14} /> New
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 space-y-4">
          <h3 className="text-sm font-semibold text-indigo-800">New Schedule</h3>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Name</label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Frequency</label>
            <div className="flex gap-2">
              {freqOptions.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setNewFreq(f.id)}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold border-2 transition-all ${
                    newFreq === f.id ? 'border-indigo-500 bg-white text-indigo-700' : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Format</label>
              <select
                value={newFormat}
                onChange={(e) => setNewFormat(e.target.value as ExportFormat)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                <option value="csv">CSV</option>
                <option value="json">JSON</option>
                <option value="pdf">PDF</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Send to</label>
              <select
                value={newDest}
                onChange={(e) => setNewDest(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>{d.icon} {d.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-2">
            <button onClick={() => setShowForm(false)} className="flex-1 py-2 rounded-xl border border-gray-300 text-sm text-gray-600 hover:bg-white transition-colors">Cancel</button>
            <button onClick={createSchedule} className="flex-1 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors">Create</button>
          </div>
        </div>
      )}

      {/* Schedules list */}
      {schedules.length === 0 ? (
        <div className="text-center py-10 bg-gray-50 rounded-2xl border border-gray-200">
          <CalendarClock size={32} className="mx-auto text-gray-300 mb-3" />
          <p className="text-sm text-gray-500 font-medium">No schedules yet</p>
          <p className="text-xs text-gray-400 mt-1">Create a schedule to automate your exports</p>
        </div>
      ) : (
        <div className="space-y-2">
          {schedules.map((s) => {
            const dest = destinations.find((d) => d.id === s.destinationId);
            return (
              <div key={s.id} className={`bg-white border-2 rounded-2xl p-4 transition-all ${s.enabled ? 'border-gray-200' : 'border-gray-100 opacity-60'}`}>
                <div className="flex items-start gap-3">
                  <button onClick={() => toggleSchedule(s.id)} className={`mt-0.5 flex-shrink-0 ${s.enabled ? 'text-indigo-600' : 'text-gray-300'}`}>
                    {s.enabled ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-gray-900">{s.name}</p>
                      <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full capitalize">{s.frequency}</span>
                      <span className="text-xs px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full uppercase">{s.format}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                      {dest && <span>{dest.icon} {dest.label}</span>}
                      {s.enabled && (
                        <span className="flex items-center gap-1">
                          <Clock size={11} /> Next in {timeUntil(s.nextRun)}
                        </span>
                      )}
                      {s.lastRun && <span>Last ran {format(new Date(s.lastRun), 'MMM d')}</span>}
                    </div>
                  </div>
                  <button onClick={() => deleteSchedule(s.id)} className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {connectedIntegrations.length === 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2">
          <Zap size={14} className="text-amber-500 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-amber-700">Connect a cloud service in the Integrations tab to send scheduled exports there automatically.</p>
        </div>
      )}
    </div>
  );
}
