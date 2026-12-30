import React, { useMemo } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency } from '../utils/helpers';

export default function SummaryCards({ summary, transactions = [] }) {
  const {
    balance = 0,
    totalIncome = 0,
    totalExpenses = 0,
  } = summary || {};
  const balanceSign = balance < 0 ? '−' : '+';

  const chartPoints = useMemo(() => {
    const sorted = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
    const daily = new Map();
    for (const txn of sorted) {
      const positive = ['income', 'borrowed', 'lent_returned'].includes(txn.type);
      const impact = positive ? Number(txn.amount) : -Number(txn.amount);
      daily.set(txn.date, (daily.get(txn.date) || 0) + impact);
    }
    const entries = [...daily.entries()].slice(-12);
    let running = balance - [...daily.entries()].reduce((sum, [, value]) => sum + value, 0);
    const values = entries.map(([date, value]) => {
      running += value;
      return { date, value: running };
    });
    if (values.length === 0) return [{ date: '', value: balance }, { date: '', value: balance }];
    if (values.length === 1) return [values[0], values[0]];
    return values;
  }, [transactions, balance]);

  const chartWidth = 620;
  const chartHeight = 210;
  const values = chartPoints.map((point) => point.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const coordinates = chartPoints.map((point, index) => ({
    ...point,
    x: chartPoints.length === 1 ? 0 : 20 + (index / (chartPoints.length - 1)) * (chartWidth - 40),
    y: chartHeight - 28 - ((point.value - min) / range) * (chartHeight - 56),
  }));
  const line = coordinates.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');
  const area = `${line} L ${coordinates.at(-1).x} ${chartHeight} L ${coordinates[0].x} ${chartHeight} Z`;

  return (
    <section className="card relative overflow-hidden min-h-[220px] p-5 lg:p-6">
      <div className="relative z-10">
        <p className="text-sm font-medium text-ink-muted">Current balance</p>
        <p className="text-4xl lg:text-[44px] leading-tight font-bold mt-2 tracking-tight">
          {balanceSign}{formatCurrency(Math.abs(balance))}
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          <div className="rounded-full bg-income/90 text-[var(--on-income)] px-3 py-2 text-xs font-semibold flex items-center gap-1.5">
            <TrendingUp size={14} /> Income {formatCurrency(totalIncome)}
          </div>
          <div className="rounded-full bg-expense/90 text-[var(--on-expense)] px-3 py-2 text-xs font-semibold flex items-center gap-1.5">
            <TrendingDown size={14} /> Expenses {formatCurrency(totalExpenses)}
          </div>
        </div>
      </div>

      <svg
        className="absolute bottom-0 left-5 right-5 w-[calc(100%-2.5rem)] h-[120px]"
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        role="img"
        aria-label="Balance chart"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="auroraBalance" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity=".38" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
          <filter id="auroraGlow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <path d={area} fill="url(#auroraBalance)" />
        <path d={line} fill="none" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" filter="url(#auroraGlow)" />
        {coordinates.map((point, index) => (
          <g key={`${point.date}-${index}`}>
            <circle cx={point.x} cy={point.y} r="9" fill="var(--accent)" opacity=".16" />
            <circle cx={point.x} cy={point.y} r="4" fill="var(--card)" stroke="var(--accent)" strokeWidth="3" />
            <title>{`${point.date ? `${point.date}: ` : ''}${formatCurrency(point.value)}`}</title>
          </g>
        ))}
      </svg>
    </section>
  );
}
