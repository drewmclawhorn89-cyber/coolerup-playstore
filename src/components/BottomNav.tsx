import React from 'react';
import { Compass, Grid2X2, Library, PlusCircle } from 'lucide-react';
import { NavTab } from '../types/store';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenAdd: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  onOpenAdd,
}) => {
  const items: {
    id: 'home' | 'categories' | 'add' | 'library';
    label: string;
    icon: React.ReactNode;
    isActive: boolean;
    onClick: () => void;
  }[] = [
    {
      id: 'home',
      label: 'Home',
      icon: <Compass className="w-5 h-5" />,
      isActive: activeTab === 'for-you' || activeTab === 'top-charts',
      onClick: () => onSelectTab('for-you'),
    },
    {
      id: 'categories',
      label: 'Categories',
      icon: <Grid2X2 className="w-5 h-5" />,
      isActive: activeTab === 'categories',
      onClick: () => onSelectTab('categories'),
    },
    {
      id: 'add',
      label: 'Add',
      icon: <PlusCircle className="w-5 h-5" />,
      isActive: false,
      onClick: onOpenAdd,
    },
    {
      id: 'library',
      label: 'Library',
      icon: <Library className="w-5 h-5" />,
      isActive: activeTab === 'library',
      onClick: () => onSelectTab('library'),
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#1E1F20]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
    >
      <div className="grid grid-cols-4 h-15 items-center">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              item.id === 'add'
                ? 'text-[#01875F] dark:text-[#6DD58C]'
                : item.isActive
                ? 'text-[#01875F] dark:text-[#6DD58C]'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <span
              className={`px-4 py-1 rounded-full transition-colors ${
                item.isActive
                  ? 'bg-[#01875F]/12 dark:bg-[#6DD58C]/15'
                  : ''
              }`}
            >
              {item.icon}
            </span>
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};
