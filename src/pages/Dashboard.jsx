import React, { useMemo, useState } from 'react';
import SummaryCards from '../components/SummaryCards';
import SmartInput from '../components/SmartInput';
import CityView from '../components/CityView';
import CategoryChart from '../components/CategoryChart';
import RecentTransactions from '../components/RecentTransactions';
import LentBorrowedWidget from '../components/LentBorrowedWidget';
import { transactionService } from '../services/transactionService';
import { getCurrentMonth, getMonthName } from '../utils/helpers';

export default function Dashboard({ transactions, metricsRows, availableMonths, summary, ledger, onAdd, onNavigate, categories, loadError }) {
  const [today] = useState(() => new Date());
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

  const [view, setView] = useState(() => {
    try { return localStorage.getItem('dashboardView') || 'city'; } catch { return 'city'; }
  });
  const changeView = (next) => {
    setView(next);
    try { localStorage.setItem('dashboardView', next); } catch { /* storage unavailable */ }
  };

  const months = [...availableMonths];
  if (!months.includes(selectedMonth)) months.unshift(selectedMonth);

  const categoryData = useMemo(
    () => transactionService.getCategoryBreakdown(metricsRows, selectedMonth),
    [metricsRows, selectedMonth],
  );

  return (
    <div className="space-y-4">
      <div className="hidden lg:flex items-center justify-between px-1">
        <h1 className="page-title">Dashboard</h1>
        <p className="text-sm text-ink-muted">
          {today.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {loadError && <p role="alert" className="text-sm text-expense bg-expense-soft border border-expense-soft rounded-xl p-3">{loadError}</p>}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_370px] gap-4">
        <div className="min-w-0 space-y-4">
          <div className="flex gap-2">
            {['city', 'classic'].map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => changeView(v)}
                className={`min-h-[44px] px-4 rounded-full text-sm capitalize border ${view === v ? 'bg-[#0b0f33] text-white' : ''}`}>
                {v}
              </button>
            ))}
          </div>
          {view === 'city'
            ? <CityView key={selectedMonth} data={categoryData} month={selectedMonth} balance={summary?.balance ?? 0} transactions={transactions} />
            : <SummaryCards summary={summary} transactions={transactions} />}
          <SmartInput onAdd={onAdd} categories={categories} />
          <RecentTransactions
            transactions={transactions}
            collapsible={true}
            title="Recent Transactions"
            onSeeAll={() => onNavigate?.('transactions')}
          />
        </div>

        <aside className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="section-title max-lg:text-lg">{view === 'city' ? 'Month' : 'Where it went'}</h2>
            <select
              className="select-field w-auto min-h-[44px] text-sm"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              aria-label="Category chart month"
            >
              {months.map((m) => (
                <option key={m} value={m}>{getMonthName(m)}</option>
              ))}
            </select>
          </div>
          {view === 'classic' && <CategoryChart data={categoryData} title="" />}
          <LentBorrowedWidget ledger={ledger} onAddTransaction={onAdd} compact />
        </aside>
      </div>
    </div>
  );
}
