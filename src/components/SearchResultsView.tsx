import React from 'react';
import { Search, X } from 'lucide-react';
import { StoreApp } from '../types/store';
import { AppCard } from './AppCard';

interface SearchResultsViewProps {
  query: string;
  apps: StoreApp[];
  onClearSearch: () => void;
  onSelectApp: (app: StoreApp) => void;
  onToggleFavorite: (app: StoreApp) => void;
}

export const SearchResultsView: React.FC<SearchResultsViewProps> = ({
  query,
  apps,
  onClearSearch,
  onSelectApp,
  onToggleFavorite,
}) => {
  const q = query.trim().toLowerCase();
  const matches = apps.filter(
    (app) =>
      app.name.toLowerCase().includes(q) ||
      app.category.toLowerCase().includes(q) ||
      app.type.toLowerCase().includes(q) ||
      app.description.toLowerCase().includes(q) ||
      app.url.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
            Results for &ldquo;{query}&rdquo;
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            <span className="tabular-nums">{matches.length}</span>{' '}
            {matches.length === 1 ? 'match' : 'matches'} found
          </p>
        </div>

        <button
          type="button"
          onClick={onClearSearch}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1E1F20] transition-colors"
        >
          <X className="w-3.5 h-3.5" />
          <span>Clear search</span>
        </button>
      </div>

      {matches.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-2">
          <Search className="w-8 h-8 mx-auto text-slate-400" />
          <p className="font-display font-semibold text-slate-900 dark:text-slate-100">
            No apps or websites matched &ldquo;{query}&rdquo;
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Try searching by another name, category, or keyword.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-4">
          {matches.map((app) => (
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
};
