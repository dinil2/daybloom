export const APP_NAME = 'Daybloom';

export type AccentColor = 'green' | 'rose';
export type ThemeMode = 'light' | 'dark' | 'auto';
export type SceneMode = 'auto' | 'sunrise' | 'day' | 'sunset' | 'night';
export type ActiveScene = 'sunrise' | 'day' | 'sunset' | 'night';

export interface HabitPalette {
  key: string;
  label: string;
  bgLight: string;
  waveLight: string;
  waveLightTop: string;
  bgDark: string;
  waveDark: string;
  ring: string;
  flowerPetal: string;
  flowerCenter: string;
}

export const HABIT_PALETTES: Record<string, HabitPalette> = {
  blue: {
    key: 'blue',
    label: 'Water Blue',
    bgLight: '#EDF4FA',
    waveLight: '#C5DFF2',
    waveLightTop: '#D4E8F7',
    bgDark: '#1C2638',
    waveDark: '#263B57',
    ring: '#5A8FB8',
    flowerPetal: '#7FAFD4',
    flowerCenter: '#F6D36B',
  },
  peach: {
    key: 'peach',
    label: 'Warm Peach',
    bgLight: '#FBF1EC',
    waveLight: '#F0CFC0',
    waveLightTop: '#F5DDD2',
    bgDark: '#2D2123',
    waveDark: '#47302E',
    ring: '#D88062',
    flowerPetal: '#E89B7B',
    flowerCenter: '#FCE49E',
  },
  lavender: {
    key: 'lavender',
    label: 'Soft Lavender',
    bgLight: '#F1EFFA',
    waveLight: '#D0C9EE',
    waveLightTop: '#DED8F5',
    bgDark: '#232038',
    waveDark: '#363059',
    ring: '#8B7EC8',
    flowerPetal: '#A496DE',
    flowerCenter: '#FBE58D',
  },
  sage: {
    key: 'sage',
    label: 'Calm Sage',
    bgLight: '#EDF5EF',
    waveLight: '#C5E0CB',
    waveLightTop: '#D5E9D9',
    bgDark: '#1C2A24',
    waveDark: '#284235',
    ring: '#5C9E72',
    flowerPetal: '#82BE96',
    flowerCenter: '#F8E396',
  },
  tan: {
    key: 'tan',
    label: 'Warm Sand',
    bgLight: '#F7F1E7',
    waveLight: '#E5D2B8',
    waveLightTop: '#EDE0CD',
    bgDark: '#2B251E',
    waveDark: '#43382A',
    ring: '#B69160',
    flowerPetal: '#D6B17E',
    flowerCenter: '#FFF1C1',
  },
  steel: {
    key: 'steel',
    label: 'Steel Blue',
    bgLight: '#EEF2F7',
    waveLight: '#C6D5E6',
    waveLightTop: '#D6E1EE',
    bgDark: '#1E2533',
    waveDark: '#2D3A4F',
    ring: '#6280A8',
    flowerPetal: '#88A6CC',
    flowerCenter: '#F7DC88',
  },
  salmon: {
    key: 'salmon',
    label: 'Soft Salmon',
    bgLight: '#FBF0EE',
    waveLight: '#F1CBC3',
    waveLightTop: '#F6DBD5',
    bgDark: '#2F2024',
    waveDark: '#4B2E33',
    ring: '#D67C70',
    flowerPetal: '#EC9D92',
    flowerCenter: '#FCE79E',
  },
  blush: {
    key: 'blush',
    label: 'Petal Blush',
    bgLight: '#F9EEF3',
    waveLight: '#ECC8D8',
    waveLightTop: '#F3D8E4',
    bgDark: '#2D202C',
    waveDark: '#472E43',
    ring: '#C47094',
    flowerPetal: '#E498B8',
    flowerCenter: '#FCE59B',
  },
  mint: {
    key: 'mint',
    label: 'Fresh Mint',
    bgLight: '#EEF6F2',
    waveLight: '#C7E2D5',
    waveLightTop: '#D7ECE2',
    bgDark: '#1B2B27',
    waveDark: '#27433C',
    ring: '#589C80',
    flowerPetal: '#7FC2A6',
    flowerCenter: '#FBE595',
  },
  rose: {
    key: 'rose',
    label: 'Dusty Rose',
    bgLight: '#FBF0F4',
    waveLight: '#F0C6D6',
    waveLightTop: '#F6D8E3',
    bgDark: '#2E1F29',
    waveDark: '#4A2C3E',
    ring: '#CC6E94',
    flowerPetal: '#E692B4',
    flowerCenter: '#FBE69A',
  },
  leaf: {
    key: 'leaf',
    label: 'Meadow Leaf',
    bgLight: '#EFF6EC',
    waveLight: '#CBE3C2',
    waveLightTop: '#DAEBD3',
    bgDark: '#1E2C1E',
    waveDark: '#2D452C',
    ring: '#72A862',
    flowerPetal: '#94C484',
    flowerCenter: '#FCE490',
  },
  amber: {
    key: 'amber',
    label: 'Honey Amber',
    bgLight: '#FBF5E8',
    waveLight: '#EEDBB3',
    waveLightTop: '#F4E6C9',
    bgDark: '#2C261B',
    waveDark: '#463A26',
    ring: '#C6A256',
    flowerPetal: '#E4C276',
    flowerCenter: '#FFF0B8',
  },
  periwinkle: {
    key: 'periwinkle',
    label: 'Periwinkle',
    bgLight: '#EEF3FA',
    waveLight: '#C8D8F0',
    waveLightTop: '#D8E4F5',
    bgDark: '#1E2436',
    waveDark: '#2C3754',
    ring: '#6888C6',
    flowerPetal: '#8EAADF',
    flowerCenter: '#FBE38E',
  },
  stone: {
    key: 'stone',
    label: 'Warm Stone',
    bgLight: '#F3F2EE',
    waveLight: '#DDD9CC',
    waveLightTop: '#E7E4DA',
    bgDark: '#252524',
    waveDark: '#3A3A36',
    ring: '#969286',
    flowerPetal: '#BAB5A8',
    flowerCenter: '#F8E39A',
  },
};

export const EVENT_COLORS: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  terracotta: { bg: '#A56A54', text: '#FFFBF8', dot: '#C98268', label: 'Terracotta' },
  steel: { bg: '#5B748C', text: '#F7FAFC', dot: '#7391AD', label: 'Steel Blue' },
  rose: { bg: '#9F5C70', text: '#FFF8FA', dot: '#C2748B', label: 'Dusty Rose' },
  sage: { bg: '#587E68', text: '#F7FCF9', dot: '#719E84', label: 'Sage' },
  amber: { bg: '#9D8350', text: '#FFFDF7', dot: '#C4A568', label: 'Warm Amber' },
  lavender: { bg: '#6E659E', text: '#FAF9FF', dot: '#8D82C4', label: 'Lavender' },
  slate: { bg: '#5A677D', text: '#F7F9FC', dot: '#7888A3', label: 'Slate' },
};

export const MOOD_OPTIONS = [
  { value: 1, label: 'Rough', prompt: 'Be gentle with yourself today. Small steps count.', color: '#D67C70' },
  { value: 2, label: 'Low', prompt: 'A quiet day is still a good day. Take what you need.', color: '#D89A62' },
  { value: 3, label: 'Okay', prompt: 'Steady and present. Notice one small thing that felt nice.', color: '#C6B056' },
  { value: 4, label: 'Good', prompt: 'Lovely rhythm today. What helped it feel this way?', color: '#72A862' },
  { value: 5, label: 'Great', prompt: 'Keep this one for a rainy day. You earned this feeling.', color: '#5A9E84' },
] as const;

export const EXPENSE_CATEGORIES = [
  'Bills',
  'Food & Drink',
  'Shopping',
  'Fun',
  'Transport',
  'Health',
  'Other',
] as const;
