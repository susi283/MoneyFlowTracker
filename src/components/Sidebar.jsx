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
          hidden lg:flex h-full w-64 bg-surface-sidebar border-r border-surface-line z-30
          flex-col shadow-sm static shadow-none
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-surface-line">
          <div className="w-9 h-9 bg-accent rounded-xl flex items-center justify-center">
            <Wallet size={20} className="text-[var(--sidebar)]" />
          </div>
          <div>
            <div className="font-bold text-white text-base leading-tight">Money Tracker</div>
            <div className="text-xs text-[#A8B5AA]">Personal Finance</div>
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
                    ? 'bg-accent text-[var(--sidebar)]'
                    : 'text-[#CBD5C9] hover:bg-white/[0.08] hover:text-white'
                  }
                `}
              >
                <Icon size={20} className={isActive ? 'text-[var(--sidebar)]' : 'text-[#CBD5C9]'} />
                {label}
              </button>
            );
          })}
        </nav>

        <div className="px-5 py-4 border-t border-surface-line">
          <p className="text-xs text-[#A8B5AA] text-center">Money Tracker v1.0</p>
        </div>
      </aside>
    </>
  );
}

export default memo(Sidebar);
