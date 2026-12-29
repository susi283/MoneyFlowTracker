import React, { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { getTodayStr } from '../utils/helpers';

const TRANSACTION_TYPES = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
  { value: 'lent', label: 'Lent (Given to someone)' },
  { value: 'borrowed', label: 'Borrowed (From someone)' },
  { value: 'lent_returned', label: 'Lent Returned (Received back)' },
  { value: 'borrowed_repaid', label: 'Borrowed Repaid (Paid back)' },
];

const PAYMENT_METHODS = ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Other'];

const PERSON_TYPES = ['lent', 'borrowed', 'lent_returned', 'borrowed_repaid'];

export default function TransactionForm({ categories, onSubmit, onCancel, initial }) {
  const [form, setForm] = useState({
    type: initial?.type || 'expense',
    amount: initial?.amount || '',
    category: initial?.category || '',
    description: initial?.description || '',
    person: initial?.person || '',
    date: initial?.date || getTodayStr(),
    paymentMethod: initial?.paymentMethod || 'Cash',
    status: initial?.status || 'completed',
  });
  const [errors, setErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const needsPerson = PERSON_TYPES.includes(form.type);
  const isIncome = form.type === 'income';
  const expenseCats = categories?.expense || [];
  const incomeCats = categories?.income || [];
  const catList = isIncome ? incomeCats : expenseCats;
  const mobileTypes = TRANSACTION_TYPES.slice(0, 4);
  const dateLabel = form.date === getTodayStr()
    ? 'Today'
    : new Date(`${form.date}T00:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    });

  function update(field, value) {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      // Reset category when type changes
      if (field === 'type') next.category = '';
      return next;
    });
    setErrors([]);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrors([]);

    const errs = [];
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0) {
      errs.push('Please enter a valid positive amount.');
    }
    if (!form.date) errs.push('Date is required.');
    if (needsPerson && !form.person.trim()) {
      errs.push('Person name is required for this transaction type.');
    }
    if (errs.length > 0) {
      setErrors(errs);
      return;
    }

    setSubmitting(true);
    try {
      const result = await onSubmit({
        ...form,
        amount: Number(form.amount),
        category: form.category || 'Other',
      });

      if (result && !result.success) {
        setErrors(result.errors || ['Unable to save this transaction. Please try again.']);
      }
    } catch (error) {
      console.error('Failed to submit transaction form:', error);
      setErrors(['Unable to save this transaction. Check your connection and try again.']);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errors.length > 0 && (
        <div className="p-3 bg-expense-soft border border-expense-soft rounded-xl">
          {errors.map((e, i) => (
            <p key={i} className="text-sm text-expense">{e}</p>
          ))}
        </div>
      )}

      <div className="lg:hidden space-y-5">
        {initial && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] text-sm font-semibold text-ink-muted"
          >
            Cancel edit
          </button>
        )}

        <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-surface-track" role="radiogroup" aria-label="Transaction type">
          {mobileTypes.map((type) => (
            <button
              key={type.value}
              type="button"
              role="radio"
              aria-checked={form.type === type.value}
              onClick={() => update('type', type.value)}
              className={`min-h-[44px] px-1 rounded-xl text-xs font-semibold transition-colors ${
                form.type === type.value ? 'bg-surface-card text-brand border border-surface-line shadow-sm' : 'text-ink-muted'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>

        <div className="text-center pt-2">
          <label htmlFor="mobile-amount" className="sr-only">Amount</label>
          <div className="inline-flex items-center gap-2 border-b-2 border-brand pb-2">
            <span className="text-[52px] leading-none font-bold text-brand">₹</span>
            <input
              id="mobile-amount"
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              className="w-44 bg-transparent text-[52px] leading-none font-bold text-ink text-center outline-none placeholder:text-ink-muted/50"
              placeholder="0"
              value={form.amount}
              onChange={(e) => update('amount', e.target.value)}
            />
          </div>
        </div>

        <div>
          <label htmlFor="mobile-note" className="label">Note</label>
          <input
            id="mobile-note"
            type="text"
            className="input-field h-[52px]"
            placeholder="What was this for?"
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
          />
        </div>

        {needsPerson && (
          <div>
            <label htmlFor="mobile-person" className="label">Person name</label>
            <input
              id="mobile-person"
              type="text"
              className="input-field h-[52px]"
              placeholder="e.g. Rahul, Priya..."
              value={form.person}
              onChange={(e) => update('person', e.target.value)}
            />
          </div>
        )}

        <fieldset>
          <legend className="label">Category</legend>
          <div className="flex flex-wrap gap-2">
            {catList.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => update('category', category)}
                className={`min-h-[44px] px-4 rounded-full text-sm font-medium border transition-colors ${
                  form.category === category
                    ? 'bg-brand-soft border-brand text-brand-dark'
                    : 'bg-surface-card border-surface-line text-ink'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label">Paid with</legend>
          <div className="flex flex-wrap gap-2">
            {PAYMENT_METHODS.slice(0, 3).map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => update('paymentMethod', method)}
                className={`min-h-[44px] px-5 rounded-full text-sm font-semibold border transition-colors ${
                  form.paymentMethod === method
                    ? 'bg-brand text-[var(--on-primary)] border-brand'
                    : 'bg-surface-card border-surface-line text-ink'
                }`}
              >
                {method}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="sticky bottom-0 -mx-5 px-5 py-4 bg-surface-card border-t border-surface-line pb-[max(env(safe-area-inset-bottom),16px)]">
          <div className="flex flex-col gap-2">
            <label className="relative min-h-[44px] w-full px-4 rounded-xl border border-surface-line bg-surface-card flex items-center gap-2 text-sm font-semibold text-ink">
              <CalendarDays size={18} className="text-brand" />
              {dateLabel}
              <input
                type="date"
                aria-label="Transaction date"
                className="absolute inset-0 opacity-0 cursor-pointer"
                value={form.date}
                onChange={(e) => update('date', e.target.value)}
                max={getTodayStr()}
              />
            </label>
            <button type="submit" className="btn-primary w-full h-14" disabled={submitting}>
              {submitting ? 'Saving...' : `Save ${form.type}`}
            </button>
          </div>
        </div>
      </div>

      <div className="hidden lg:grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Type */}
        <div className="sm:col-span-2">
          <label className="label">Transaction Type</label>
          <select
            className="select-field"
            value={form.type}
            onChange={(e) => update('type', e.target.value)}
          >
            {TRANSACTION_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        {/* Amount */}
        <div>
          <label className="label">Amount (₹)</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            className="input-field"
            placeholder="0.00"
            value={form.amount}
            onChange={(e) => update('amount', e.target.value)}
          />
        </div>

        {/* Date */}
        <div>
          <label className="label">Date</label>
          <input
            type="date"
            className="input-field"
            value={form.date}
            onChange={(e) => update('date', e.target.value)}
            max={getTodayStr()}
          />
        </div>

        {/* Category */}
        <div>
          <label className="label">Category</label>
          <select
            className="select-field"
            value={form.category}
            onChange={(e) => update('category', e.target.value)}
          >
            <option value="">Select category</option>
            {catList.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Payment Method */}
        <div>
          <label className="label">Payment Method</label>
          <select
            className="select-field"
            value={form.paymentMethod}
            onChange={(e) => update('paymentMethod', e.target.value)}
          >
            {PAYMENT_METHODS.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>

        {/* Person (conditional) */}
        {needsPerson && (
          <div className="sm:col-span-2">
            <label className="label">
              Person Name <span className="text-expense">*</span>
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g. Rahul, Priya..."
              value={form.person}
              onChange={(e) => update('person', e.target.value)}
            />
          </div>
        )}

        {/* Description */}
        <div className="sm:col-span-2">
          <label className="label">Description (optional)</label>
          <input
            type="text"
            className="input-field"
            placeholder="Brief note about this transaction..."
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
          />
        </div>
      </div>

      <div className="hidden lg:flex gap-3 pt-2">
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : initial ? 'Update Transaction' : 'Add Transaction'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-secondary">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
