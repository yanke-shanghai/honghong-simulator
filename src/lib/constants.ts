import type { EmotionLevel } from './types';

export const MAX_HINTS = 3;

export const EMOTION_CONFIG: Record<EmotionLevel, {
  label: string;
  color: string;
  bgColor: string;
  avatar: string;
  range: [number, number];
}> = {
  angry: {
    label: '暴怒',
    color: '#DC2626',
    bgColor: '#FEE2E2',
    avatar: '/avatar-angry.jpeg',
    range: [0, 20],
  },
  upset: {
    label: '生气',
    color: '#EF4444',
    bgColor: '#FEE2E2',
    avatar: '/avatar-upset.jpeg',
    range: [21, 40],
  },
  displeased: {
    label: '不满',
    color: '#F59E0B',
    bgColor: '#FEF3C7',
    avatar: '/avatar-displeased.jpeg',
    range: [41, 60],
  },
  softening: {
    label: '缓和',
    color: '#84CC16',
    bgColor: '#ECFCCB',
    avatar: '/avatar-softening.jpeg',
    range: [61, 80],
  },
  happy: {
    label: '开心',
    color: '#EC4899',
    bgColor: '#FCE7F3',
    avatar: '/avatar-happy.jpeg',
    range: [81, 100],
  },
};

export const RANKS = ['青铜', '白银', '黄金', '王者'] as const;

export const EMOTION_COLORS: Record<EmotionLevel, string> = {
  angry: '#DC2626',
  upset: '#EF4444',
  displeased: '#F59E0B',
  softening: '#84CC16',
  happy: '#EC4899',
};

export const EMOTION_LABELS: Record<EmotionLevel, string> = {
  angry: '暴怒',
  upset: '生气',
  displeased: '不满',
  softening: '缓和',
  happy: '开心',
};

export const EMOTION_AVATARS: Record<EmotionLevel, string> = {
  angry: '/avatar-angry.jpeg',
  upset: '/avatar-upset.jpeg',
  displeased: '/avatar-displeased.jpeg',
  softening: '/avatar-softening.jpeg',
  happy: '/avatar-happy.jpeg',
};

export const STORAGE_KEY = 'honghong-game-history';

export function getEmotionFromPatience(patience: number): EmotionLevel {
  if (patience <= 20) return 'angry';
  if (patience <= 40) return 'upset';
  if (patience <= 60) return 'displeased';
  if (patience <= 80) return 'softening';
  return 'happy';
}
