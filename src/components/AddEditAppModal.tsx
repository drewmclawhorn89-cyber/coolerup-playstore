import React, { useEffect, useState } from 'react';
import { Heart, Star, Upload, X } from 'lucide-react';
import { COLOR_PRESETS, EMOJI_PRESETS } from '../data/starterApps';
import {
  AppCategory,
  AppType,
  CATEGORIES,
  IconMode,
  isSafeHttpUrl,
  normalizeUrl,
  StoreApp,
  StoreAppInput,
  VALIDATION_LIMITS,
} from '../types/store';
import { resizeIconImage } from '../utils/imageResize';
import { AppIcon } from './AppIcon';

interface AddEditAppModalProps {
  isOpen: boolean;
  editingApp: StoreApp | null;
  isSignedIn: boolean;
  onClose: () => void;
  onSave: (input: StoreAppInput, editingId?: string) => Promise<void> | void;
}

const DEFAULT_FORM: StoreAppInput = {
  name: '',
  type: 'Website',
  url: '',
  category: 'Tools',
  description: '',
  rating: 5,
  iconMode: 'emoji',
  iconEmoji: '🌐',
  iconColor: '#01875F',
  iconImage: '',
  isFavorite: false,
};

export const AddEditAppModal: React.FC<AddEditAppModalProps> = ({
  isOpen,
  editingApp,
  isSignedIn,
  onClose,
  onSave,
}) => {
  const [form, setForm] = useState<StoreAppInput>(DEFAULT_FORM);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingApp) {
      setForm({
        name: editingApp.name,
        type: editingApp.type,
        url: editingApp.url,
        category: editingApp.category,
        description: editingApp.description,
        rating: editingApp.rating,
        iconMode: editingApp.iconMode,
        iconEmoji: editingApp.iconEmoji || '🌐',
        iconColor: editingApp.iconColor || '#01875F',
        iconImage: editingApp.iconImage || '',
        isFavorite: editingApp.isFavorite,
      });
    } else {
      setForm(DEFAULT_FORM);
    }
    setError('');
    setSubmitting(false);
  }, [isOpen, editingApp]);

  if (!isOpen) return null;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setError('');
      const resized = await resizeIconImage(file);
      setForm((prev) => ({
        ...prev,
        iconMode: 'image',
        iconImage: resized,
      }));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to process image upload.'
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedName = form.name.trim();
    if (!trimmedName) {
      setError('Please enter a name for your app or website.');
      return;
    }
    if (trimmedName.length > VALIDATION_LIMITS.NAME_MAX) {
      setError(`Name must be ${VALIDATION_LIMITS.NAME_MAX} characters or less.`);
      return;
    }

    const normalizedUrl = normalizeUrl(form.url);
    if (
      !normalizedUrl ||
      !isSafeHttpUrl(normalizedUrl) ||
      !VALIDATION_LIMITS.URL_PATTERN.test(normalizedUrl)
    ) {
      setError('Please enter a valid link (for example: https://youtube.com).');
      return;
    }
    if (normalizedUrl.length > VALIDATION_LIMITS.URL_MAX) {
      setError(`URL must be ${VALIDATION_LIMITS.URL_MAX} characters or less.`);
      return;
    }

    if (form.iconMode === 'image' && !form.iconImage) {
      setError('Please upload a picture or switch to Emoji / Color icon.');
      return;
    }

    setSubmitting(true);
    try {
      await onSave(
        {
          ...form,
          name: trimmedName,
          url: normalizedUrl,
          description: form.description.trim(),
        },
        editingApp?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save item.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-app-modal-title"
    >
      <div className="w-full sm:max-w-xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-slate-800 shadow-2xl">
        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white/95 dark:bg-[#1E1F20]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
          <h2
            id="add-app-modal-title"
            className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100"
          >
            {editingApp ? `Edit ${editingApp.name}` : 'Add App or Website'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-[#282A2C] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Live Icon & Card Preview */}
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-slate-800">
            <AppIcon
              name={form.name || 'My App'}
              iconMode={form.iconMode}
              iconEmoji={form.iconEmoji}
              iconColor={form.iconColor}
              iconImage={form.iconImage}
              size="md"
            />
            <div className="min-w-0 flex-1">
              <p className="font-display text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                {form.name || 'App Name Preview'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {form.category} · {form.type} · {form.rating.toFixed(1)} ★
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-xs sm:text-sm font-medium text-rose-700 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          {/* Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="app-name"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Name
            </label>
            <input
              id="app-name"
              type="text"
              required
              maxLength={VALIDATION_LIMITS.NAME_MAX}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="YouTube"
              className="w-full h-11 px-3.5 rounded-xl bg-slate-100 dark:bg-[#131314] text-sm text-slate-900 dark:text-slate-100 border border-transparent focus:border-[#01875F] focus:bg-white dark:focus:bg-[#282A2C] focus:outline-none transition-colors"
            />
          </div>

          {/* Type & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Type
              </span>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#131314]">
                {(['Website', 'App'] as AppType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setForm({ ...form, type: t })}
                    className={`h-9 rounded-lg text-xs font-semibold transition-colors ${
                      form.type === t
                        ? 'bg-white dark:bg-[#282A2C] text-[#01875F] dark:text-[#6DD58C] shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="app-category"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Category
              </label>
              <select
                id="app-category"
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as AppCategory })
                }
                className="w-full h-11 px-3.5 rounded-xl bg-slate-100 dark:bg-[#131314] text-sm font-medium text-slate-900 dark:text-slate-100 border border-transparent focus:border-[#01875F] focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Link / URL */}
          <div className="space-y-1.5">
            <label
              htmlFor="app-url"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Link / URL
            </label>
            <input
              id="app-url"
              type="text"
              required
              maxLength={VALIDATION_LIMITS.URL_MAX}
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              placeholder="https://youtube.com"
              className="w-full h-11 px-3.5 rounded-xl bg-slate-100 dark:bg-[#131314] text-sm text-slate-900 dark:text-slate-100 border border-transparent focus:border-[#01875F] focus:bg-white dark:focus:bg-[#282A2C] focus:outline-none transition-colors"
            />
          </div>

          {/* Icon Picker: Emoji OR Color OR Upload Picture */}
          <div className="space-y-3">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Icon
            </span>

            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#131314]">
              {(
                [
                  { id: 'emoji', label: 'Emoji' },
                  { id: 'color', label: 'Color' },
                  { id: 'image', label: 'Upload Picture' },
                ] as { id: IconMode; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setForm({ ...form, iconMode: m.id })}
                  className={`h-9 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap px-2 ${
                    form.iconMode === m.id
                      ? 'bg-white dark:bg-[#282A2C] text-[#01875F] dark:text-[#6DD58C] shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {form.iconMode === 'emoji' && (
              <div className="space-y-3">
                <div className="grid grid-cols-8 gap-1.5">
                  {EMOJI_PRESETS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setForm({ ...form, iconEmoji: emoji })}
                      className={`h-10 rounded-xl text-xl flex items-center justify-center transition-all ${
                        form.iconEmoji === emoji
                          ? 'bg-[#01875F]/15 ring-2 ring-[#01875F] scale-105'
                          : 'bg-slate-100 dark:bg-[#131314] hover:bg-slate-200 dark:hover:bg-[#282A2C]'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <label
                    htmlFor="custom-emoji"
                    className="text-xs text-slate-500 dark:text-slate-400 shrink-0"
                  >
                    Or type any emoji:
                  </label>
                  <input
                    id="custom-emoji"
                    type="text"
                    maxLength={8}
                    value={form.iconEmoji}
                    onChange={(e) =>
                      setForm({ ...form, iconEmoji: e.target.value })
                    }
                    className="w-24 h-9 px-3 rounded-lg bg-slate-100 dark:bg-[#131314] text-center text-base focus:outline-none focus:ring-2 focus:ring-[#01875F]"
                  />
                </div>
              </div>
            )}

            {(form.iconMode === 'emoji' || form.iconMode === 'color') && (
              <div className="space-y-2">
                <span className="block text-xs text-slate-500 dark:text-slate-400">
                  Background color
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {COLOR_PRESETS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setForm({ ...form, iconColor: color })}
                      aria-label={`Select color ${color}`}
                      className={`w-8 h-8 rounded-full transition-transform ${
                        form.iconColor.toLowerCase() === color.toLowerCase()
                          ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-[#1E1F20] scale-110'
                          : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                  <label
                    className="w-8 h-8 rounded-full border border-slate-300 dark:border-slate-600 overflow-hidden cursor-pointer flex items-center justify-center text-[10px] font-bold text-slate-500"
                    title="Pick custom color"
                  >
                    <input
                      type="color"
                      value={form.iconColor}
                      onChange={(e) =>
                        setForm({ ...form, iconColor: e.target.value })
                      }
                      className="sr-only"
                    />
                    +
                  </label>
                </div>
              </div>
            )}

            {form.iconMode === 'image' && (
              <div className="space-y-2">
                <label className="flex flex-col items-center justify-center gap-2 p-5 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-[#01875F] bg-slate-50 dark:bg-[#131314] cursor-pointer transition-colors">
                  <Upload className="w-6 h-6 text-[#01875F]" />
                  <span className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
                    {form.iconImage
                      ? 'Picture ready — click to replace'
                      : 'Click to upload an icon picture'}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    PNG, JPG, or WebP (automatically cropped to squircle)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label
              htmlFor="app-description"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Description
            </label>
            <textarea
              id="app-description"
              rows={3}
              maxLength={VALIDATION_LIMITS.DESCRIPTION_MAX}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Write what it does..."
              className="w-full p-3.5 rounded-xl bg-slate-100 dark:bg-[#131314] text-sm text-slate-900 dark:text-slate-100 border border-transparent focus:border-[#01875F] focus:bg-white dark:focus:bg-[#282A2C] focus:outline-none transition-colors resize-none"
            />
          </div>

          {/* Star Rating & Favorite */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Star Rating
              </span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setForm({ ...form, rating: star })}
                    aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-[#282A2C] transition-colors"
                  >
                    <Star
                      className={`w-6 h-6 transition-transform active:scale-90 ${
                        star <= form.rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300 dark:text-slate-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                setForm((prev) => ({ ...prev, isFavorite: !prev.isFavorite }))
              }
              className={`min-h-[44px] px-4 rounded-xl border inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold transition-colors ${
                form.isFavorite
                  ? 'border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#282A2C]'
              }`}
            >
              <Heart
                className={`w-4 h-4 ${
                  form.isFavorite ? 'fill-rose-500 text-rose-500' : ''
                }`}
              />
              <span>Pin to Favorites</span>
            </button>
          </div>

          {/* Save Footer */}
          <div className="space-y-3 pt-3 border-t border-slate-200/80 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isSignedIn
                ? 'Saved apps and websites appear immediately for everyone in My Play Store.'
                : 'Saved apps and websites appear for everyone. Sign in with Google when you click Save.'}
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#282A2C] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] px-7 rounded-xl bg-[#01875F] hover:bg-[#01704F] disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-colors"
              >
                {submitting
                  ? 'Saving...'
                  : isSignedIn
                  ? 'Save'
                  : 'Sign in & Save'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
