import React, { useMemo, useState } from 'react';
import { ExternalLink, Heart, Star } from 'lucide-react';
import {
  AppCategory,
  AppType,
  CATEGORIES,
  isSafeHttpUrl,
  StoreApp,
} from '../types/store';
import { AppIcon } from './AppIcon';

interface TopChartsViewProps {
  apps: StoreApp[];
  onSelectApp: (app: StoreApp) => void;
  onToggleFavorite: (app: StoreApp) => void;
}

export const TopChartsView: React.FC<TopChartsViewProps> = ({
  apps,
  onSelectApp,
  onToggleFavorite,
}) => {
  const [typeFilter, setTypeFilter] = useState<'All' | AppType>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | AppCategory>('All');

  const rankedApps = useMemo(() => {
    return apps
      .filter((app) => {
        if (typeFilter !== 'All' && app.type !== typeFilter) return false;
        if (categoryFilter !== 'All' && app.category !== categoryFilter)
          return false;
        return true;
      })
      .sort((a, b) => {
        if (b.rating !== a.rating) return b.rating - a.rating;
        if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1;
        return b.updatedAt - a.updatedAt;
      });
  }, [apps, typeFilter, categoryFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Top Charts
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Highest rated apps and websites in your store
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-[#1E1F20]">
            {(['All', 'App', 'Website'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  typeFilter === t
                    ? 'bg-white dark:bg-[#282A2C] text-[#01875F] dark:text-[#6DD58C] shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {t === 'All' ? 'All' : `${t}s`}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as 'All' | AppCategory)
            }
            className="h-9 px-3 rounded-xl bg-slate-100 dark:bg-[#1E1F20] text-xs font-semibold text-slate-700 dark:text-slate-200 border border-transparent focus:border-[#01875F] focus:outline-none"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {rankedApps.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No apps match those Top Charts filters yet.
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800/80 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#1E1F20]/40 overflow-hidden">
          {rankedApps.map((app, idx) => {
            const safeUrl = isSafeHttpUrl(app.url) ? app.url : '#';
            return (
              <div
                key={app.id}
                onClick={() => onSelectApp(app)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectApp(app);
                  }
                }}
                className="flex items-center gap-3 sm:gap-5 px-4 sm:px-6 py-3.5 hover:bg-slate-50 dark:hover:bg-[#1E1F20] transition-colors cursor-pointer"
              >
                <span className="w-6 text-center text-sm font-bold text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                  {idx + 1}
                </span>

                <AppIcon
                  name={app.name}
                  iconMode={app.iconMode}
                  iconEmoji={app.iconEmoji}
                  iconColor={app.iconColor}
                  iconImage={app.iconImage}
                  size="sm"
                />

                <div className="flex-1 min-w-0">
                  <h2 className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {app.name}
                  </h2>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    <span>{app.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{app.type}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                      {app.rating.toFixed(1)}
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    </span>
                  </div>
                </div>

                <div
                  className="flex items-center gap-1.5 sm:gap-2 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(app)}
                    aria-label={
                      app.isFavorite
                        ? `Remove ${app.name} from favorites`
                        : `Add ${app.name} to favorites`
                    }
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-[#282A2C] transition-colors"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        app.isFavorite
                          ? 'fill-rose-500 text-rose-500'
                          : 'text-slate-400'
                      }`}
                    />
                  </button>
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#01875F]/10 hover:bg-[#01875F] text-[#01875F] hover:text-white dark:bg-[#6DD58C]/15 dark:text-[#6DD58C] dark:hover:bg-[#01875F] dark:hover:text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <span>OPEN</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
