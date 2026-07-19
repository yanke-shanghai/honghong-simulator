'use client';

import { cn } from '@/lib/utils';

interface EmotionBarProps {
  patience: number;
  className?: string;
}

export function EmotionBar({ patience, className }: EmotionBarProps) {
  const clampedPatience = Math.max(0, Math.min(100, patience));

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span className="text-xs text-text-secondary">💔</span>
      <div className="relative h-3 flex-1 overflow-hidden rounded-full bg-gray-200/60">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{
            width: `${clampedPatience}%`,
            background: getGradient(clampedPatience),
          }}
        />
        {/* Glow effect */}
        <div
          className="absolute inset-0 rounded-full opacity-30 transition-all duration-700"
          style={{
            width: `${clampedPatience}%`,
            background: getGradient(clampedPatience),
            filter: 'blur(4px)',
          }}
        />
      </div>
      <span className="text-xs text-text-secondary">❤️</span>
    </div>
  );
}

function getGradient(patience: number): string {
  if (patience <= 20) return 'linear-gradient(90deg, #DC2626, #EF4444)';
  if (patience <= 40) return 'linear-gradient(90deg, #EF4444, #F97316)';
  if (patience <= 60) return 'linear-gradient(90deg, #F97316, #F59E0B)';
  if (patience <= 80) return 'linear-gradient(90deg, #84CC16, #22C55E)';
  return 'linear-gradient(90deg, #22C55E, #EC4899)';
}
