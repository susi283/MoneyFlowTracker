import React, { memo } from 'react';
import {
  LayoutDashboard,
  ArrowLeftRight,
  HandCoins,
  Banknote,
  BarChart2,
  Tag,
  Settings,
  Wallet,
} from 'lucide-react';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
  { id: 'lent', label: 'Lent', icon: HandCoins },
  { id: 'borrowed', label: 'Borrowed', icon: Banknote },
  { id: 'reports', label: 'Reports', icon: BarChart2 },
  { id: 'categories', label: 'Categories', icon: Tag },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function Sidebar({ activePage, onNavigate }) {
  return (
    <>
      {/* Sidebar */}
      <aside
        className={`
          hidden lg:flex h-full w-64 bg-white/[0.06] border-r border-white/[0.12] z-30
          flex-col shadow-sm static shadow-none
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-white/[0.12]">
          <div className="w-9 h-9 bg-brand rounded-xl flex items-center justify-center">
            <Wallet size={20} className="text-white" />
          </div>
          <div>
            <div className="font-bold text-ink text-base leading-tight">Money Tracker</div>
            <div className="text-xs text-ink-muted">Personal Finance</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map(({ id, label, icon: Icon }) => {
            const isActive = activePage === id;
            return (
              <button
                key={id}
                onClick={() => onNavigate(id)}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium
                  transition-colors duration-150
                  ${isActive
                    ? 'bg-brand-soft text-brand-dark'
                    : 'text-ink-muted hover:bg-surface-bg hover:text-ink'
                  }
                `}
              >
                <Icon size={20} className={isActive ? 'text-brand' : 'text-ink-muted'} />
                {label}
              </button>
            );
          })}
        </nav>

        <div className="px-5 py-4 border-t border-white/[0.12]">
          <p className="text-xs text-ink-muted text-center">Money Tracker v1.0</p>
        </div>
      </aside>
    </>
  );
}

export default memo(Sidebar);
