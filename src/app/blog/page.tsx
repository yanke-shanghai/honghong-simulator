'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';

interface Post {
  id: number;
  slug: string;
  title: string;
  summary: string;
  tags: string[] | null;
  read_time: number;
  created_at: string;
}

// 根据标题生成对应的 emoji
function getEmoji(title: string): string {
  if (title.includes('黄金') || title.includes('30')) return '⏰';
  if (title.includes('说得对') || title.includes('最烂')) return '🚫';
  if (title.includes('道歉')) return '💝';
  return '📖';
}

export default function BlogPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPosts() {
      try {
        const res = await fetch('/api/posts');
        const data = await res.json();
        if (data.success) {
          setPosts(data.data);
        }
      } catch (error) {
        console.error('Failed to fetch posts:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchPosts();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-pink-50">
      {/* 顶部导航 */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-lg border-b border-pink-100">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => router.push('/')}
            className="p-2 rounded-full hover:bg-pink-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-pink-600" />
          </button>
          <h1 className="text-xl font-bold text-pink-900">恋爱攻略</h1>
        </div>
      </div>

      {/* 页面标题 */}
      <div className="max-w-4xl mx-auto px-4 pt-8 pb-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-pink-900 mb-2">
            哄哄模拟器 · 恋爱攻略
          </h2>
          <p className="text-pink-600 text-sm">
            专业哄人技巧，让你从青铜到王者
          </p>
        </div>
      </div>

      {/* 文章列表 */}
      <div className="max-w-4xl mx-auto px-4 pb-12 space-y-4">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 text-pink-400 animate-spin" />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12 text-pink-400">
            暂无文章
          </div>
        ) : (
          posts.map((post) => (
            <article
              key={post.slug}
              onClick={() => router.push(`/blog/${post.slug}`)}
              className="bg-white rounded-2xl p-6 shadow-sm border border-pink-100 hover:shadow-md hover:border-pink-200 transition-all cursor-pointer group"
            >
              <div className="flex items-start gap-4">
                <div className="text-4xl flex-shrink-0">{getEmoji(post.title)}</div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-pink-900 group-hover:text-pink-600 transition-colors mb-2">
                    {post.title}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed line-clamp-2">
                    {post.summary}
                  </p>
                  <div className="flex items-center gap-3 mt-3 text-xs text-pink-500">
                    <span>阅读时间 {post.read_time} 分钟</span>
                    <span>·</span>
                    <span>点击查看全文 →</span>
                  </div>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      {/* 底部提示 */}
      <div className="max-w-4xl mx-auto px-4 pb-8">
        <div className="bg-pink-50 rounded-2xl p-6 text-center">
          <p className="text-pink-700 text-sm">
            💡 更多攻略正在路上，敬请期待...
          </p>
        </div>
      </div>
    </div>
  );
}
