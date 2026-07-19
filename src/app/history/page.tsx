'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loadHistory, computeStats } from '@/lib/storage';
import { getSupabaseBrowserClientWithRetry } from '@/lib/supabase-browser';
import type { GameResult, HistoryStats } from '@/lib/types';

export default function HistoryPage() {
  const router = useRouter();
  const [history, setHistory] = useState<GameResult[]>([]);
  const [stats, setStats] = useState<HistoryStats | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const data = loadHistory();
    setHistory(data);
    setStats(computeStats(data));
    checkLogin();
  }, []);

  // 检查登录状态并加载云端数据
  const checkLogin = async () => {
    try {
      const supabase = await getSupabaseBrowserClientWithRetry();
      const { data: { session } } = await supabase.auth.getSession();

      if (session) {
        setIsLoggedIn(true);
        // 从云端加载游戏记录
        const res = await fetch('/api/game-records', {
          headers: {
            'x-session': session.access_token,
          },
        });
        if (res.ok) {
          const result = await res.json();
          if (result.success && result.data && result.data.length > 0) {
            // 将云端数据转换为本地格式
            const cloudHistory: GameResult[] = result.data.map((record: any) => ({
              id: record.id.toString(),
              reason: record.reason,
              patience_initial: record.patience_initial,
              patience_final: record.patience_final,
              roundCount: record.rounds,
              rank: record.rank,
              score: record.score,
              rankComment: record.ai_comment,
              comments: [],
              messages: record.messages || [],
              date: record.created_at,
              isVictory: record.patience_final > 60,
            }));
            setHistory(cloudHistory);
            setStats(computeStats(cloudHistory));
          }
        }
      }
    } catch (error) {
      // Supabase 未配置时静默处理，使用本地数据
      if (!String(error).includes('not configured') && !String(error).includes('config-not-ready')) {
        console.error('检查登录状态失败:', error);
      }
    }
  };

  return (
    <div className="min-h-screen px-4 py-8 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => router.push('/')}
          className="text-sm text-pink-400 hover:text-pink-500"
        >
          ← 返回
        </button>
        <h1 className="text-lg font-bold text-foreground">历史战绩</h1>
        <div className="w-12" />
      </div>

      {/* Stats Panel */}
      {stats && stats.totalGames > 0 && (
        <div className="bg-white rounded-3xl shadow-lg p-5 border border-pink-100 mb-6 animate-fade-in-up">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-pink-500">{stats.totalGames}</p>
              <p className="text-xs text-muted-foreground mt-1">总局数</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-violet-500">{stats.winRate}%</p>
              <p className="text-xs text-muted-foreground mt-1">胜率 ({stats.wins}胜)</p>
            </div>
          </div>

          {/* Best Rank */}
          <div className="text-center mb-4">
            <span className="text-xs text-muted-foreground">最佳段位：</span>
            <span className="text-sm font-bold text-pink-500 ml-1">{stats.bestRank}</span>
          </div>

          {/* Rank Distribution */}
          <div className="flex justify-center gap-4">
            {Object.entries(stats.rankDistribution).map(([rank, count]) => (
              <div key={rank} className="text-center">
                <p className="text-lg font-bold text-foreground">{count}</p>
                <p className="text-[10px] text-muted-foreground">{rank}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Game List */}
      {history.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-4xl mb-4">🎮</p>
          <p className="text-muted-foreground text-sm">还没有游戏记录</p>
          <button
            onClick={() => router.push('/')}
            className="mt-4 text-sm text-pink-400 hover:text-pink-500"
          >
            开始第一局
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((game, index) => (
            <div
              key={game.id}
              className="bg-white rounded-2xl shadow-sm border border-pink-50 overflow-hidden animate-fade-in-up"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <button
                onClick={() => setExpandedId(expandedId === game.id ? null : game.id)}
                className="w-full px-4 py-3 flex items-center gap-3 text-left"
              >
                <span className="text-lg">{game.isVictory ? '✅' : '❌'}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground truncate">{game.reason}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {new Date(game.date).toLocaleDateString('zh-CN')} · {game.roundCount}轮 · {game.rank}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">
                  {expandedId === game.id ? '▲' : '▼'}
                </span>
              </button>

              {/* Expanded dialogue */}
              {expandedId === game.id && (
                <div className="px-4 pb-4 border-t border-pink-50">
                  <div className="mt-3 space-y-2 max-h-48 overflow-y-auto chat-scroll">
                    {game.messages.map((msg) => (
                      <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`
                          max-w-[80%] px-3 py-1.5 rounded-xl text-xs
                          ${msg.role === 'user'
                            ? 'bg-pink-100 text-pink-800 rounded-tr-sm'
                            : 'bg-gray-50 text-foreground rounded-tl-sm'}
                        `}>
                          {msg.text}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
