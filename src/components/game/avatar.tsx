'use client';

import type { EmotionLevel } from '@/lib/types';
import { EMOTION_AVATARS } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface AvatarProps {
  emotion: EmotionLevel;
  className?: string;
}

export function Avatar({ emotion, className }: AvatarProps) {
  return (
    <div className={cn('relative', className)}>
      <div
        className={cn(
          'h-24 w-24 overflow-hidden rounded-full border-4 shadow-lg transition-all duration-500',
          emotion === 'angry' && 'border-red-400 shadow-red-200',
          emotion === 'upset' && 'border-red-300 shadow-red-100',
          emotion === 'displeased' && 'border-amber-300 shadow-amber-100',
          emotion === 'softening' && 'border-lime-300 shadow-lime-100',
          emotion === 'happy' && 'border-pink-300 shadow-pink-100',
        )}
      >
        <img
          src={EMOTION_AVATARS[emotion]}
          alt={`表情: ${emotion}`}
          className="h-full w-full object-cover transition-all duration-500"
        />
      </div>
      {/* Emotion indicator dots */}
      <div className="absolute -bottom-1 left-1/2 flex -translate-x-1/2 gap-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <span
            key={i}
            className={cn(
              'h-1.5 w-1.5 rounded-full transition-all duration-300',
              i <= emotionToIndex(emotion)
                ? 'bg-primary opacity-100'
                : 'bg-gray-300 opacity-40',
            )}
          />
        ))}
      </div>
    </div>
  );
}

function emotionToIndex(emotion: EmotionLevel): number {
  const map: Record<EmotionLevel, number> = {
    angry: 0,
    upset: 1,
    displeased: 2,
    softening: 3,
    happy: 4,
  };
  return map[emotion];
}
