'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';

interface Post {
  id: number;
  slug: string;
  title: string;
  summary: string;
  content: string;
  tags: string[] | null;
  read_time: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

// 根据标题生成对应的 emoji
function getEmoji(title: string): string {
  if (title.includes('黄金') || title.includes('30')) return '⏰';
  if (title.includes('说得对') || title.includes('最烂')) return '🚫';
  if (title.includes('道歉')) return '💝';
  return '📖';
}

export default function BlogPostPage() {
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    async function fetchPost() {
      try {
        const res = await fetch(`/api/posts/${slug}`);
        const data = await res.json();
        if (data.success) {
          setPost(data.data);
        } else {
          setNotFound(true);
        }
      } catch (error) {
        console.error('Failed to fetch post:', error);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    }
    fetchPost();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-pink-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-pink-400 animate-spin" />
      </div>
    );
  }

  if (notFound || !post) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-pink-600 mb-4">文章不存在</p>
          <button
            onClick={() => router.push('/blog')}
            className="px-6 py-2 bg-pink-500 text-white rounded-full hover:bg-pink-600 transition-colors"
          >
            返回攻略列表
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-pink-50">
      {/* 顶部导航 */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-lg border-b border-pink-100">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => router.push('/blog')}
            className="p-2 rounded-full hover:bg-pink-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-pink-600" />
          </button>
          <h1 className="text-lg font-bold text-pink-900 truncate">
            {post.title}
          </h1>
        </div>
      </div>

      {/* 文章内容 */}
      <article className="max-w-4xl mx-auto px-4 py-8">
        {/* 文章头部 */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">{getEmoji(post.title)}</div>
          <h2 className="text-2xl font-bold text-pink-900 mb-3">
            {post.title}
          </h2>
          <div className="flex items-center justify-center gap-3 text-sm text-pink-600">
            <span>阅读时间 {post.read_time} 分钟</span>
          </div>
        </div>

        {/* 文章正文 */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-pink-100">
          <div className="prose prose-pink max-w-none">
            {post.content.split('\n').map((paragraph, index) => {
              // 处理标题
              if (paragraph.startsWith('## ')) {
                return (
                  <h2
                    key={index}
                    className="text-xl font-bold text-pink-800 mt-8 mb-4"
                  >
                    {paragraph.replace('## ', '')}
                  </h2>
                );
              }
              // 处理小标题
              if (paragraph.startsWith('### ')) {
                return (
                  <h3
                    key={index}
                    className="text-lg font-semibold text-pink-700 mt-6 mb-3"
                  >
                    {paragraph.replace('### ', '')}
                  </h3>
                );
              }
              // 处理列表项
              if (paragraph.startsWith('- ')) {
                return (
                  <li
                    key={index}
                    className="text-gray-700 ml-4 mb-2 list-disc"
                  >
                    {paragraph.replace('- ', '')}
                  </li>
                );
              }
              // 处理空行
              if (paragraph.trim() === '') {
                return <br key={index} />;
              }
              // 普通段落
              return (
                <p
                  key={index}
                  className="text-gray-700 leading-relaxed mb-4"
                >
                  {paragraph}
                </p>
              );
            })}
          </div>
        </div>

        {/* 底部导航 */}
        <div className="mt-8 flex justify-between items-center">
          <button
            onClick={() => router.push('/blog')}
            className="px-6 py-3 bg-pink-100 text-pink-700 rounded-full hover:bg-pink-200 transition-colors font-medium"
          >
            ← 返回攻略列表
          </button>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-3 bg-pink-500 text-white rounded-full hover:bg-pink-600 transition-colors font-medium"
          >
            开始练习 →
          </button>
        </div>
      </article>
    </div>
  );
}
