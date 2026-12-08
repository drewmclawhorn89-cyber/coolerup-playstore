import React from 'react';
import { Heart, Star } from 'lucide-react';
import { StoreApp } from '../types/store';
import { AppIcon } from './AppIcon';

interface AppCardProps {
  app: StoreApp;
  onSelect: (app: StoreApp) => void;
  onToggleFavorite: (app: StoreApp) => void;
  compact?: boolean;
}

export const AppCard: React.FC<AppCardProps> = ({
  app,
  onSelect,
  onToggleFavorite,
  compact = false,
}) => {
  return (
    <div
      className={`group relative flex flex-col rounded-2xl p-3 transition-all duration-150 hover:bg-slate-100/80 dark:hover:bg-[#1E1F20] hover:-translate-y-0.5 ${
        compact ? 'w-[144px] sm:w-[160px] shrink-0' : 'w-full'
      }`}
    >
      {/* Favorite Heart Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite(app);
        }}
        aria-label={
          app.isFavorite
            ? `Remove ${app.name} from favorites`
            : `Add ${app.name} to favorites`
        }
        title={app.isFavorite ? 'Pinned to Favorites' : 'Pin to Favorites'}
        className={`absolute top-2 right-2 z-10 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01875F] ${
          app.isFavorite
            ? 'bg-white/95 dark:bg-[#282A2C]/95 text-rose-500 shadow-sm opacity-100'
            : 'bg-white/85 dark:bg-[#282A2C]/85 text-slate-400 hover:text-rose-500 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 shadow-sm'
        }`}
      >
        <Heart
          className={`w-4 h-4 transition-transform active:scale-90 ${
            app.isFavorite ? 'fill-rose-500 text-rose-500' : ''
          }`}
        />
      </button>

      {/* Main Tappable Area */}
      <button
        type="button"
        onClick={() => onSelect(app)}
        className="flex flex-col items-start text-left w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01875F] rounded-xl"
      >
        <AppIcon
          name={app.name}
          iconMode={app.iconMode}
          iconEmoji={app.iconEmoji}
          iconColor={app.iconColor}
          iconImage={app.iconImage}
          size="md"
          className="mb-3 transition-transform duration-150 group-hover:scale-[1.03]"
        />

        <h3 className="font-display text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-slate-100 leading-snug line-clamp-1 w-full">
          {app.name}
        </h3>

        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate w-full">
          <span className="truncate">{app.category}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{app.type}</span>
        </div>

        <div className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-300 tabular-nums">
          <span>{app.rating.toFixed(1)}</span>
          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
        </div>
      </button>
    </div>
  );
};
