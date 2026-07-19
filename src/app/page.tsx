'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getSupabaseBrowserClientWithRetry } from '@/lib/supabase-browser';
import { LoginModal } from '@/components/game/login-modal';
import { User, LogOut } from 'lucide-react';

interface UserProfile {
  user_id: string;
  nickname: string | null;
  avatar_url: string | null;
  total_games: number;
  best_rank: string | null;
}

export default function StartPage() {
  const [reason, setReason] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [hasSkippedLogin, setHasSkippedLogin] = useState(false);
  const router = useRouter();

  // 检查登录状态
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const supabase = await getSupabaseBrowserClientWithRetry();
      const { data: { session } } = await supabase.auth.getSession();

      if (session) {
        setUser(session.user);
        // 获取用户资料
        const { data } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('user_id', session.user.id)
          .single();
        setProfile(data);
      }
    } catch (error) {
      // Supabase 未配置时静默处理，不影响核心游戏功能
      if (!String(error).includes('not configured') && !String(error).includes('config-not-ready')) {
        console.error('检查登录状态失败:', error);
      }
    }
  };

  // 登录成功回调
  const handleLoginSuccess = async () => {
    await checkAuth();
    // 合并本地游戏记录
    await mergeLocalRecords();
  };

  // 合并本地游戏记录到云端
  const mergeLocalRecords = async () => {
    try {
      const localRecords = JSON.parse(localStorage.getItem('game-history') || '[]');
      if (localRecords.length === 0) return;

      const supabase = await getSupabaseBrowserClientWithRetry();

      // 获取云端已有记录
      const { data: cloudRecords } = await supabase
        .from('game_records')
        .select('created_at')
        .eq('user_id', user?.id);

      const cloudTimestamps = new Set(
        cloudRecords?.map((r: any) => new Date(r.created_at).getTime()) || []
      );

      // 过滤出本地独有的记录
      const newRecords = localRecords.filter((record: any) => {
        const recordTime = new Date(record.created_at).getTime();
        return !cloudTimestamps.has(recordTime);
      });

      // 上传新记录
      for (const record of newRecords) {
        await supabase.from('game_records').insert({
          user_id: user.id,
          reason: record.reason,
          patience_initial: record.patience_initial,
          patience_final: record.patience_final,
          rounds: record.rounds,
          rank: record.rank,
          score: record.score,
          ai_comment: record.ai_comment,
          messages: record.messages,
          created_at: record.created_at,
        });
      }

      if (newRecords.length > 0) {
        console.log(`合并了 ${newRecords.length} 条本地记录到云端`);
      }
    } catch (error) {
      console.error('合并本地记录失败:', error);
    }
  };

  // 退出登录
  const handleLogout = async () => {
    try {
      const supabase = await getSupabaseBrowserClientWithRetry();
      await supabase.auth.signOut();
      setUser(null);
      setProfile(null);
      setShowUserMenu(false);
    } catch (error) {
      console.error('退出登录失败:', error);
    }
  };

  const handleStart = () => {
    const trimmedReason = reason.trim();
    console.log('handleStart called', { reason: trimmedReason, isLoading });

    if (!trimmedReason || isLoading) {
      console.log('handleStart early return', { trimmedReason, isLoading });
      return;
    }

    // 检查是否登录（允许跳过登录）
    if (!user && !hasSkippedLogin) {
      setShowLoginModal(true);
      return;
    }

    setIsLoading(true);

    // Store reason in sessionStorage for the chat page
    sessionStorage.setItem('game-reason', trimmedReason);
    console.log('Stored reason in sessionStorage, navigating to /chat');

    // Use window.location for more reliable navigation
    window.location.href = '/chat';
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 relative">
      {/* 用户信息按钮（右上角） */}
      {user && (
        <div className="absolute top-4 right-4">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-md hover:shadow-lg transition-all border border-pink-100"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-pink-300 to-violet-300 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-medium text-[#4A334D]">
              {profile?.nickname || user.phone || user.email}
            </span>
          </button>

          {/* 用户菜单 */}
          {showUserMenu && (
            <div className="absolute top-12 right-0 w-48 bg-white rounded-xl shadow-lg border border-pink-100 py-2 z-50">
              <div className="px-4 py-2 border-b border-pink-50">
                <p className="text-xs text-gray-500">游戏次数</p>
                <p className="text-lg font-bold text-pink-500">{profile?.total_games || 0}</p>
              </div>
              {profile?.best_rank && (
                <div className="px-4 py-2 border-b border-pink-50">
                  <p className="text-xs text-gray-500">最高段位</p>
                  <p className="text-sm font-medium text-violet-500">{profile.best_rank}</p>
                </div>
              )}
              <button
                onClick={handleLogout}
                className="w-full px-4 py-2 text-left text-sm text-red-500 hover:bg-red-50 flex items-center gap-2 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                退出登录
              </button>
            </div>
          )}
        </div>
      )}

      {/* Title */}
      <div className="text-center mb-10 animate-fade-in-up">
        <h1 className="text-4xl font-bold text-violet-500 mb-3">
          哄哄模拟器
        </h1>
        <p className="text-muted-foreground text-base">
          AI 扮演正在生气的女朋友
        </p>
        <p className="text-muted-foreground text-sm mt-1">
          用语音把 TA 哄好，你能做到吗？
        </p>
      </div>

      {/* Input Card */}
      <div className="w-full max-w-md animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
        <div className="bg-white rounded-3xl shadow-lg p-6 border border-pink-100">
          <label className="block text-sm font-medium text-foreground mb-3">
            TA 为什么生气了？
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="例如：昨天忘了纪念日、回消息太慢、和异性太暧昧..."
            className="w-full h-28 px-4 py-3 bg-pink-50/50 rounded-2xl border border-pink-200 text-foreground placeholder:text-muted-foreground/60 resize-none focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent transition-all text-sm"
            maxLength={200}
          />
          <div className="flex justify-between items-center mt-4">
            <span className="text-xs text-muted-foreground">
              {reason.length}/200
            </span>
            <button
              onClick={handleStart}
              disabled={!reason.trim() || isLoading}
              className="px-8 py-3 bg-gradient-to-r from-pink-400 to-violet-400 text-white rounded-2xl font-medium text-sm shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 transition-all"
            >
              {isLoading ? '准备中...' : user ? '开始哄 TA' : '登录并开始'}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Links */}
      <div className="mt-8 flex items-center gap-6 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
        <button
          onClick={() => router.push('/blog')}
          className="text-sm text-pink-400 hover:text-pink-500 transition-colors flex items-center gap-1"
        >
          <span>📚</span>
          <span>恋爱攻略</span>
        </button>
        <button
          onClick={() => router.push('/history')}
          className="text-sm text-pink-400 hover:text-pink-500 transition-colors flex items-center gap-1"
        >
          <span>🏆</span>
          <span>历史战绩</span>
        </button>
      </div>

      {/* Decorative elements */}
      <div className="fixed top-10 left-10 w-20 h-20 bg-pink-200/30 rounded-full blur-xl pointer-events-none" />
      <div className="fixed bottom-20 right-10 w-32 h-32 bg-violet-200/30 rounded-full blur-xl pointer-events-none" />

      {/* 登录弹窗 */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onSuccess={handleLoginSuccess}
        onSkip={() => setHasSkippedLogin(true)}
      />
    </div>
  );
}
