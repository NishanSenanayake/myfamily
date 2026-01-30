import { Smile, Coffee, Briefcase, Frown, Flame, Dumbbell, GraduationCap, Building2 } from 'lucide-react';
import type { Mood } from '../types';

interface MoodAvatarProps {
  mood: Mood;
  selected?: boolean;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

const moodConfig: Record<Mood, { icon: typeof Smile; color: string; bgColor: string; label: string }> = {
  Fine: {
    icon: Smile,
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    label: 'Fine',
  },
  Relaxing: {
    icon: Coffee,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    label: 'Relaxing',
  },
  Busy: {
    icon: Briefcase,
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
    label: 'Busy',
  },
  Sad: {
    icon: Frown,
    color: 'text-gray-600',
    bgColor: 'bg-gray-100',
    label: 'Sad',
  },
  Angry: {
    icon: Flame,
    color: 'text-red-600',
    bgColor: 'bg-red-100',
    label: 'Angry',
  },
  Gym: {
    icon: Dumbbell,
    color: 'text-purple-600',
    bgColor: 'bg-purple-100',
    label: 'Gym',
  },
  School: {
    icon: GraduationCap,
    color: 'text-cyan-600',
    bgColor: 'bg-cyan-100',
    label: 'School',
  },
  Work: {
    icon: Building2,
    color: 'text-slate-600',
    bgColor: 'bg-slate-100',
    label: 'Work',
  },
};

const sizeClasses = {
  sm: {
    container: 'w-16 h-16',
    icon: 'w-6 h-6',
    text: 'text-xs',
  },
  md: {
    container: 'w-20 h-20',
    icon: 'w-8 h-8',
    text: 'text-sm',
  },
  lg: {
    container: 'w-24 h-24',
    icon: 'w-10 h-10',
    text: 'text-base',
  },
};

export function MoodAvatar({ mood, selected = false, onClick, size = 'md' }: MoodAvatarProps) {
  const config = moodConfig[mood];
  const Icon = config.icon;
  const sizes = sizeClasses[size];

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${sizes.container} rounded-2xl ${config.bgColor} ${config.color} flex flex-col items-center justify-center gap-1 transition-all ${
        onClick ? 'cursor-pointer hover:scale-105' : ''
      } ${selected ? 'ring-4 ring-blue-500 scale-105' : ''}`}
    >
      <Icon className={sizes.icon} />
      <span className={`${sizes.text} font-medium`}>{config.label}</span>
    </button>
  );
}

export function getMoodConfig(mood: Mood) {
  return moodConfig[mood];
}
