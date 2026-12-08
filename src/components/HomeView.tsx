import React from 'react';
import { ExternalLink, Heart, Plus, Star } from 'lucide-react';
import {
  AppCategory,
  CATEGORIES,
  isSafeHttpUrl,
  StoreApp,
} from '../types/store';
import { AppIcon } from './AppIcon';
import { HorizontalShelf } from './HorizontalShelf';

interface HomeViewProps {
  apps: StoreApp[];
  onSelectApp: (app: StoreApp) => void;
  onToggleFavorite: (app: StoreApp) => void;
  onOpenAdd: () => void;
  onJumpToCategory: (category: AppCategory) => void;
}

const FEATURED_BANNER_IMAGE =
  '/src/assets/images/featured_play_banner_1796759713594.jpg';

export const HomeView: React.FC<HomeViewProps> = ({
  apps,
  onSelectApp,
  onToggleFavorite,
  onOpenAdd,
  onJumpToCategory,
}) => {
  const favorites = apps.filter((a) => a.isFavorite);
  const featuredApp = favorites[0] || apps[0] || null;

  const games = apps.filter((a) => a.category === 'Games');
  const websites = apps.filter((a) => a.type === 'Website');
  const tools = apps.filter((a) => a.category === 'Tools');

  // Extra category rows for categories beyond Games & Tools so every newly added app appears on Home
  const extraCategories: AppCategory[] = CATEGORIES.filter(
    (c) => c !== 'Games' && c !== 'Tools'
  );

  if (apps.length === 0) {
    return (
      <div className="py-16 text-center max-w-md mx-auto space-y-4">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#01875F]/10 text-[#01875F] flex items-center justify-center">
          <Plus className="w-8 h-8" />
        </div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
          Your Play Store is empty
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Add your favorite websites and apps to build your personal launcher and storefront.
        </p>
        <button
          type="button"
          onClick={onOpenAdd}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#01875F] hover:bg-[#01704F] text-white text-sm font-semibold transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Your First App
        </button>
      </div>
    );
  }

  const featuredSafeUrl =
    featuredApp && isSafeHttpUrl(featuredApp.url) ? featuredApp.url : '#';

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Big Featured Banner with Top Favorite App */}
      {featuredApp && (
        <section aria-label="Featured favorite app">
          <div
            onClick={() => onSelectApp(featuredApp)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectApp(featuredApp);
              }
            }}
            className="group relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-slate-900 text-white cursor-pointer shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01875F]"
          >
            {/* Background Artwork + Measured Contrast Scrim */}
            <img
              src={FEATURED_BANNER_IMAGE}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-slate-950/92 via-slate-950/75 to-slate-950/45"
            />

            <div className="relative z-10 p-6 sm:p-8 lg:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-start sm:items-center gap-5 max-w-2xl">
                <AppIcon
                  name={featuredApp.name}
                  iconMode={featuredApp.iconMode}
                  iconEmoji={featuredApp.iconEmoji}
                  iconColor={featuredApp.iconColor}
                  iconImage={featuredApp.iconImage}
                  size="lg"
                  className="shadow-lg"
                />

                <div className="space-y-2 min-w-0">
                  <p className="text-xs font-semibold tracking-wide text-[#6DD58C]">
                    {featuredApp.isFavorite ? 'Featured Favorite' : 'Featured Pick'}
                  </p>
                  <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white text-balance">
                    {featuredApp.name}
                  </h1>
                  <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-300">
                    <span>{featuredApp.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{featuredApp.type}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-white tabular-nums">
                      {featuredApp.rating.toFixed(1)}
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    </span>
                  </div>
                  {featuredApp.description && (
                    <p className="text-sm text-slate-200 line-clamp-2 leading-relaxed max-w-xl">
                      {featuredApp.description}
                    </p>
                  )}
                </div>
              </div>

              <div
                className="flex items-center gap-3 shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                <a
                  href={featuredSafeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-[#01875F] hover:bg-[#00A878] active:scale-[0.98] text-white text-sm font-semibold shadow-md transition-all whitespace-nowrap"
                >
                  <span>OPEN</span>
                  <ExternalLink className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={() => onToggleFavorite(featuredApp)}
                  aria-label={
                    featuredApp.isFavorite
                      ? 'Remove from favorites'
                      : 'Add to favorites'
                  }
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white transition-colors"
                >
                  <Heart
                    className={`w-5 h-5 ${
                      featuredApp.isFavorite ? 'fill-rose-400 text-rose-400' : ''
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Sideways Scrolling Shelves */}
      <HorizontalShelf
        title="My Favorites"
        subtitle="Pinned to the top of your store"
        apps={favorites}
        onSelectApp={onSelectApp}
        onToggleFavorite={onToggleFavorite}
      />

      <HorizontalShelf
        title="My Games"
        apps={games}
        onSelectApp={onSelectApp}
        onToggleFavorite={onToggleFavorite}
        onSeeAll={() => onJumpToCategory('Games')}
      />

      <HorizontalShelf
        title="My Websites"
        apps={websites}
        onSelectApp={onSelectApp}
        onToggleFavorite={onToggleFavorite}
      />

      <HorizontalShelf
        title="My Tools"
        apps={tools}
        onSelectApp={onSelectApp}
        onToggleFavorite={onToggleFavorite}
        onSeeAll={() => onJumpToCategory('Tools')}
      />

      {extraCategories.map((cat) => {
        const catApps = apps.filter((a) => a.category === cat);
        if (catApps.length === 0) return null;
        return (
          <HorizontalShelf
            key={cat}
            title={`My ${cat}`}
            apps={catApps}
            onSelectApp={onSelectApp}
            onToggleFavorite={onToggleFavorite}
            onSeeAll={() => onJumpToCategory(cat)}
          />
        );
      })}
    </div>
  );
};
