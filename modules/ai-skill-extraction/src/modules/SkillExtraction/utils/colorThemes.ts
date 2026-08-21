import { SkillCategory } from '../types/skill.types';

export interface CategoryTheme {
  name: SkillCategory;
  color: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  gradient: string;
  glow: string;
  iconName: string;
  accentHex: string;
}

export const CATEGORY_THEMES: Record<SkillCategory, CategoryTheme> = {
  'Programming Languages': {
    name: 'Programming Languages',
    color: 'violet',
    badgeBg: 'bg-violet-500/10 dark:bg-violet-500/15',
    badgeText: 'text-violet-700 dark:text-violet-300',
    badgeBorder: 'border-violet-500/30',
    gradient: 'from-violet-500 to-indigo-600',
    glow: 'shadow-violet-500/20',
    iconName: 'Code2',
    accentHex: '#8b5cf6',
  },
  'Frameworks & Libraries': {
    name: 'Frameworks & Libraries',
    color: 'cyan',
    badgeBg: 'bg-cyan-500/10 dark:bg-cyan-500/15',
    badgeText: 'text-cyan-700 dark:text-cyan-300',
    badgeBorder: 'border-cyan-500/30',
    gradient: 'from-cyan-500 to-blue-600',
    glow: 'shadow-cyan-500/20',
    iconName: 'Layers',
    accentHex: '#06b6d4',
  },
  'Databases': {
    name: 'Databases',
    color: 'emerald',
    badgeBg: 'bg-emerald-500/10 dark:bg-emerald-500/15',
    badgeText: 'text-emerald-700 dark:text-emerald-300',
    badgeBorder: 'border-emerald-500/30',
    gradient: 'from-emerald-500 to-teal-600',
    glow: 'shadow-emerald-500/20',
    iconName: 'Database',
    accentHex: '#10b981',
  },
  'Cloud/DevOps': {
    name: 'Cloud/DevOps',
    color: 'sky',
    badgeBg: 'bg-sky-500/10 dark:bg-sky-500/15',
    badgeText: 'text-sky-700 dark:text-sky-300',
    badgeBorder: 'border-sky-500/30',
    gradient: 'from-sky-500 to-indigo-500',
    glow: 'shadow-sky-500/20',
    iconName: 'Cloud',
    accentHex: '#0284c7',
  },
  'Tools': {
    name: 'Tools',
    color: 'amber',
    badgeBg: 'bg-amber-500/10 dark:bg-amber-500/15',
    badgeText: 'text-amber-700 dark:text-amber-300',
    badgeBorder: 'border-amber-500/30',
    gradient: 'from-amber-500 to-orange-600',
    glow: 'shadow-amber-500/20',
    iconName: 'Wrench',
    accentHex: '#f59e0b',
  },
  'Soft Skills': {
    name: 'Soft Skills',
    color: 'rose',
    badgeBg: 'bg-rose-500/10 dark:bg-rose-500/15',
    badgeText: 'text-rose-700 dark:text-rose-300',
    badgeBorder: 'border-rose-500/30',
    gradient: 'from-rose-500 to-pink-600',
    glow: 'shadow-rose-500/20',
    iconName: 'HeartHandshake',
    accentHex: '#f43f5e',
  },
  'Other Skills': {
    name: 'Other Skills',
    color: 'purple',
    badgeBg: 'bg-purple-500/10 dark:bg-purple-500/15',
    badgeText: 'text-purple-700 dark:text-purple-300',
    badgeBorder: 'border-purple-500/30',
    gradient: 'from-purple-500 to-indigo-600',
    glow: 'shadow-purple-500/20',
    iconName: 'Sparkles',
    accentHex: '#a855f7',
  },
};

export const ALL_CATEGORIES: SkillCategory[] = [
  'Programming Languages',
  'Frameworks & Libraries',
  'Databases',
  'Cloud/DevOps',
  'Tools',
  'Soft Skills',
  'Other Skills',
];

export function getConfidenceBadgeColor(confidence: number): {
  bg: string;
  text: string;
  border: string;
  barColor: string;
  label: string;
} {
  if (confidence >= 88) {
    return {
      bg: 'bg-emerald-500/15',
      text: 'text-emerald-400',
      border: 'border-emerald-500/30',
      barColor: 'bg-emerald-500',
      label: 'High Match',
    };
  }
  if (confidence >= 70) {
    return {
      bg: 'bg-cyan-500/15',
      text: 'text-cyan-400',
      border: 'border-cyan-500/30',
      barColor: 'bg-cyan-500',
      label: 'Strong Match',
    };
  }
  return {
    bg: 'bg-amber-500/15',
    text: 'text-amber-400',
    border: 'border-amber-500/30',
    barColor: 'bg-amber-500',
    label: 'Moderate',
  };
}
