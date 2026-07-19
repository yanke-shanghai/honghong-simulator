'use client';

import { useRef, useState, useCallback } from 'react';

interface HintPanelProps {
  hintText: string;
  audioUri: string | null;
  onClose: () => void;
}

export function HintPanel({ hintText, audioUri, onClose }: HintPanelProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handlePlayAudio = useCallback(() => {
    if (!audioUri) return;

    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
      setIsPlaying(false);
      return;
    }

    const audio = new Audio(audioUri);
    audioRef.current = audio;
    setIsPlaying(true);
    audio.onended = () => {
      setIsPlaying(false);
      audioRef.current = null;
    };
    audio.play().catch(() => setIsPlaying(false));
  }, [audioUri, isPlaying]);

  return (
    <div className="mx-4 mb-2 rounded-2xl border border-primary/20 bg-primary/5 p-4 backdrop-blur-sm">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg">💡</span>
          <span className="text-sm font-medium text-primary">哄人建议</span>
        </div>
        <button
          onClick={onClose}
          className="text-xs text-text-secondary hover:text-text-primary"
        >
          关闭
        </button>
      </div>
      <p className="mb-3 text-sm leading-relaxed text-text-primary">
        {hintText}
      </p>
      {audioUri && (
        <button
          onClick={handlePlayAudio}
          className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs text-primary transition-all hover:bg-primary/20"
        >
          <span>{isPlaying ? '⏸️' : '▶️'}</span>
          <span>{isPlaying ? '暂停' : '播放语音'}</span>
        </button>
      )}
    </div>
  );
}
