import React, { memo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import TransactionForm from './TransactionForm';

function QuickAddButton({ onAdd, categories, open: controlledOpen, onOpenChange }) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const open = controlledOpen ?? internalOpen;

  function setOpen(nextOpen) {
    if (controlledOpen === undefined) setInternalOpen(nextOpen);
    onOpenChange?.(nextOpen);
  }

  async function handleSubmit(data) {
    setError('');
    const result = await onAdd(data);
    if (result?.success) {
      setSuccess('Transaction added!');
      setTimeout(() => {
        setSuccess('');
        setOpen(false);
      }, 1500);
    } else {
      setError(result?.errors?.join(', ') || 'Failed to add.');
    }
    return result;
  }

  return (
    <>
      {/* Floating Action Button */}
      <button
        id="quick-add-btn"
        onClick={() => { setOpen(true); setSuccess(''); setError(''); }}
        className="hidden lg:flex fixed bottom-6 right-6 z-40 w-14 h-14 bg-accent hover:bg-[#B4DB78] text-[#202522] border-2 border-[#526B38]/20 rounded-full shadow-lg items-center justify-center transition-colors"
        title="Quick Add Transaction"
        aria-label="Quick add transaction"
      >
        <Plus size={26} />
      </button>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 bg-[var(--overlay)] z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-surface-card border border-surface-line w-full max-lg:h-dvh sm:max-w-lg rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[90vh] max-lg:max-h-none overflow-y-auto">
            {/* Modal header */}
            <div className="flex items-center justify-between px-5 py-4 lg:px-6 lg:py-5 border-b border-surface-line sticky top-0 bg-surface-card rounded-t-3xl sm:rounded-t-2xl z-10">
              <div>
                <h2 className="text-lg font-bold text-ink">New transaction</h2>
                <p className="hidden lg:block text-xs text-ink-muted mt-0.5">Quick manual entry</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="w-11 h-11 rounded-full hover:bg-surface-bg flex items-center justify-center transition-colors"
                aria-label="Close"
              >
                <X size={20} className="text-ink-muted" />
              </button>
            </div>

            {/* Modal body */}
            <div className="px-5 py-5 lg:px-6">
              {success && (
                <div className="mb-4 p-3 bg-income-soft border border-income-soft rounded-xl text-sm text-income font-semibold text-center">
                  {success}
                </div>
              )}
              {error && (
                <div className="mb-4 p-3 bg-expense-soft border border-expense-soft rounded-xl text-sm text-expense">
                  {error}
                </div>
              )}
              {!success && (
                <TransactionForm
                  categories={categories}
                  onSubmit={handleSubmit}
                  onCancel={() => setOpen(false)}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default memo(QuickAddButton);
