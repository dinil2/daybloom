import {
  BookOpen,
  Briefcase,
  Droplets,
  Dumbbell,
  Footprints,
  Heart,
  Home,
  Languages,
  Laptop,
  Moon,
  PenLine,
  Phone,
  PiggyBank,
  Sparkles,
  Sprout,
  Sun,
  Target,
  Users,
  Wallet,
  Wind,
  Brain,
  Music,
  Plane,
  Star,
  Trophy,
  Compass,
} from 'lucide-react';

const ICON_MAP = {
  droplets: Droplets,
  dumbbell: Dumbbell,
  moon: Moon,
  wind: Wind,
  'book-open': BookOpen,
  laptop: Laptop,
  sun: Sun,
  sparkles: Sparkles,
  'piggy-bank': PiggyBank,
  phone: Phone,
  footprints: Footprints,
  'pen-line': PenLine,
  languages: Languages,
  home: Home,
  heart: Heart,
  brain: Brain,
  sprout: Sprout,
  wallet: Wallet,
  briefcase: Briefcase,
  users: Users,
  target: Target,
  music: Music,
  plane: Plane,
  star: Star,
  trophy: Trophy,
  compass: Compass,
};

export type IconName = keyof typeof ICON_MAP;

export const AVAILABLE_ICONS: IconName[] = Object.keys(ICON_MAP) as IconName[];

export function HabitIcon({ name, className = 'h-4 w-4' }: { name: string; className?: string }) {
  const Icon = ICON_MAP[name as IconName] ?? Sparkles;
  return <Icon className={className} strokeWidth={1.75} />;
}
