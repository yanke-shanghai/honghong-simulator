'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Edit2, Trash2, Loader2, Eye, EyeOff } from 'lucide-react';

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
}

export default function AdminPage() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [password, setPassword] = useState('');
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [showForm, setShowForm] = useState(false);

  // 表单状态
  const [formData, setFormData] = useState({
    slug: '',
    title: '',
    summary: '',
    content: '',
    tags: '',
    read_time: 3,
    published: true,
  });

  // 检查登录状态
  useEffect(() => {
    const token = sessionStorage.getItem('admin_token');
    if (token) {
      setIsLoggedIn(true);
      fetchPosts(token);
    } else {
      setLoading(false);
    }
  }, []);

  // 登录
  const handleLogin = () => {
    if (password === 'admin123') {
      sessionStorage.setItem('admin_token', password);
      setIsLoggedIn(true);
      fetchPosts(password);
    } else {
      alert('密码错误');
    }
  };

  // 获取文章列表
  const fetchPosts = async (token: string) => {
    try {
      const res = await fetch('/api/admin/posts', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setPosts(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    } finally {
      setLoading(false);
    }
  };

  // 创建或更新文章
  const handleSubmit = async () => {
    const token = sessionStorage.getItem('admin_token');
    if (!token) return;

    const url = editingPost
      ? `/api/admin/posts/${editingPost.id}`
      : '/api/admin/posts';
    const method = editingPost ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setShowForm(false);
        setEditingPost(null);
        resetForm();
        fetchPosts(token);
      } else {
        alert(data.error || '操作失败');
      }
    } catch (error) {
      console.error('Submit error:', error);
      alert('操作失败');
    }
  };

  // 删除文章
  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这篇文章吗？')) return;

    const token = sessionStorage.getItem('admin_token');
    if (!token) return;

    try {
      const res = await fetch(`/api/admin/posts/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        fetchPosts(token);
      }
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  // 编辑文章
  const handleEdit = (post: Post) => {
    setEditingPost(post);
    setFormData({
      slug: post.slug,
      title: post.title,
      summary: post.summary,
      content: post.content,
      tags: post.tags?.join(', ') || '',
      read_time: post.read_time,
      published: post.published,
    });
    setShowForm(true);
  };

  // 重置表单
  const resetForm = () => {
    setFormData({
      slug: '',
      title: '',
      summary: '',
      content: '',
      tags: '',
      read_time: 3,
      published: true,
    });
  };

  // 退出登录
  const handleLogout = () => {
    sessionStorage.removeItem('admin_token');
    setIsLoggedIn(false);
    setPosts([]);
  };

  // 未登录状态
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-pink-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-pink-100 w-full max-w-sm">
          <h1 className="text-2xl font-bold text-pink-900 text-center mb-6">
            管理后台登录
          </h1>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="请输入管理员密码"
            className="w-full px-4 py-3 rounded-xl border border-pink-200 focus:border-pink-400 focus:outline-none mb-4"
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
          />
          <button
            onClick={handleLogin}
            className="w-full py-3 bg-pink-500 text-white rounded-xl hover:bg-pink-600 transition-colors font-medium"
          >
            登录
          </button>
          <button
            onClick={() => router.push('/')}
            className="w-full mt-3 py-3 bg-pink-100 text-pink-700 rounded-xl hover:bg-pink-200 transition-colors"
          >
            返回首页
          </button>
          <p className="text-xs text-gray-400 text-center mt-4">
            默认密码：admin123
          </p>
        </div>
      </div>
    );
  }

  // 已登录状态
  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-pink-50">
      {/* 顶部导航 */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-lg border-b border-pink-100">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/')}
              className="p-2 rounded-full hover:bg-pink-100 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-pink-600" />
            </button>
            <h1 className="text-xl font-bold text-pink-900">文章管理</h1>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-sm text-pink-600 hover:bg-pink-100 rounded-full transition-colors"
          >
            退出登录
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* 添加按钮 */}
        <div className="mb-6">
          <button
            onClick={() => {
              resetForm();
              setEditingPost(null);
              setShowForm(true);
            }}
            className="flex items-center gap-2 px-6 py-3 bg-pink-500 text-white rounded-full hover:bg-pink-600 transition-colors font-medium"
          >
            <Plus className="w-5 h-5" />
            添加文章
          </button>
        </div>

        {/* 编辑表单 */}
        {showForm && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-pink-100 mb-6">
            <h2 className="text-lg font-bold text-pink-900 mb-4">
              {editingPost ? '编辑文章' : '添加文章'}
            </h2>
            <div className="space-y-4">
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="文章标题"
                className="w-full px-4 py-3 rounded-xl border border-pink-200 focus:border-pink-400 focus:outline-none"
              />
              <input
                type="text"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                placeholder="网址标识 (如: my-article)"
                className="w-full px-4 py-3 rounded-xl border border-pink-200 focus:border-pink-400 focus:outline-none"
              />
              <input
                type="text"
                value={formData.summary}
                onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                placeholder="文章摘要"
                className="w-full px-4 py-3 rounded-xl border border-pink-200 focus:border-pink-400 focus:outline-none"
              />
              <textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="文章内容 (支持 Markdown)"
                rows={10}
                className="w-full px-4 py-3 rounded-xl border border-pink-200 focus:border-pink-400 focus:outline-none resize-none"
              />
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                placeholder="标签 (用逗号分隔)"
                className="w-full px-4 py-3 rounded-xl border border-pink-200 focus:border-pink-400 focus:outline-none"
              />
              <div className="flex items-center gap-4">
                <input
                  type="number"
                  value={formData.read_time}
                  onChange={(e) => setFormData({ ...formData, read_time: parseInt(e.target.value) })}
                  placeholder="阅读时间 (分钟)"
                  className="w-32 px-4 py-3 rounded-xl border border-pink-200 focus:border-pink-400 focus:outline-none"
                />
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.published}
                    onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                    className="w-5 h-5 rounded border-pink-200 text-pink-500 focus:ring-pink-400"
                  />
                  <span className="text-gray-700">发布</span>
                </label>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleSubmit}
                  className="px-6 py-3 bg-pink-500 text-white rounded-full hover:bg-pink-600 transition-colors font-medium"
                >
                  {editingPost ? '保存修改' : '创建文章'}
                </button>
                <button
                  onClick={() => {
                    setShowForm(false);
                    setEditingPost(null);
                    resetForm();
                  }}
                  className="px-6 py-3 bg-pink-100 text-pink-700 rounded-full hover:bg-pink-200 transition-colors"
                >
                  取消
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 文章列表 */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 text-pink-400 animate-spin" />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12 text-pink-400">
            暂无文章，点击上方按钮添加
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <div
                key={post.id}
                className="bg-white rounded-2xl p-6 shadow-sm border border-pink-100"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold text-pink-900 truncate">
                        {post.title}
                      </h3>
                      {post.published ? (
                        <Eye className="w-4 h-4 text-green-500 flex-shrink-0" />
                      ) : (
                        <EyeOff className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-gray-600 text-sm line-clamp-2 mb-2">
                      {post.summary}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-pink-500">
                      <span>/{post.slug}</span>
                      <span>·</span>
                      <span>{post.read_time} 分钟</span>
                      <span>·</span>
                      <span>{new Date(post.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(post)}
                      className="p-2 text-pink-600 hover:bg-pink-100 rounded-full transition-colors"
                    >
                      <Edit2 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDelete(post.id)}
                      className="p-2 text-red-500 hover:bg-red-100 rounded-full transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
