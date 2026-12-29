import React, { useState } from 'react';
import { Send, Loader2, AlertCircle, CheckCircle2, Edit3 } from 'lucide-react';
import { parseNaturalInput } from '../services/parserService';
import { getTypeLabel } from '../utils/helpers';
import TransactionForm from './TransactionForm';

export default function SmartInput({ onAdd, categories }) {
  const [text, setText] = useState('');
  const [status, setStatus] = useState(null); // null | 'asking' | 'preview' | 'success' | 'error'
  const [message, setMessage] = useState('');
  const [parsed, setParsed] = useState(null);
  const [showManual, setShowManual] = useState(false);
  const [clarification, setClarification] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    setStatus(null);
    setMessage('');
    setParsed(null);

    // Small delay for UX feel
    setTimeout(() => {
      const result = parseNaturalInput(text);
      setLoading(false);

      if (!result.success) {
        if (result.missing && result.missing.length > 0) {
          setStatus('asking');
          setMessage(result.suggestion);
          setParsed(result.partial || null);
        } else {
          setStatus('error');
          setMessage(result.suggestion || 'Could not understand. Try being more specific.');
        }
      } else {
        setStatus('preview');
        setParsed(result.transaction);
      }
    }, 200);
  }

  function handleClarificationSubmit(e) {
    e.preventDefault();
    if (!clarification.trim() || !parsed) return;

    // Re-parse with clarification appended
    const combined = text + ' on ' + clarification;
    const result = parseNaturalInput(combined);
    setClarification('');

    if (!result.success) {
      setStatus('error');
      setMessage('Still could not parse. Please use the manual form below.');
    } else {
      setStatus('preview');
      setParsed(result.transaction);
    }
  }

  async function handleConfirm() {
    if (!parsed || submitting) return;
    setSubmitting(true);
    try {
      const result = await onAdd(parsed);
      if (result.success) {
        setText('');
        setParsed(null);
        setStatus('success');
        setMessage('Transaction added successfully!');
        setTimeout(() => { setStatus(null); setMessage(''); }, 2500);
      } else {
        setStatus('error');
        setMessage(result.errors?.join(', ') || 'Failed to add transaction.');
      }
    } catch (error) {
      console.error('Failed to add parsed transaction:', error);
      setStatus('error');
      setMessage('Unable to add the transaction. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleCancel() {
    setStatus(null);
    setParsed(null);
    setMessage('');
    setText('');
    setClarification('');
  }

  const examples = [
    'Lunch 180',
    'Metro 500',
    'Salary 50000',
  ];

  return (
    <div className="card max-lg:bg-transparent max-lg:border-0 max-lg:shadow-none max-lg:p-0">
      <div className="hidden lg:flex items-center gap-2 mb-4">
        <Edit3 size={20} className="text-brand" />
        <h2 className="section-title">Add Transaction</h2>
      </div>


      {/* Natural Input Form */}
      <form onSubmit={handleSubmit} className="flex gap-2 lg:gap-3">
        <input
          type="text"
          className="input-field flex-1 text-base max-lg:h-14 max-lg:min-w-0"
          placeholder="Try “Lunch 250 at Swiggy”"
          value={text}
          onChange={(e) => { setText(e.target.value); setStatus(null); }}
          disabled={loading || status === 'preview' || status === 'asking'}
        />
        <button
          type="submit"
          className="btn-primary flex items-center justify-center gap-2 whitespace-nowrap max-lg:w-11 max-lg:h-11 max-lg:p-0"
          aria-label="Parse transaction"
          disabled={loading || !text.trim() || status === 'preview' || status === 'asking'}
        >
          {loading
            ? <Loader2 size={18} className="animate-spin" />
            : <Send size={18} />
          }
          <span className="hidden sm:inline">Parse</span>
        </button>
      </form>

      {/* Example chips */}
      <div className="flex flex-wrap gap-2 mt-3">
        {examples.map((ex) => (
          <button
            key={ex}
            onClick={() => { setText(ex); setStatus(null); }}
            className="text-xs bg-white/[0.08] hover:bg-surface-line text-ink-muted px-3 py-1.5 rounded-full transition-colors"
          >
            {ex}
          </button>
        ))}
      </div>

      {/* Clarification prompt */}
      {status === 'asking' && (
        <div className="mt-4 p-4 bg-brand-soft border border-brand-light/40 rounded-xl">
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle size={18} className="text-brand-dark" />
            <p className="text-sm font-semibold text-brand-dark">{message}</p>
          </div>
          <form onSubmit={handleClarificationSubmit} className="flex gap-2">
            <input
              type="text"
              className="input-field flex-1"
              placeholder="Your answer..."
              value={clarification}
              onChange={(e) => setClarification(e.target.value)}
              autoFocus
            />
            <button type="submit" className="btn-primary">OK</button>
            <button type="button" onClick={handleCancel} className="btn-secondary">Cancel</button>
          </form>
        </div>
      )}

      {/* Preview parsed transaction */}
      {status === 'preview' && parsed && (
        <div className="mt-4 p-4 bg-brand-soft border border-brand-light/40 rounded-xl">
          <p className="text-sm font-semibold text-brand-dark mb-3">Confirm this transaction:</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
            <div>
              <p className="text-xs text-brand-dark font-medium">Type</p>
              <p className="text-sm font-bold text-brand-dark">{getTypeLabel(parsed.type)}</p>
            </div>
            <div>
              <p className="text-xs text-brand-dark font-medium">Amount</p>
              <p className="text-sm font-bold text-brand-dark">₹{parsed.amount}</p>
            </div>
            <div>
              <p className="text-xs text-brand-dark font-medium">Category</p>
              <p className="text-sm font-bold text-brand-dark">{parsed.category}</p>
            </div>
            <div>
              <p className="text-xs text-brand-dark font-medium">Description</p>
              <p className="text-sm font-bold text-brand-dark">{parsed.description || '—'}</p>
            </div>
            {parsed.person && (
              <div>
                <p className="text-xs text-brand-dark font-medium">Person</p>
                <p className="text-sm font-bold text-brand-dark">{parsed.person}</p>
              </div>
            )}
            <div>
              <p className="text-xs text-brand-dark font-medium">Date</p>
              <p className="text-sm font-bold text-brand-dark">{parsed.date}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={handleConfirm} disabled={submitting} className="btn-primary flex items-center gap-2 disabled:opacity-50">
              {submitting ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
              {submitting ? 'Adding...' : 'Confirm & Add'}
            </button>
            <button onClick={handleCancel} className="btn-secondary">Cancel</button>
          </div>
        </div>
      )}

      {/* Success */}
      {status === 'success' && (
        <div className="mt-4 flex items-center gap-2 p-3 bg-income-soft border border-income-soft rounded-xl">
          <CheckCircle2 size={18} className="text-income" />
          <p className="text-sm font-semibold text-income">{message}</p>
        </div>
      )}

      {/* Error */}
      {status === 'error' && (
        <div className="mt-4 flex items-center gap-2 p-3 bg-expense-soft border border-expense-soft rounded-xl">
          <AlertCircle size={18} className="text-expense" />
          <p className="text-sm font-semibold text-expense">{message}</p>
        </div>
      )}

      {/* Manual form toggle */}
      <div className="mt-5 pt-4 border-t border-white/[0.12]">
        <button
          onClick={() => setShowManual(!showManual)}
          className="text-sm text-brand hover:underline font-medium"
        >
          {showManual ? 'Hide manual form' : 'Or use manual form →'}
        </button>
        {showManual && (
          <div className="mt-4">
            <TransactionForm
              categories={categories}
              onSubmit={async (data) => {
                const result = await onAdd(data);
                if (result.success) {
                  setShowManual(false);
                  setStatus('success');
                  setMessage('Transaction added successfully!');
                  setTimeout(() => { setStatus(null); setMessage(''); }, 2500);
                }
                return result;
              }}
              onCancel={() => setShowManual(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
