'use client';

import type { ChatMessage } from '@/lib/types';
import { cn } from '@/lib/utils';

interface ChatBubbleProps {
  message: ChatMessage;
}

export function ChatBubble({ message }: ChatBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div className={cn('flex', isUser ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[80%] rounded-2xl px-4 py-3 shadow-sm',
          isUser
            ? 'rounded-tr-sm bg-primary text-white'
            : 'rounded-tl-sm bg-white/80 text-text-primary',
        )}
      >
        <p className="text-sm leading-relaxed">{message.text}</p>
      </div>
    </div>
  );
}
