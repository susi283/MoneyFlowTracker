import React, { useState } from 'react';
import { formatCurrency } from '../utils/helpers';

const COLORS = ['var(--primary)', 'var(--accent)', '#68736B', '#D65F5F', '#21865A', '#8FAE78'];

export default function CategoryChart({ data, title }) {
  const [selected, setSelected] = useState(null);

  if (!data || data.length === 0) {
    return (
      <>
        <div className="lg:hidden">
          <h3 className="section-title mb-4">{title}</h3>
          <p className="text-ink-muted text-sm text-center py-8">No data for this period.</p>
        </div>
        <div className="hidden lg:block card">
          <h3 className="section-title mb-4">{title}</h3>
          <p className="text-ink-muted text-sm text-center py-8">No data for this period.</p>
        </div>
      </>
    );
  }

  const total = data.reduce((s, d) => s + d.amount, 0);
  const selectedItem = selected !== null ? data[selected] : null;
  const selectedPercent = selectedItem && total > 0 ? Math.round((selectedItem.amount / total) * 100) : 0;

  return (
    <section className="card overflow-hidden">
      {title && <h3 className="section-title mb-4">{title}</h3>}
      <div className="flex flex-col items-center">
        <div className="relative w-[220px] h-[220px]">
          <svg viewBox="0 0 220 220" className="w-full h-full -rotate-90" role="img" aria-label="Expense categories donut chart">
            <circle cx="110" cy="110" r="78" fill="none" stroke="var(--track)" strokeWidth="34" />
            {data.map((item, index) => {
              const pct = total > 0 ? (item.amount / total) * 100 : 0;
              const dashOffset = data
                .slice(0, index)
                .reduce((sum, slice) => sum + (total > 0 ? (slice.amount / total) * 100 : 0), 0);
              return (
                <circle
                  key={item.category}
                  cx="110"
                  cy="110"
                  r="78"
                  fill="none"
                  stroke={COLORS[index % COLORS.length]}
                  strokeWidth={selected === index ? 38 : 34}
                  pathLength="100"
                  strokeDasharray={`${Math.max(pct - 1, 0)} ${100 - Math.max(pct - 1, 0)}`}
                  strokeDashoffset={-dashOffset}
                  strokeLinecap="butt"
                  className="cursor-pointer transition-all duration-200"
                  onMouseEnter={() => setSelected(index)}
                  onMouseLeave={() => setSelected(null)}
                  onClick={() => setSelected(selected === index ? null : index)}
                  role="button"
                  tabIndex="0"
                  aria-label={`${item.category}, ${formatCurrency(item.amount)}`}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') setSelected(selected === index ? null : index);
                  }}
                >
                  <title>{item.category}: {formatCurrency(item.amount)}</title>
                </circle>
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
            {selectedItem ? (
              <>
                <span className="text-xs text-ink-muted max-w-[120px] truncate">{selectedItem.category}</span>
                <strong className="text-2xl">{formatCurrency(selectedItem.amount)}</strong>
                <span className="text-xs text-brand-light">{selectedPercent}% spend</span>
              </>
            ) : (
              <>
                <span className="text-xs text-ink-muted">Total spent</span>
                <strong className="text-2xl">{formatCurrency(total)}</strong>
              </>
            )}
          </div>
        </div>

        <div className="w-full mt-5 grid grid-cols-2 gap-2">
          {data.slice(0, 6).map((item, index) => (
            <button
              key={item.category}
              type="button"
              onClick={() => setSelected(selected === index ? null : index)}
              className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs transition-colors ${
                selected === index ? 'bg-brand-soft' : 'hover:bg-surface-track'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: COLORS[index % COLORS.length] }} />
                <span className="truncate text-ink-muted">{item.category}</span>
              </span>
              <strong className="flex-shrink-0">{total > 0 ? Math.round((item.amount / total) * 100) : 0}%</strong>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
