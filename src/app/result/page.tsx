'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { loadHistory, saveResult } from '@/lib/storage';
import { getSupabaseBrowserClientWithRetry } from '@/lib/supabase-browser';
import type { GameResult } from '@/lib/types';

export default function ResultPage() {
  const router = useRouter();
  const [result, setResult] = useState<GameResult | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Get the latest result from history
    const history = loadHistory();
    if (history.length > 0) {
      setResult(history[0]);
      // 保存到云端
      saveToCloud(history[0]);
    }
  }, []);

  // 保存游戏记录到云端
  const saveToCloud = async (record: GameResult) => {
    setIsSaving(true);
    try {
      const supabase = await getSupabaseBrowserClientWithRetry();
      const { data: { session } } = await supabase.auth.getSession();

      console.log('保存游戏记录到云端', {
        hasSession: !!session,
        userId: session?.user?.id,
        record: record.reason,
      });

      if (session) {
        const response = await fetch('/api/game-records', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-session': session.access_token,
          },
          body: JSON.stringify({
            reason: record.reason,
            patience_initial: record.patience_initial || 0,
            patience_final: record.patience_final || 0,
            rounds: record.roundCount,
            rank: record.rank,
            score: record.score || 0,
            ai_comment: record.rankComment,
            messages: record.messages,
          }),
        });

        const result = await response.json();
        console.log('保存结果', { status: response.status, result });

        if (!response.ok) {
          console.error('保存失败:', result);
        }
      } else {
        console.warn('用户未登录，只保存到本地');
      }
    } catch (error) {
      console.error('保存到云端失败:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // Play rank comment via TTS
  const playComment = async () => {
    if (!result?.rankComment || isPlaying) return;
    setIsPlaying(true);

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `${result.rank}段位。${result.rankComment}`,
        }),
      });
      const data = await res.json();
      if (data.audioUri) {
        const audio = new Audio(data.audioUri);
        audioRef.current = audio;
        audio.onended = () => setIsPlaying(false);
        await audio.play();
      }
    } catch {
      setIsPlaying(false);
    }
  };

  // Share card generation
  const handleShare = async () => {
    if (!result) return;

    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 900;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Rich background gradient
    const gradient = ctx.createLinearGradient(0, 0, 600, 900);
    gradient.addColorStop(0, '#FDF2F8');
    gradient.addColorStop(0.3, '#FCE7F3');
    gradient.addColorStop(0.7, '#F3E8FF');
    gradient.addColorStop(1, '#EDE9FE');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 600, 900);

    // Decorative elements - floating hearts and stars
    const drawHeart = (x: number, y: number, size: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y + size / 4);
      ctx.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + size / 4);
      ctx.bezierCurveTo(x - size / 2, y + size / 2, x, y + size * 0.75, x, y + size);
      ctx.bezierCurveTo(x, y + size * 0.75, x + size / 2, y + size / 2, x + size / 2, y + size / 4);
      ctx.bezierCurveTo(x + size / 2, y, x, y, x, y + size / 4);
      ctx.fill();
    };

    const drawStar = (x: number, y: number, size: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
        const px = x + Math.cos(angle) * size;
        const py = y + Math.sin(angle) * size;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    };

    const drawBubble = (x: number, y: number, size: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    };

    // Background decorations
    drawHeart(80, 120, 25, 'rgba(236, 72, 153, 0.15)');
    drawHeart(520, 200, 20, 'rgba(236, 72, 153, 0.12)');
    drawHeart(150, 750, 30, 'rgba(236, 72, 153, 0.1)');
    drawHeart(480, 700, 22, 'rgba(236, 72, 153, 0.13)');

    drawStar(100, 250, 12, 'rgba(251, 191, 36, 0.2)');
    drawStar(500, 350, 15, 'rgba(251, 191, 36, 0.18)');
    drawStar(200, 800, 10, 'rgba(251, 191, 36, 0.15)');

    drawBubble(50, 400, 35, 'rgba(196, 181, 253, 0.12)');
    drawBubble(550, 500, 40, 'rgba(196, 181, 253, 0.1)');
    drawBubble(120, 600, 25, 'rgba(244, 114, 182, 0.1)');

    // Main card background with shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.08)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    roundRect(ctx, 40, 60, 520, 780, 24);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // Title with decorative line
    ctx.fillStyle = '#EC4899';
    ctx.font = 'bold 32px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('哄哄模拟器', 300, 120);

    // Decorative line under title
    ctx.strokeStyle = '#F9A8D4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(200, 135);
    ctx.lineTo(400, 135);
    ctx.stroke();

    // Rank badge with gradient background
    const rankColors: Record<string, { bg: string; text: string; emoji: string }> = {
      '青铜': { bg: '#FED7AA', text: '#92400E', emoji: '' },
      '白银': { bg: '#E5E7EB', text: '#4B5563', emoji: '🥈' },
      '黄金': { bg: '#FEF3C7', text: '#92400E', emoji: '🥇' },
      '王者': { bg: '#FBCFE8', text: '#BE185D', emoji: '👑' },
    };
    const rankStyle = rankColors[result.rank] || rankColors['青铜'];

    // Rank badge background
    ctx.fillStyle = rankStyle.bg;
    roundRect(ctx, 150, 160, 300, 80, 40);
    ctx.fill();

    // Rank text
    ctx.fillStyle = rankStyle.text;
    ctx.font = 'bold 42px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(`${rankStyle.emoji} ${result.rank}哄手`, 300, 215);

    // Result status
    ctx.fillStyle = result.isVictory ? '#10B981' : '#EF4444';
    ctx.font = 'bold 22px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(result.isVictory ? '🎉 哄好了！' : '💔 没哄好...', 300, 280);

    // AI Comment section
    ctx.fillStyle = '#4A334D';
    ctx.font = '16px "PingFang SC", "Microsoft YaHei", sans-serif';
    const commentLines = wrapText(ctx, result.rankComment, 440);
    commentLines.forEach((line, i) => {
      ctx.fillText(line, 300, 340 + i * 28);
    });

    // Stats section with icons
    const statsY = 420 + commentLines.length * 28;
    ctx.fillStyle = '#9CA3AF';
    ctx.font = '15px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(`💬 ${result.roundCount} 轮对话  •  🆘 求助 ${result.hintsUsed} 次`, 300, statsY);

    // Divider line
    ctx.strokeStyle = '#F3E8FF';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(100, statsY + 25);
    ctx.lineTo(500, statsY + 25);
    ctx.stroke();

    // Best quote section
    if (result.comments.length > 0) {
      const goodComment = result.comments.find((c) => c.isGood) || result.comments[0];
      const quoteY = statsY + 60;

      // Quote background with border
      ctx.fillStyle = '#FDF2F8';
      ctx.strokeStyle = '#F9A8D4';
      ctx.lineWidth = 1;
      roundRect(ctx, 80, quoteY - 10, 440, 70, 16);
      ctx.fill();
      ctx.stroke();

      // Quote icon
      ctx.fillStyle = '#EC4899';
      ctx.font = '20px sans-serif';
      ctx.fillText('', 110, quoteY + 25);

      // Quote text
      ctx.fillStyle = '#4A334D';
      ctx.font = '14px "PingFang SC", "Microsoft YaHei", sans-serif';
      const quoteLines = wrapText(ctx, `"${goodComment.userText}"`, 380);
      quoteLines.forEach((line, i) => {
        ctx.fillText(line, 300, quoteY + 20 + i * 22);
      });
    }

    // Footer with branding
    const footerY = 820;
    ctx.fillStyle = '#C4B5FD';
    ctx.font = '13px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('哄哄模拟器 - 你能把 TA 哄好吗？', 300, footerY);

    // Small decorative hearts at bottom
    drawHeart(250, footerY + 15, 8, 'rgba(236, 72, 153, 0.3)');
    drawHeart(300, footerY + 15, 10, 'rgba(236, 72, 153, 0.4)');
    drawHeart(350, footerY + 15, 8, 'rgba(236, 72, 153, 0.3)');

    // Download
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `honghong-${result.rank}-${Date.now()}.png`;
      a.click();
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">加载中...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-8 max-w-lg mx-auto">
      {/* Result Header */}
      <div className="text-center mb-6 animate-fade-in-up">
        <div className="text-6xl mb-4">
          {result.isVictory ? '🎉' : '💔'}
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-2">
          {result.isVictory ? '哄好了！' : '没哄好...'}
        </h1>
        <div className={`
          inline-block px-6 py-2 rounded-2xl text-xl font-bold
          ${result.rank === '王者' ? 'bg-gradient-to-r from-pink-400 to-violet-400 text-white' :
            result.rank === '黄金' ? 'bg-amber-100 text-amber-700' :
            result.rank === '白银' ? 'bg-gray-100 text-gray-600' :
            'bg-orange-100 text-orange-700'}
        `}>
          {result.rank}哄手
        </div>
      </div>

      {/* AI Comment Card */}
      <div className="w-full bg-white rounded-3xl shadow-lg p-5 border border-pink-100 mb-4 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex items-start gap-3">
          <span className="text-2xl">💬</span>
          <div className="flex-1">
            <p className="text-sm text-foreground leading-relaxed">{result.rankComment}</p>
            <button
              onClick={playComment}
              disabled={isPlaying}
              className="mt-3 text-xs text-pink-400 hover:text-pink-500 flex items-center gap-1 disabled:opacity-50"
            >
              {isPlaying ? '🔊 播放中...' : '🔈 听 TA 说'}
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="w-full grid grid-cols-3 gap-3 mb-4 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
        <div className="bg-white rounded-2xl p-3 text-center border border-pink-50 shadow-sm">
          <p className="text-2xl font-bold text-pink-500">{result.roundCount}</p>
          <p className="text-[10px] text-muted-foreground mt-1">对话轮数</p>
        </div>
        <div className="bg-white rounded-2xl p-3 text-center border border-pink-50 shadow-sm">
          <p className="text-2xl font-bold text-violet-500">{result.hintsUsed}</p>
          <p className="text-[10px] text-muted-foreground mt-1">求助次数</p>
        </div>
        <div className="bg-white rounded-2xl p-3 text-center border border-pink-50 shadow-sm">
          <p className="text-2xl font-bold text-pink-400">{result.isVictory ? '✅' : '❌'}</p>
          <p className="text-[10px] text-muted-foreground mt-1">结果</p>
        </div>
      </div>

      {/* Round Comments */}
      {result.comments.length > 0 && (
        <div className="w-full bg-white rounded-3xl shadow-lg p-5 border border-pink-100 mb-4 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <h3 className="text-sm font-medium text-foreground mb-3">逐句点评</h3>
          <div className="space-y-3">
            {result.comments.map((c, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-sm mt-0.5">{c.isGood ? '👍' : '💀'}</span>
                <div>
                  <p className="text-xs text-foreground">&ldquo;{c.userText}&rdquo;</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{c.comment}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Dialogue Review */}
      <div className="w-full bg-white rounded-3xl shadow-lg p-5 border border-pink-100 mb-6 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
        <h3 className="text-sm font-medium text-foreground mb-3">对话回顾</h3>
        <div className="space-y-2 max-h-60 overflow-y-auto chat-scroll">
          {result.messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`
                max-w-[80%] px-3 py-2 rounded-xl text-xs leading-relaxed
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

      {/* Action Buttons */}
      <div className="flex gap-3 w-full animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
        <button
          onClick={handleShare}
          className="flex-1 py-3 bg-white border border-pink-200 text-pink-500 rounded-2xl text-sm font-medium hover:bg-pink-50 transition-colors"
        >
          分享成绩
        </button>
        <button
          onClick={() => router.push('/')}
          className="flex-1 py-3 bg-gradient-to-r from-pink-400 to-violet-400 text-white rounded-2xl text-sm font-medium shadow-md hover:shadow-lg transition-all"
        >
          再来一局
        </button>
      </div>
    </div>
  );
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let currentLine = '';
  for (const char of text) {
    const testLine = currentLine + char;
    if (ctx.measureText(testLine).width > maxWidth) {
      lines.push(currentLine);
      currentLine = char;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
