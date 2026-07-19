export type EmotionLevel = 'angry' | 'upset' | 'displeased' | 'softening' | 'happy';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
}

export interface GameState {
  phase: 'start' | 'chat' | 'result';
  reason: string;
  messages: ChatMessage[];
  patience: number;
  initialPatience: number;
  emotion: EmotionLevel;
  hintsUsed: number;
  maxHints: number;
  roundCount: number;
  isVictory: boolean;
  isAiSpeaking: boolean;
  isLoading: boolean;
  hintRemaining: number;
}

export interface GameResult {
  id: string;
  date: string;
  reason: string;
  isVictory: boolean;
  rank: string;
  rankComment: string;
  messages: ChatMessage[];
  roundCount: number;
  hintsUsed: number;
  comments: RoundComment[];
  patience_initial?: number;
  patience_final?: number;
  score?: number;
}

export interface RoundComment {
  round: number;
  userText: string;
  isGood: boolean;
  comment: string;
}

export interface HistoryStats {
  totalGames: number;
  wins: number;
  winRate: number;
  bestRank: string;
  rankDistribution: Record<string, number>;
}

export interface ChatResponse {
  text: string;
  patience: number;
  emotion: EmotionLevel;
  isResolved: boolean;
  isGameOver: boolean;
}

export interface HintResponse {
  hint: string;
  hintsRemaining: number;
}

export interface RankResponse {
  rank: string;
  comment: string;
  comments: RoundComment[];
}
