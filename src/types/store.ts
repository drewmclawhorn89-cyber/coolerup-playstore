export type AppType = 'App' | 'Website';

export type AppCategory =
  | 'Games'
  | 'Social'
  | 'School'
  | 'Tools'
  | 'Entertainment'
  | 'Music';

export type IconMode = 'emoji' | 'color' | 'image';

export type NavTab = 'for-you' | 'top-charts' | 'categories' | 'library';

export const ADMIN_EMAIL = 'drewmclawhorn89@gmail.com';

export interface StoreApp {
  id: string;
  ownerId?: string;
  ownerName?: string;
  isPublic?: boolean;
  name: string;
  type: AppType;
  url: string;
  category: AppCategory;
  description: string;
  rating: number;
  iconMode: IconMode;
  iconEmoji: string;
  iconColor: string;
  iconImage: string;
  isFavorite: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface StoreAppInput {
  name: string;
  type: AppType;
  url: string;
  category: AppCategory;
  description: string;
  rating: number;
  iconMode: IconMode;
  iconEmoji: string;
  iconColor: string;
  iconImage: string;
  isFavorite: boolean;
}

export const CATEGORIES: AppCategory[] = [
  'Games',
  'Social',
  'School',
  'Tools',
  'Entertainment',
  'Music',
];

// Validation constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const VALIDATION_LIMITS = {
  NAME_MIN: 1,
  NAME_MAX: 80,
  URL_MIN: 8,
  URL_MAX: 500,
  URL_PATTERN: /^https?:\/\/.+/,
  DESCRIPTION_MAX: 1000,
  EMOJI_MAX: 16,
  COLOR_MIN: 4,
  COLOR_MAX: 20,
  COLOR_PATTERN: /^#[0-9a-fA-F]{3,8}$/,
  IMAGE_MAX: 60000,
  RATING_MIN: 1,
  RATING_MAX: 5,
} as const;

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
