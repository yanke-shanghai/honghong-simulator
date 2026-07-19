import type { GameResult, HistoryStats } from './types';
import { STORAGE_KEY, RANKS } from './constants';

export function loadHistory(): GameResult[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as GameResult[];
  } catch {
    return [];
  }
}

export function saveResult(result: GameResult): void {
  if (typeof window === 'undefined') return;
  const history = loadHistory();
  history.unshift(result);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

export function computeStats(history: GameResult[]): HistoryStats {
  const totalGames = history.length;
  const wins = history.filter((g) => g.isVictory).length;
  const winRate = totalGames > 0 ? Math.round((wins / totalGames) * 100) : 0;

  const rankDistribution: Record<string, number> = {};
  for (const rank of RANKS) {
    rankDistribution[rank] = 0;
  }
  for (const game of history) {
    if (rankDistribution[game.rank] !== undefined) {
      rankDistribution[game.rank]++;
    }
  }

  const rankOrder = [...RANKS].reverse();
  let bestRank = '青铜';
  for (const game of history) {
    if (rankOrder.indexOf(game.rank as typeof RANKS[number]) > rankOrder.indexOf(bestRank as typeof RANKS[number])) {
      bestRank = game.rank;
    }
  }

  return { totalGames, wins, winRate, bestRank, rankDistribution };
}
