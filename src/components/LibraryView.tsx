import React, { useMemo, useState } from 'react';
import { ExternalLink, Heart, Plus, Search, Star, X } from 'lucide-react';
import { isSafeHttpUrl, StoreApp } from '../types/store';
import { AppIcon } from './AppIcon';

interface LibraryViewProps {
  apps: StoreApp[];
  onSelectApp: (app: StoreApp) => void;
  onToggleFavorite: (app: StoreApp) => void;
  onOpenAdd: () => void;
}

type LibraryFilter = 'all' | 'favorites' | 'App' | 'Website';

export const LibraryView: React.FC<LibraryViewProps> = ({
  apps,
  onSelectApp,
  onToggleFavorite,
  onOpenAdd,
}) => {
  const [libraryQuery, setLibraryQuery] = useState('');
  const [filter, setFilter] = useState<LibraryFilter>('all');

  const filteredApps = useMemo(() => {
    const q = libraryQuery.trim().toLowerCase();
    return apps
      .filter((app) => {
        if (filter === 'favorites' && !app.isFavorite) return false;
        if (filter === 'App' && app.type !== 'App') return false;
        if (filter === 'Website' && app.type !== 'Website') return false;
        if (!q) return true;
        return (
          app.name.toLowerCase().includes(q) ||
          app.category.toLowerCase().includes(q) ||
          app.type.toLowerCase().includes(q) ||
          app.description.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1;
        return b.updatedAt - a.updatedAt;
      });
  }, [apps, libraryQuery, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            My Library
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            <span className="tabular-nums">{apps.length}</span> saved{' '}
            {apps.length === 1 ? 'app or website' : 'apps & websites'}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAdd}
          className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-xl bg-[#01875F] hover:bg-[#01704F] text-white text-sm font-semibold transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add App or Website</span>
        </button>
      </div>

      {/* Fast Library Search & Filter Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={libraryQuery}
            onChange={(e) => setLibraryQuery(e.target.value)}
            placeholder="Find fast in My Library..."
            aria-label="Search My Library"
            className="w-full h-11 pl-10 pr-9 rounded-xl bg-slate-100 dark:bg-[#1E1F20] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 border border-transparent focus:border-[#01875F] focus:bg-white dark:focus:bg-[#282A2C] focus:outline-none transition-colors"
          />
          {libraryQuery && (
            <button
              type="button"
              onClick={() => setLibraryQuery('')}
              aria-label="Clear library search"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-[#1E1F20] overflow-x-auto scrollbar-none shrink-0">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'favorites', label: 'Favorites' },
              { id: 'App', label: 'Apps' },
              { id: 'Website', label: 'Websites' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white dark:bg-[#282A2C] text-[#01875F] dark:text-[#6DD58C] shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredApps.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center space-y-2">
          <p className="font-display font-semibold text-slate-900 dark:text-slate-100">
            No matching items found
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Try clearing your search or adding a new website or app.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredApps.map((app) => {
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
                className="flex items-center gap-4 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#1E1F20]/70 hover:border-[#01875F]/40 hover:shadow-sm transition-all cursor-pointer"
              >
                <AppIcon
                  name={app.name}
                  iconMode={app.iconMode}
                  iconEmoji={app.iconEmoji}
                  iconColor={app.iconColor}
                  iconImage={app.iconImage}
                  size="sm"
                />

                <div className="flex-1 min-w-0">
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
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
                  className="flex items-center gap-1.5 shrink-0"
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
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#01875F] hover:bg-[#01704F] text-white text-xs font-semibold transition-colors whitespace-nowrap"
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
