import React, { useState } from 'react';
import { AlertTriangle, Trash2, Database, Info } from 'lucide-react';

export default function SettingsPage({ onResetData }) {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  async function handleClearAll() {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await onResetData();
      setMessage('All transactions have been cleared.');
      setShowConfirm(false);
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      console.error('Failed to clear transactions:', err);
      setError('Unable to clear transactions. Check your connection and database permissions, then try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="page-title">Settings</h1>

      {message && (
        <div className="p-3 bg-income-soft border border-income-soft rounded-xl text-sm text-income font-medium">
          {message}
        </div>
      )}
      {error && (
        <div role="alert" className="p-3 bg-expense-soft border border-expense-soft rounded-xl text-sm text-expense font-medium">
          {error}
        </div>
      )}

      {/* App Info */}
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-brand-soft rounded-xl flex items-center justify-center">
            <Info size={20} className="text-brand" />
          </div>
          <h2 className="section-title">About</h2>
        </div>
        <div className="space-y-2 text-sm text-ink-muted">
          <p><span className="font-semibold">Built by:</span> Susindran S</p>
          <p><span className="font-semibold">App:</span> Personal Money Tracker</p>
          <p><span className="font-semibold">Storage:</span> Supabase Cloud Database</p>
          <p><span className="font-semibold">Currency:</span> Indian Rupee (₹)</p>
        </div>
      </div>

      {/* Danger zone */}
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-expense-soft rounded-xl flex items-center justify-center">
            <Database size={20} className="text-expense" />
          </div>
          <h2 className="section-title">Danger zone</h2>
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-expense-soft rounded-xl border border-expense-soft">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold text-expense">Reset Data</p>
                <p className="text-sm text-expense mt-1">
                  Permanently delete all transactions. Your categories and account settings are not changed.
                </p>
              </div>
              <button
                onClick={() => setShowConfirm(true)}
                disabled={busy}
                className="btn-danger flex items-center gap-2 whitespace-nowrap flex-shrink-0"
              >
                <Trash2 size={16} /> {busy ? 'Clearing...' : 'Clear All'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Architecture note */}
      <div className="card bg-brand-soft border-brand-light/40">
        <p className="text-sm font-semibold text-brand-dark mb-2">Developer Notes</p>
        <ul className="text-sm text-brand-dark space-y-1 list-disc list-inside">
          <li>Data is stored securely in the Supabase cloud database</li>
          <li>Authentication and Row Level Security isolate each user's data</li>
          <li>Parser in <code className="bg-brand-soft px-1 rounded">parserService.js</code> can be replaced with AI API</li>
          <li>Balance is always calculated from transactions — never stored separately</li>
        </ul>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 bg-ink/40 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="reset-title">
          <div className="bg-white/[0.06] rounded-2xl p-6 shadow-xl max-w-sm w-full">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-expense-soft flex items-center justify-center flex-shrink-0">
                <AlertTriangle size={20} className="text-expense" />
              </div>
              <h3 id="reset-title" className="text-lg font-bold text-ink">Reset All Transactions?</h3>
            </div>
            <p className="text-sm text-ink-muted mb-5">
              This will <strong>permanently delete all your transactions</strong>. Your totals will return to zero. This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={handleClearAll} disabled={busy} className="btn-danger flex-1">
                {busy ? 'Clearing...' : 'Yes, Clear All'}
              </button>
              <button onClick={() => setShowConfirm(false)} disabled={busy} className="flex-1 btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
