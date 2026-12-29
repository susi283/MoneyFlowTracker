import React, { useState } from 'react';
import {
  ChevronDown, ChevronUp, Pencil, Trash2,
} from 'lucide-react';
import {
  formatCurrency, formatDate, getTypeLabel, getTypeBadgeClass,
} from '../utils/helpers';

function TransactionRow({ txn, onEdit, onDelete }) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-surface-bg last:border-0">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`badge text-xs ${getTypeBadgeClass(txn.type)}`}>
            {getTypeLabel(txn.type)}
          </span>
          <span className="text-sm font-semibold text-ink truncate">
            {txn.description || txn.category || '—'}
          </span>
          {txn.person && (
            <span className="text-xs text-ink-muted">· {txn.person}</span>
          )}
        </div>
        <div className="flex items-center gap-3 mt-0.5">
          <span className="text-xs text-ink-muted">{formatDate(txn.date)}</span>
          {txn.category && (
            <span className="text-xs text-ink-muted">{txn.category}</span>
          )}
          {txn.paymentMethod && (
            <span className="text-xs text-ink-muted">{txn.paymentMethod}</span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className={`text-base font-bold ${
          ['income', 'borrowed', 'lent_returned'].includes(txn.type)
            ? 'text-income'
            : 'text-expense'
        }`}>
          {['income', 'borrowed', 'lent_returned'].includes(txn.type) ? '+' : '-'}
          {formatCurrency(txn.amount)}
        </span>
        {onEdit && (
          <button
            onClick={() => onEdit(txn)}
            className="p-1.5 hover:bg-brand-soft rounded-lg text-ink-muted hover:text-brand transition-colors"
            title="Edit"
          >
            <Pencil size={14} />
          </button>
        )}
        {onDelete && (
          <button
            onClick={() => onDelete(txn.id)}
            className="p-1.5 hover:bg-expense-soft rounded-lg text-ink-muted hover:text-expense transition-colors"
            title="Delete"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

export default function RecentTransactions({ transactions, onEdit, onDelete, onSeeAll, collapsible = false, title = 'Recent Transactions' }) {
  const [open, setOpen] = useState(!collapsible);
  const display = transactions.slice().sort((a, b) => {
    return new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date);
  }).slice(0, 10);

  return (
    <>
      <section className="lg:hidden card p-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-bold text-ink">Recent</h2>
          {onSeeAll && (
            <button onClick={onSeeAll} className="min-h-[44px] px-2 text-sm font-semibold text-brand">
              See all
            </button>
          )}
        </div>
        <div className="divide-y divide-surface-line">
          {display.length === 0 ? (
            <p className="text-ink-muted text-sm text-center py-6">No transactions yet.</p>
          ) : display.map((txn) => {
            const positive = ['income', 'borrowed', 'lent_returned'].includes(txn.type);
            const initial = (txn.description || txn.category || '?').charAt(0).toUpperCase();
            return (
              <div key={txn.id} className="min-h-[64px] flex items-center gap-3 py-2">
                <div className="w-10 h-10 rounded-full bg-brand-soft text-brand-dark flex items-center justify-center font-bold flex-shrink-0">
                  {initial}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink truncate">{txn.description || txn.category || 'Transaction'}</p>
                  <p className="text-xs text-ink-muted truncate mt-0.5">
                    {txn.category || getTypeLabel(txn.type)} · {formatDate(txn.date)}
                  </p>
                </div>
                <span className={`text-sm font-bold flex-shrink-0 ${positive ? 'text-income' : 'text-expense'}`}>
                  {positive ? '+' : '−'}{formatCurrency(txn.amount)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="hidden lg:block card">
        <button
          className="w-full flex items-center justify-between"
          onClick={() => collapsible && setOpen(!open)}
          style={{ cursor: collapsible ? 'pointer' : 'default' }}
        >
          <h2 className="section-title">{title}</h2>
          {collapsible && (
            open ? <ChevronUp size={20} className="text-ink-muted" /> : <ChevronDown size={20} className="text-ink-muted" />
          )}
        </button>

        {open && (
          <div className="mt-4">
            {display.length === 0 ? (
              <p className="text-ink-muted text-sm text-center py-6">No transactions yet.</p>
            ) : (
              display.map((txn) => (
                <TransactionRow
                  key={txn.id}
                  txn={txn}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))
            )}
          </div>
        )}
      </div>
    </>
  );
}

export { TransactionRow };
