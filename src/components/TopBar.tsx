import React from 'react';
import {
  LogIn,
  LogOut,
  Moon,
  Plus,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { NavTab } from '../types/store';

interface TopBarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenAdd: () => void;
  isDark: boolean;
  onToggleDark: () => void;
  user: User | null;
  authReady: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

const TABS: { id: NavTab; label: string }[] = [
  { id: 'for-you', label: 'For You' },
  { id: 'top-charts', label: 'Top Charts' },
  { id: 'categories', label: 'Categories' },
  { id: 'library', label: 'My Library' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  searchQuery,
  onSearchChange,
  onOpenAdd,
  isDark,
  onToggleDark,
  user,
  authReady,
  onSignIn,
  onSignOut,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#131314]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Single-Row Top Bar */}
        <div className="h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onSelectTab('for-you');
            }}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01875F] rounded-lg py-1 pr-1"
          >
            <svg
              className="w-7 h-7 sm:w-8 sm:h-8 shrink-0"
              viewBox="0 0 40 40"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M7.5 4.6C6.9 5.2 6.5 6.1 6.5 7.3V32.7C6.5 33.9 6.9 34.8 7.5 35.4L7.7 35.6L22.1 21.2V20.8V20.4L7.7 4.4L7.5 4.6Z"
                fill="#00D2FF"
              />
              <path
                d="M26.9 26L22.1 21.2V20.8V20.4L26.9 15.6L27.1 15.7L32.8 18.9C34.4 19.8 34.4 21.4 32.8 22.3L27.1 25.9L26.9 26Z"
                fill="#FFCA28"
              />
              <path
                d="M27.1 25.9L22.1 20.8L7.5 35.4C8.1 36 9 36.1 10.1 35.4L27.1 25.9Z"
                fill="#FF3D00"
              />
              <path
                d="M27.1 15.7L10.1 6.2C9 5.5 8.1 5.6 7.5 6.2L22.1 20.8L27.1 15.7Z"
                fill="#00E676"
              />
            </svg>
            <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              My Play Store
            </span>
          </button>

          {/* Search Input (Desktop & Tablet inline) */}
          <div className="hidden md:flex flex-1 max-w-md relative">
            <Search
              className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search apps and websites"
              aria-label="Search apps and websites"
              className="w-full h-10 pl-10 pr-9 rounded-full bg-slate-100 dark:bg-[#1E1F20] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 border border-transparent focus:border-[#01875F] focus:bg-white dark:focus:bg-[#282A2C] focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-full text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700/60"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Right Controls: Dark Mode, Sync Account, + ADD CTA */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleDark}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light mode' : 'Dark mode'}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1E1F20] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01875F]"
            >
              {isDark ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>

            {authReady && (
              user ? (
                <button
                  type="button"
                  onClick={onSignOut}
                  title={`Signed in as ${user.displayName || user.email || 'Google User'} — Click to sign out`}
                  className="hidden sm:inline-flex items-center gap-2 min-h-[40px] px-3 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1E1F20] transition-colors whitespace-nowrap shrink-0"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'Account'}
                      referrerPolicy="no-referrer"
                      className="w-5 h-5 rounded-full object-cover"
                    />
                  ) : null}
                  <span className="max-w-[100px] truncate">
                    {user.displayName?.split(' ')[0] || 'Synced'}
                  </span>
                  <LogOut className="w-3.5 h-3.5 text-slate-400" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="hidden sm:inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1E1F20] transition-colors whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Cloud Sync</span>
                </button>
              )
            )}

            <button
              type="button"
              onClick={onOpenAdd}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 sm:px-5 rounded-lg bg-[#01875F] hover:bg-[#01704F] active:scale-[0.98] text-white text-sm font-semibold tracking-wide shadow-sm transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#01875F]"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>ADD</span>
            </button>
          </div>
        </div>

        {/* Desktop Tabs Row */}
        <nav
          aria-label="Store sections"
          className="hidden md:flex items-center gap-8 -mb-px"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id && !searchQuery;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  onSearchChange('');
                  onSelectTab(tab.id);
                }}
                className={`relative py-3 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:text-[#01875F] ${
                  isActive
                    ? 'text-[#01875F] dark:text-[#6DD58C]'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full bg-[#01875F] dark:bg-[#6DD58C]"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
