'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useGame } from '@/hooks/use-game';
import { Avatar } from '@/components/game/avatar';
import { EmotionBar } from '@/components/game/emotion-bar';
import { MicButton } from '@/components/game/mic-button';
import { ChatBubble } from '@/components/game/chat-bubble';
import { HintPanel } from '@/components/game/hint-panel';
import { RewardImage } from '@/components/game/reward-image';
import { EMOTION_COLORS, EMOTION_LABELS } from '@/lib/constants';

export default function ChatPage() {
  const router = useRouter();
  const {
    phase,
    messages,
    patience,
    emotion,
    hintsRemaining,
    isLoading,
    isVictory,
    gameEnded,
    startGame,
    sendMessage,
    requestHint,
    finishGame,
    aiResponseText,
  } = useGame();

  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [hintText, setHintText] = useState('');
  const [hintAudioUri, setHintAudioUri] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showReward, setShowReward] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasNavigated = useRef(false);
  const prevPatienceRef = useRef(patience);

  // Read reason from sessionStorage
  useEffect(() => {
    console.log('Chat page useEffect', { phase });
    if (phase === 'start') {
      const stored = sessionStorage.getItem('game-reason');
      console.log('sessionStorage game-reason:', stored);
      if (stored) {
        sessionStorage.removeItem('game-reason');
        console.log('Calling startGame with:', stored);
        startGame(stored).catch((err) => {
          console.error('startGame failed:', err);
        });
      } else {
        console.log('No reason found, redirecting to /');
        router.replace('/');
      }
    }
  }, [phase, startGame, router]);

  // Auto-scroll to bottom
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, aiResponseText]);

  // Show reward when patience increases (user said something good)
  useEffect(() => {
    if (patience > prevPatienceRef.current && phase === 'chat') {
      setShowReward(true);
    }
    prevPatienceRef.current = patience;
  }, [patience, phase]);

  // Handle game end
  useEffect(() => {
    if (gameEnded && !hasNavigated.current) {
      hasNavigated.current = true;
      const timer = setTimeout(() => {
        finishGame();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [gameEnded, finishGame]);

  // Navigate to result when phase changes
  useEffect(() => {
    if (phase === 'result') {
      router.push('/result');
    }
  }, [phase, router]);

  // Play AI audio when it arrives
  const playAudio = useCallback(async (audioUri: string) => {
    if (!audioUri) return;
    setIsAiSpeaking(true);
    const audio = new Audio(audioUri);
    audioRef.current = audio;
    audio.onended = () => {
      setIsAiSpeaking(false);
      audioRef.current = null;
    };
    audio.onerror = () => {
      setIsAiSpeaking(false);
      audioRef.current = null;
    };
    try {
      await audio.play();
    } catch {
      setIsAiSpeaking(false);
    }
  }, []);

  const handleRecordingComplete = useCallback(async (text: string) => {
    if (isProcessing || gameEnded) return;
    setIsProcessing(true);

    try {
      const result = await sendMessage(text);
      if (result?.audioUri) {
        await playAudio(result.audioUri);
      }
    } finally {
      setIsProcessing(false);
    }
  }, [isProcessing, gameEnded, sendMessage, playAudio]);

  const handleRequestHint = useCallback(async () => {
    if (hintsRemaining <= 0) return;
    setShowHint(true);
    const hint = await requestHint();
    if (hint) {
      setHintText(hint);
      // Also get TTS for hint
      try {
        const ttsRes = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: hint }),
        });
        const ttsData = await ttsRes.json();
        setHintAudioUri(ttsData.audioUri || null);
      } catch {
        setHintAudioUri(null);
      }
    }
  }, [hintsRemaining, requestHint]);

  const handleCloseHint = useCallback(() => {
    setShowHint(false);
    setHintText('');
    setHintAudioUri(null);
  }, []);

  if (phase !== 'chat') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-game-bg">
        <div className="text-center">
          <div className="mb-4 text-4xl">💕</div>
          <p className="text-text-secondary">正在准备中...</p>
        </div>
      </div>
    );
  }

  const emotionColor = EMOTION_COLORS[emotion];
  const emotionLabel = EMOTION_LABELS[emotion];

  return (
    <div className="flex min-h-screen flex-col bg-game-bg">
      {/* Header: Avatar + Emotion Bar */}
      <div className="flex flex-col items-center px-4 pt-6 pb-3">
        <Avatar emotion={emotion} />
        <div className="mt-3 flex items-center gap-2">
          <span
            className="text-sm font-medium"
            style={{ color: emotionColor }}
          >
            {emotionLabel}
          </span>
        </div>
        <EmotionBar patience={patience} className="mt-2 w-64" />
      </div>

      {/* Chat Area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-4"
      >
        <div className="mx-auto max-w-lg space-y-4">
          {messages.map((msg) => (
            <ChatBubble key={msg.id} message={msg} />
          ))}
          {isLoading && aiResponseText === '' && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-tl-sm bg-white/80 px-4 py-3 shadow-sm">
                <div className="flex gap-1">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-text-secondary/50" style={{ animationDelay: '0ms' }} />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-text-secondary/50" style={{ animationDelay: '150ms' }} />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-text-secondary/50" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          {aiResponseText && isLoading && (
            <div className="flex justify-start">
              <div className="max-w-[80%] rounded-2xl rounded-tl-sm bg-white/80 px-4 py-3 shadow-sm">
                <p className="text-sm leading-relaxed text-text-primary">
                  {aiResponseText}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Hint Panel */}
      {showHint && hintText && (
        <HintPanel
          hintText={hintText}
          audioUri={hintAudioUri}
          onClose={handleCloseHint}
        />
      )}

      {/* Reward Image */}
      <RewardImage
        show={showReward}
        onClose={() => setShowReward(false)}
      />

      {/* Bottom Controls */}
      <div className="border-t border-primary/10 bg-white/60 px-4 py-4 backdrop-blur-sm">
        <div className="mx-auto flex max-w-lg items-center justify-between">
          {/* Hint Button */}
          <button
            onClick={handleRequestHint}
            disabled={hintsRemaining <= 0 || isProcessing || isAiSpeaking}
            className="flex items-center gap-1.5 rounded-full bg-primary/10 px-4 py-2 text-sm text-primary transition-all hover:bg-primary/20 disabled:opacity-40"
          >
            <span>💡</span>
            <span>求助 ({hintsRemaining})</span>
          </button>

          {/* Mic Button */}
          <MicButton
            onRecordingComplete={handleRecordingComplete}
            disabled={isProcessing || isAiSpeaking || gameEnded}
          />

          {/* Spacer for balance */}
          <div className="w-20" />
        </div>
      </div>
    </div>
  );
}
