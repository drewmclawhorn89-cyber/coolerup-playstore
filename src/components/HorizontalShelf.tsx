import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { StoreApp } from '../types/store';
import { AppCard } from './AppCard';

interface HorizontalShelfProps {
  title: string;
  subtitle?: string;
  apps: StoreApp[];
  onSelectApp: (app: StoreApp) => void;
  onToggleFavorite: (app: StoreApp) => void;
  onSeeAll?: () => void;
}

export const HorizontalShelf: React.FC<HorizontalShelfProps> = ({
  title,
  subtitle,
  apps,
  onSelectApp,
  onToggleFavorite,
  onSeeAll,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (apps.length === 0) return null;

  const scrollByAmount = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const offset = direction === 'left' ? -340 : 340;
    el.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between gap-4 px-1">
        <div className="min-w-0">
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight truncate">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onSeeAll && (
            <button
              type="button"
              onClick={onSeeAll}
              className="px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold text-[#01875F] dark:text-[#6DD58C] hover:bg-[#01875F]/10 transition-colors whitespace-nowrap"
            >
              See all
            </button>
          )}
          <div className="hidden sm:flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollByAmount('left')}
              aria-label={`Scroll ${title} left`}
              className="w-8 h-8 flex items-center justify-center rounded-full border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1E1F20] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount('right')}
              aria-label={`Scroll ${title} right`}
              className="w-8 h-8 flex items-center justify-center rounded-full border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1E1F20] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex items-stretch gap-2 sm:gap-3 overflow-x-auto scrollbar-none pb-2 -mx-1 px-1 scroll-smooth"
      >
        {apps.map((app) => (
          <AppCard
            key={app.id}
            app={app}
            onSelect={onSelectApp}
            onToggleFavorite={onToggleFavorite}
            compact
          />
        ))}
      </div>
    </section>
  );
};
