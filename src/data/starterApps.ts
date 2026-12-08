import { AppCategory, StoreApp } from '../types/store';

export const STARTER_APPS: StoreApp[] = [
  {
    id: 'starter-youtube',
    name: 'YouTube',
    type: 'Website',
    url: 'https://youtube.com',
    category: 'Entertainment',
    description:
      'Watch videos, music, tutorials, live streams, and creators from around the world in one place.',
    rating: 4.8,
    iconMode: 'emoji',
    iconEmoji: '▶️',
    iconColor: '#E11D48',
    iconImage: '',
    isFavorite: true,
    createdAt: 1733600006000,
    updatedAt: 1733600006000,
  },
  {
    id: 'starter-google',
    name: 'Google',
    type: 'Website',
    url: 'https://google.com',
    category: 'Tools',
    description:
      'Search the web instantly for answers, images, news, maps, and helpful everyday tools.',
    rating: 4.9,
    iconMode: 'emoji',
    iconEmoji: '🔍',
    iconColor: '#2563EB',
    iconImage: '',
    isFavorite: true,
    createdAt: 1733600005000,
    updatedAt: 1733600005000,
  },
  {
    id: 'starter-cool-math-games',
    name: 'Cool Math Games',
    type: 'Website',
    url: 'https://coolmathgames.com',
    category: 'Games',
    description:
      'Play hundreds of brain-training logic puzzles, strategy challenges, and classic arcade games.',
    rating: 4.6,
    iconMode: 'emoji',
    iconEmoji: '🎮',
    iconColor: '#EA580C',
    iconImage: '',
    isFavorite: false,
    createdAt: 1733600004000,
    updatedAt: 1733600004000,
  },
  {
    id: 'starter-spotify',
    name: 'Spotify',
    type: 'App',
    url: 'https://spotify.com',
    category: 'Music',
    description:
      'Stream millions of songs, curated playlists, albums, and podcasts tailored to your taste.',
    rating: 4.8,
    iconMode: 'emoji',
    iconEmoji: '🎧',
    iconColor: '#16A34A',
    iconImage: '',
    isFavorite: true,
    createdAt: 1733600003000,
    updatedAt: 1733600003000,
  },
  {
    id: 'starter-tiktok',
    name: 'TikTok',
    type: 'App',
    url: 'https://tiktok.com',
    category: 'Social',
    description:
      'Discover short-form videos, trending challenges, creative edits, and communities you love.',
    rating: 4.5,
    iconMode: 'emoji',
    iconEmoji: '🎬',
    iconColor: '#18181B',
    iconImage: '',
    isFavorite: false,
    createdAt: 1733600002000,
    updatedAt: 1733600002000,
  },
  {
    id: 'starter-khan-academy',
    name: 'Khan Academy',
    type: 'Website',
    url: 'https://khanacademy.org',
    category: 'School',
    description:
      'Free world-class lessons and interactive practice for math, science, computing, and history.',
    rating: 4.9,
    iconMode: 'emoji',
    iconEmoji: '🎓',
    iconColor: '#0D9488',
    iconImage: '',
    isFavorite: false,
    createdAt: 1733600001000,
    updatedAt: 1733600001000,
  },
];

export const EMOJI_PRESETS = [
  '▶️',
  '🔍',
  '🎮',
  '🎧',
  '🎬',
  '🎓',
  '🌐',
  '⚡',
  '💬',
  '🎵',
  '📚',
  '🛠️',
  '🚀',
  '🎨',
  '📸',
  '📝',
  '🏆',
  '🧩',
  '💡',
  '🌟',
  '🕹️',
  '📺',
  '🧠',
  '❤️',
];

export const COLOR_PRESETS = [
  '#01875F', // Play Green
  '#2563EB', // Cobalt Blue
  '#E11D48', // Crimson
  '#EA580C', // Tangerine
  '#7C3AED', // Violet
  '#0D9488', // Teal
  '#16A34A', // Emerald
  '#D97706', // Amber
  '#DB2777', // Rose
  '#18181B', // Charcoal
  '#0284C7', // Sky
  '#4F46E5', // Indigo
];

export const CATEGORY_META: Record<
  AppCategory,
  { tagline: string; accentColor: string; surfaceTint: string }
> = {
  Games: {
    tagline: 'Arcade, puzzles, and interactive play',
    accentColor: '#EA580C',
    surfaceTint: 'bg-orange-50/70 dark:bg-orange-950/25',
  },
  Social: {
    tagline: 'Communities, feeds, and messaging',
    accentColor: '#DB2777',
    surfaceTint: 'bg-pink-50/70 dark:bg-pink-950/25',
  },
  School: {
    tagline: 'Study guides, courses, and reference',
    accentColor: '#0D9488',
    surfaceTint: 'bg-teal-50/70 dark:bg-teal-950/25',
  },
  Tools: {
    tagline: 'Search, utilities, and productivity',
    accentColor: '#2563EB',
    surfaceTint: 'bg-blue-50/70 dark:bg-blue-950/25',
  },
  Entertainment: {
    tagline: 'Video, streaming, and shows',
    accentColor: '#E11D48',
    surfaceTint: 'bg-rose-50/70 dark:bg-rose-950/25',
  },
  Music: {
    tagline: 'Songs, playlists, and podcasts',
    accentColor: '#16A34A',
    surfaceTint: 'bg-emerald-50/70 dark:bg-emerald-950/25',
  },
};
