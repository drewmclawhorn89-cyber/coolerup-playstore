import React, { useState } from 'react';
import {
  ArrowLeft,
  Edit3,
  ExternalLink,
  Globe,
  Heart,
  Smartphone,
  Star,
  Trash2,
} from 'lucide-react';
import { isSafeHttpUrl, StoreApp } from '../types/store';
import { AppIcon } from './AppIcon';
import { HorizontalShelf } from './HorizontalShelf';

interface AppDetailViewProps {
  app: StoreApp;
  allApps: StoreApp[];
  canManage: boolean;
  isSignedIn: boolean;
  onRequestSignIn: () => void;
  onBack: () => void;
  onSelectApp: (app: StoreApp) => void;
  onEdit: (app: StoreApp) => void;
  onDelete: (app: StoreApp) => void;
  onToggleFavorite: (app: StoreApp) => void;
}

export const AppDetailView: React.FC<AppDetailViewProps> = ({
  app,
  allApps,
  canManage,
  isSignedIn,
  onRequestSignIn,
  onBack,
  onSelectApp,
  onEdit,
  onDelete,
  onToggleFavorite,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const safeUrl = isSafeHttpUrl(app.url) ? app.url : '#';

  const similarApps = allApps
    .filter(
      (other) =>
        other.id !== app.id &&
        (other.category === app.category || other.type === app.type)
    )
    .sort((a, b) => {
      const aSameCat = a.category === app.category ? 1 : 0;
      const bSameCat = b.category === app.category ? 1 : 0;
      if (bSameCat !== aSameCat) return bSameCat - aSameCat;
      return b.rating - a.rating;
    });

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Back bar */}
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[44px] px-3 -ml-3 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1E1F20] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back</span>
        </button>
      </div>

      {/* Hero App Header */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div className="flex items-start gap-5 sm:gap-6">
          <AppIcon
            name={app.name}
            iconMode={app.iconMode}
            iconEmoji={app.iconEmoji}
            iconColor={app.iconColor}
            iconImage={app.iconImage}
            size="lg"
          />

          <div className="space-y-2 min-w-0">
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 dark:text-slate-100 tracking-tight text-balance">
              {app.name}
            </h1>

            <div className="flex flex-wrap items-center gap-2 text-sm text-[#01875F] dark:text-[#6DD58C] font-semibold">
              <span>{app.category}</span>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 font-medium">
                {app.type === 'App' ? (
                  <Smartphone className="w-3.5 h-3.5" />
                ) : (
                  <Globe className="w-3.5 h-3.5" />
                )}
                {app.type}
              </span>
              {app.ownerName && (
                <>
                  <span aria-hidden="true" className="text-slate-400">
                    ·
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 font-normal">
                    Added by {app.ownerName}
                  </span>
                </>
              )}
            </div>

            {/* Star Rating Display */}
            <div className="flex items-center gap-2 pt-1">
              <span className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                {app.rating.toFixed(1)}
              </span>
              <div
                className="flex items-center gap-0.5"
                aria-label={`${app.rating} out of 5 stars`}
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= Math.round(app.rating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons: OPEN, Favorite, EDIT, DELETE */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 min-h-[48px] px-8 rounded-xl bg-[#01875F] hover:bg-[#01704F] active:scale-[0.98] text-white text-base font-semibold shadow-sm transition-all whitespace-nowrap"
          >
            <span>OPEN</span>
            <ExternalLink className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={() => onToggleFavorite(app)}
            aria-label={
              app.isFavorite ? 'Remove from favorites' : 'Pin to favorites'
            }
            className={`min-h-[48px] px-4 inline-flex items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-colors ${
              app.isFavorite
                ? 'border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1E1F20]'
            }`}
          >
            <Heart
              className={`w-4 h-4 ${
                app.isFavorite ? 'fill-rose-500 text-rose-500' : ''
              }`}
            />
            <span className="hidden sm:inline">
              {app.isFavorite ? 'Favorited' : 'Favorite'}
            </span>
          </button>

          {canManage ? (
            <>
              <button
                type="button"
                onClick={() => onEdit(app)}
                className="min-h-[48px] px-4 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1E1F20] text-sm font-semibold transition-colors"
              >
                <Edit3 className="w-4 h-4" />
                <span>EDIT</span>
              </button>

              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="min-h-[48px] px-4 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:border-rose-200 dark:hover:border-rose-900 text-sm font-semibold transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>DELETE</span>
              </button>
            </>
          ) : !isSignedIn ? (
            <button
              type="button"
              onClick={onRequestSignIn}
              className="min-h-[48px] px-4 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1E1F20] text-sm font-semibold transition-colors"
            >
              <Edit3 className="w-4 h-4" />
              <span>Sign in to Edit</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Inline Delete Confirmation */}
      {confirmDelete && (
        <div className="rounded-2xl border border-rose-200 dark:border-rose-900/70 bg-rose-50/80 dark:bg-rose-950/30 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-sm font-bold text-rose-900 dark:text-rose-200">
              Remove {app.name} from My Play Store?
            </h2>
            <p className="text-xs sm:text-sm text-rose-700 dark:text-rose-300 mt-0.5">
              This will remove it from the shared store for everyone.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="min-h-[40px] px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onDelete(app)}
              className="min-h-[40px] px-4 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors"
            >
              Yes, Delete
            </button>
          </div>
        </div>
      )}

      {/* About / Description */}
      <section className="pt-6 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
          About this {app.type.toLowerCase()}
        </h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl whitespace-pre-line">
          {app.description ||
            `Open ${app.name} directly from your personal Play Store.`}
        </p>
        <div className="pt-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400 break-all">
          Link:{' '}
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#01875F] dark:text-[#6DD58C] hover:underline"
          >
            {app.url}
          </a>
        </div>
      </section>

      {/* Similar Apps Row */}
      {similarApps.length > 0 && (
        <div className="pt-6 border-t border-slate-200/80 dark:border-slate-800">
          <HorizontalShelf
            title="Similar apps"
            subtitle={`More ${app.category} & ${app.type.toLowerCase()}s in your store`}
            apps={similarApps}
            onSelectApp={onSelectApp}
            onToggleFavorite={onToggleFavorite}
          />
        </div>
      )}
    </div>
  );
};
