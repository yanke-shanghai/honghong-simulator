'use client';

import { useState, useCallback, useRef } from 'react';
import type { ChatMessage, EmotionLevel, GameResult, RoundComment } from '@/lib/types';
import { getEmotionFromPatience, MAX_HINTS } from '@/lib/constants';
import { saveResult } from '@/lib/storage';

interface UseGameReturn {
  phase: 'start' | 'chat' | 'result';
  reason: string;
  messages: ChatMessage[];
  patience: number;
  emotion: EmotionLevel;
  hintsUsed: number;
  hintsRemaining: number;
  roundCount: number;
  isVictory: boolean;
  isAiSpeaking: boolean;
  isLoading: boolean;
  result: GameResult | null;
  gameEnded: boolean;
  startGame: (reason: string) => Promise<void>;
  sendMessage: (text: string) => Promise<{ audioUri: string } | null>;
  requestHint: () => Promise<string | null>;
  finishGame: () => Promise<void>;
  resetGame: () => void;
  aiResponseText: string;
}

export function useGame(): UseGameReturn {
  const [phase, setPhase] = useState<'start' | 'chat' | 'result'>('start');
  const [reason, setReason] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [patience, setPatience] = useState(50);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isVictory, setIsVictory] = useState(false);
  const [result, setResult] = useState<GameResult | null>(null);
  const [aiResponseText, setAiResponseText] = useState('');
  const [gameEnded, setGameEnded] = useState(false);

  const roundCountRef = useRef(0);
  const patienceRef = useRef(50);
  const messagesRef = useRef<ChatMessage[]>([]);
  const reasonRef = useRef('');
  const hintsUsedRef = useRef(0);
  const isVictoryRef = useRef(false);

  const emotion = getEmotionFromPatience(patience);
  const hintsRemaining = MAX_HINTS - hintsUsed;

  const startGame = useCallback(async (gameReason: string) => {
    console.log('startGame called with:', gameReason);
    setReason(gameReason);
    reasonRef.current = gameReason;
    setIsLoading(true);
    setGameEnded(false);

    try {
      console.log('Calling /api/init...');
      const res = await fetch('/api/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: gameReason }),
      });
      const data = await res.json();
      console.log('/api/init response:', data);
      const initialPatience = data.patience ?? 50;

      setPatience(initialPatience);
      patienceRef.current = initialPatience;
      setPhase('chat');
      console.log('Phase set to chat');
      setMessages([]);
      messagesRef.current = [];
      roundCountRef.current = 0;
      setHintsUsed(0);
      hintsUsedRef.current = 0;
      setIsVictory(false);
      isVictoryRef.current = false;
      setResult(null);
      setAiResponseText('');

      // Get AI's first message
      console.log('Calling /api/chat for first message...');
      const chatRes = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [],
          reason: gameReason,
          patience: initialPatience,
        }),
      });
      console.log('/api/chat response status:', chatRes.status);

      const reader = chatRes.body?.getReader();
      const decoder = new TextDecoder();
      let fullText = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          fullText += decoder.decode(value, { stream: true });
        }
      }

      const cleanText = parseResponse(fullText);
      const { patienceDelta, isResolved } = parseMarkers(fullText);

      const newPatience = Math.max(0, Math.min(100, initialPatience + patienceDelta));
      setPatience(newPatience);
      patienceRef.current = newPatience;

      const aiMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: cleanText,
        timestamp: Date.now(),
      };

      setMessages([aiMessage]);
      messagesRef.current = [aiMessage];
      setAiResponseText(cleanText);

      if (isResolved) {
        setIsVictory(true);
        isVictoryRef.current = true;
      }
    } catch (error) {
      console.error('Start game error:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const sendMessage = useCallback(async (text: string): Promise<{ audioUri: string } | null> => {
    if (!text.trim()) return null;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      text: text.trim(),
      timestamp: Date.now(),
    };

    const updatedMessages = [...messagesRef.current, userMessage];
    setMessages(updatedMessages);
    messagesRef.current = updatedMessages;
    roundCountRef.current += 1;

    setIsLoading(true);
    setAiResponseText('');

    try {
      const chatRes = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({ role: m.role, text: m.text })),
          reason: reasonRef.current,
          patience: patienceRef.current,
        }),
      });

      const reader = chatRes.body?.getReader();
      const decoder = new TextDecoder();
      let fullText = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          fullText += chunk;
        }
      }

      const cleanText = parseResponse(fullText);
      const { patienceDelta, isResolved } = parseMarkers(fullText);

      const newPatience = Math.max(0, Math.min(100, patienceRef.current + patienceDelta));
      setPatience(newPatience);
      patienceRef.current = newPatience;

      const aiMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: cleanText,
        timestamp: Date.now(),
      };

      const newMessages = [...updatedMessages, aiMessage];
      setMessages(newMessages);
      messagesRef.current = newMessages;
      setAiResponseText(cleanText);

      if (isResolved) {
        setIsVictory(true);
        isVictoryRef.current = true;
        setGameEnded(true);
      } else if (newPatience <= 0) {
        setIsVictory(false);
        isVictoryRef.current = false;
        setGameEnded(true);
      }

      // Get TTS
      try {
        const ttsRes = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: cleanText }),
        });
        const ttsData = await ttsRes.json();
        return { audioUri: ttsData.audioUri };
      } catch {
        return null;
      }
    } catch (error) {
      console.error('Send message error:', error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const requestHint = useCallback(async (): Promise<string | null> => {
    if (hintsUsedRef.current >= MAX_HINTS) return null;

    try {
      const res = await fetch('/api/hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messagesRef.current.map((m) => ({ role: m.role, text: m.text })),
          reason: reasonRef.current,
          patience: patienceRef.current,
          hintsRemaining: MAX_HINTS - hintsUsedRef.current,
        }),
      });
      const data = await res.json();
      hintsUsedRef.current += 1;
      setHintsUsed(hintsUsedRef.current);
      return data.hint;
    } catch {
      return null;
    }
  }, []);

  const finishGame = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/rank', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messagesRef.current.map((m) => ({ role: m.role, text: m.text })),
          isVictory: isVictoryRef.current,
          roundCount: roundCountRef.current,
          hintsUsed: hintsUsedRef.current,
        }),
      });
      const data = await res.json();

      const gameResult: GameResult = {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        reason: reasonRef.current,
        isVictory: isVictoryRef.current,
        rank: data.rank || '青铜',
        rankComment: data.comment || '',
        messages: messagesRef.current,
        roundCount: roundCountRef.current,
        hintsUsed: hintsUsedRef.current,
        comments: (data.comments || []) as RoundComment[],
      };

      setResult(gameResult);
      saveResult(gameResult);
      setPhase('result');
    } catch (error) {
      console.error('Finish game error:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const resetGame = useCallback(() => {
    setPhase('start');
    setReason('');
    setMessages([]);
    setPatience(50);
    setHintsUsed(0);
    hintsUsedRef.current = 0;
    setIsVictory(false);
    isVictoryRef.current = false;
    setResult(null);
    setIsAiSpeaking(false);
    setIsLoading(false);
    setAiResponseText('');
    setGameEnded(false);
    roundCountRef.current = 0;
    patienceRef.current = 50;
    messagesRef.current = [];
    reasonRef.current = '';
  }, []);

  return {
    phase,
    reason,
    messages,
    patience,
    emotion,
    hintsUsed,
    hintsRemaining,
    roundCount: roundCountRef.current,
    isVictory,
    isAiSpeaking,
    isLoading,
    result,
    gameEnded,
    startGame,
    sendMessage,
    requestHint,
    finishGame,
    resetGame,
    aiResponseText,
  };
}

function parseResponse(raw: string): string {
  return raw
    .replace(/\[PATIENCE:[+-]?\d+\]/g, '')
    .replace(/\[MOOD_RESOLVED\]/g, '')
    .trim();
}

// 限制耐心值变化范围，防止 AI 输出过大值导致一轮 Game Over
const MIN_PATIENCE_DELTA = -25;
const MAX_PATIENCE_DELTA = 30;

function parseMarkers(raw: string): { patienceDelta: number; isResolved: boolean } {
  const patienceMatch = raw.match(/\[PATIENCE:([+-]?\d+)\]/);
  let patienceDelta = patienceMatch ? parseInt(patienceMatch[1], 10) : 0;
  // 限制变化范围
  patienceDelta = Math.max(MIN_PATIENCE_DELTA, Math.min(MAX_PATIENCE_DELTA, patienceDelta));
  const isResolved = raw.includes('[MOOD_RESOLVED]');
  return { patienceDelta, isResolved };
}
