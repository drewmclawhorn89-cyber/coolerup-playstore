import React from 'react';
import {
  ArrowLeft,
  Film,
  Gamepad2,
  GraduationCap,
  Music,
  Users,
  Wrench,
} from 'lucide-react';
import { CATEGORY_META } from '../data/starterApps';
import { AppCategory, CATEGORIES, StoreApp } from '../types/store';
import { AppCard } from './AppCard';

interface CategoriesViewProps {
  apps: StoreApp[];
  selectedCategory: AppCategory | null;
  onSelectCategory: (category: AppCategory | null) => void;
  onSelectApp: (app: StoreApp) => void;
  onToggleFavorite: (app: StoreApp) => void;
}

const CATEGORY_ICONS: Record<AppCategory, React.ReactNode> = {
  Games: <Gamepad2 className="w-6 h-6" />,
  Social: <Users className="w-6 h-6" />,
  School: <GraduationCap className="w-6 h-6" />,
  Tools: <Wrench className="w-6 h-6" />,
  Entertainment: <Film className="w-6 h-6" />,
  Music: <Music className="w-6 h-6" />,
};

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  apps,
  selectedCategory,
  onSelectCategory,
  onSelectApp,
  onToggleFavorite,
}) => {
  if (selectedCategory) {
    const filtered = apps.filter((app) => app.category === selectedCategory);
    const meta = CATEGORY_META[selectedCategory];

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onSelectCategory(null)}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1E1F20] transition-colors"
            aria-label="Back to all categories"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              {selectedCategory}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {meta.tagline} · <span className="tabular-nums">{filtered.length}</span>{' '}
              {filtered.length === 1 ? 'item' : 'items'}
            </p>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-2">
            <p className="font-display font-semibold text-slate-900 dark:text-slate-100">
              No {selectedCategory} added yet
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Tap the green + ADD button to save a {selectedCategory.toLowerCase()} app or website.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-4">
            {filtered.map((app) => (
              <AppCard
                key={app.id}
                app={app}
                onSelect={onSelectApp}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          Categories
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Browse your apps and websites by category
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CATEGORIES.map((category) => {
          const meta = CATEGORY_META[category];
          const count = apps.filter((a) => a.category === category).length;

          return (
            <button
              key={category}
              type="button"
              onClick={() => onSelectCategory(category)}
              className="group flex items-center gap-4 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#1E1F20]/70 hover:border-[#01875F]/50 hover:shadow-sm transition-all text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01875F]"
            >
              <div
                className="w-13 h-13 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-sm transition-transform group-hover:scale-105"
                style={{ backgroundColor: meta.accentColor }}
              >
                {CATEGORY_ICONS[category]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                    {category}
                  </h2>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                    {count} {count === 1 ? 'item' : 'items'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {meta.tagline}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
